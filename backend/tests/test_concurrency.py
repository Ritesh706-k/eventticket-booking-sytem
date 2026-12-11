"""Race-condition guards. They need a real multi-connection database, so they run only
when TEST_DATABASE_URL points at PostgreSQL (SQLite cannot take parallel writers)."""
import inspect
import os
import threading
from concurrent.futures import ThreadPoolExecutor

import pytest
from sqlalchemy import func, select
from sqlalchemy.orm import sessionmaker

from app.exceptions import AppError
from app.models import Booking, BookingStatus, Event, User
from app.repositories.bookings import BookingRepository
from app.services.bookings import BookingService

pytestmark = pytest.mark.skipif(
    "postgresql" not in os.environ.get("TEST_DATABASE_URL", ""),
    reason="needs PostgreSQL (set TEST_DATABASE_URL)",
)

THREADS = 12


def run_in_parallel(engine, job, count=THREADS):
    """Run `job(session)` in `count` threads, each with its own session. Returns outcomes."""
    factory = sessionmaker(bind=engine, expire_on_commit=False)

    def worker(_):
        with factory() as session:
            try:
                return job(session)
            except AppError as exc:
                return exc

    with ThreadPoolExecutor(max_workers=count) as pool:
        return list(pool.map(worker, range(count)))


def rendezvous(monkeypatch, target, name, parties):
    """Make every thread pause right after `target.name` returns, until all have arrived.

    This forces the worst case: all requests have read the same state before any writes.
    """
    barrier = threading.Barrier(parties, timeout=10)
    original = getattr(target, name)

    def wrapper(*args, **kwargs):
        result = original(*args, **kwargs)
        barrier.wait()
        return result

    is_static = isinstance(inspect.getattr_static(target, name), staticmethod)
    monkeypatch.setattr(target, name, staticmethod(wrapper) if is_static else wrapper)


def test_simultaneous_bookings_never_oversell(engine, db_session, make_event, user_headers, monkeypatch):
    event = make_event(seats_available=5)
    rendezvous(monkeypatch, BookingService, "_check_seats", THREADS)
    user_id = db_session.scalar(select(User.id))
    db_session.commit()  # release the fixture's transaction

    def job(session):
        user = session.get(User, user_id)
        return BookingService(session).book(user, event.id, 1)

    outcomes = run_in_parallel(engine, job)

    assert sum(isinstance(o, Booking) for o in outcomes) == 5
    assert sum(isinstance(o, AppError) for o in outcomes) == THREADS - 5
    db_session.expire_all()
    assert db_session.get(Event, event.id).seats_available == 0
    assert db_session.scalar(select(func.count()).select_from(Booking)) == 5


def test_simultaneous_cancels_return_seats_once(
    engine, db_session, make_event, user_headers, monkeypatch
):
    event = make_event(seats_available=10)
    user = db_session.scalar(select(User))
    booking = BookingService(db_session).book(user, event.id, 4)
    db_session.commit()
    user_id, booking_id = user.id, booking.id

    def job(session):
        return BookingService(session).cancel(session.get(User, user_id), booking_id)

    rendezvous(monkeypatch, BookingRepository, "get", 6)
    outcomes = run_in_parallel(engine, job, count=6)

    assert sum(isinstance(o, Booking) for o in outcomes) == 1
    db_session.expire_all()
    assert db_session.get(Event, event.id).seats_available == 10
    assert db_session.get(Booking, booking_id).status == BookingStatus.CANCELLED

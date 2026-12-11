"""Shared fixtures. Tests run on a throwaway DB: SQLite by default, or the Postgres
instance named in TEST_DATABASE_URL (never the development database)."""
import os

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import sessionmaker

from app.database import Base, get_db, make_engine
from app.main import create_app

TEST_DB_URL = os.environ.get("TEST_DATABASE_URL", "sqlite:///./test_ticketing.db")


@pytest.fixture(scope="session")
def engine():
    eng = make_engine(TEST_DB_URL)
    yield eng
    eng.dispose()


@pytest.fixture()
def db_session(engine):
    """Fresh schema per test for full isolation."""
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    session = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture()
def client(db_session):
    app = create_app()
    app.dependency_overrides[get_db] = lambda: db_session
    return TestClient(app)


# ---- auth helpers -------------------------------------------------------------------
from app.models import Role
from app.repositories.users import UserRepository
from app.security import create_access_token, hash_password


def _headers_for(db_session, email: str, role: Role) -> dict:
    user = UserRepository(db_session).add("Test " + role.value, email, hash_password("Secret123!"), role)
    token = create_access_token(user.id, role.value)
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture()
def admin_headers(db_session):
    return _headers_for(db_session, "admin@example.com", Role.ADMIN)


@pytest.fixture()
def user_headers(db_session):
    return _headers_for(db_session, "user@example.com", Role.USER)


@pytest.fixture()
def other_user_headers(db_session):
    return _headers_for(db_session, "other@example.com", Role.USER)


# ---- event / time helpers -------------------------------------------------------------
from datetime import datetime, timedelta, timezone  # noqa: E402

from app import clock  # noqa: E402
from app.models import Event  # noqa: E402


@pytest.fixture()
def make_event(db_session):
    """Insert an event directly (bypassing API validation, e.g. to create past events)."""

    def _make(**overrides) -> Event:
        fields = {
            "code": "EVT-1", "name": "Rock Night", "venue": "City Arena", "category": "concert",
            "starts_at": datetime.now(timezone.utc) + timedelta(days=10),
            "price": 500, "seats_available": 10,
        }
        event = Event(**{**fields, **overrides})
        db_session.add(event)
        db_session.commit()
        return event

    return _make


@pytest.fixture()
def freeze_time(monkeypatch):
    """Pretend 'now' is the given moment: freeze_time(some_datetime)."""

    def _freeze(moment: datetime) -> None:
        monkeypatch.setattr(clock, "now", lambda: moment)

    return _freeze

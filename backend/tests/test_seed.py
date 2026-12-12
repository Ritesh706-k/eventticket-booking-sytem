from datetime import timedelta, timezone

from sqlalchemy import func, select

from app.config import get_settings
from app.models import Event, Role, User
from app.seed import seed


def test_seed_creates_admin_who_can_log_in(client, db_session):
    seed(db_session)
    settings = get_settings()
    admin = db_session.scalar(select(User).where(User.email == settings.admin_email))
    assert admin is not None and admin.role == Role.ADMIN
    res = client.post("/api/auth/login",
                      json={"email": settings.admin_email, "password": settings.admin_password})
    assert res.status_code == 200


def test_seed_creates_upcoming_demo_events(client, db_session):
    seed(db_session)
    token = client.post("/api/auth/login", json={
        "email": get_settings().admin_email, "password": get_settings().admin_password,
    }).json()["access_token"]
    events = client.get("/api/events", headers={"Authorization": f"Bearer {token}"}).json()
    assert len(events) >= 5
    assert {e["category"] for e in events} >= {"concert", "conference", "sports", "theatre"}


def test_seed_is_idempotent(db_session):
    seed(db_session)
    seed(db_session)
    assert db_session.scalar(select(func.count()).select_from(User)) == 1
    first_count = db_session.scalar(select(func.count()).select_from(Event))
    seed(db_session)
    assert db_session.scalar(select(func.count()).select_from(Event)) == first_count


def test_demo_events_start_at_sensible_indian_times(db_session):
    """The demo venues are in India, so show times must be daytime or evening there."""
    seed(db_session)
    ist = timezone(timedelta(hours=5, minutes=30))
    hours = [e.starts_at.astimezone(ist).hour for e in db_session.scalars(select(Event))]
    assert hours and all(9 <= hour <= 20 for hour in hours)

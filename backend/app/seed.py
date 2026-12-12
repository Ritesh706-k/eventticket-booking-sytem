"""Seed the database with an admin account and demo events.

Run with:  python -m app.seed
Safe to run repeatedly: existing records are left untouched.
"""
from datetime import timedelta, timezone

from sqlalchemy.orm import Session

from app import clock
from app.config import get_settings
from app.models import Role
from app.repositories.events import EventRepository
from app.repositories.users import UserRepository
from app.security import hash_password

# The venues are in India, so the hours below are Indian Standard Time.
IST = timezone(timedelta(hours=5, minutes=30))

# (code, name, venue, category, days from now, hour (IST), price, seats)
DEMO_EVENTS = [
    ("CON-ROCK-01", "Rock Revival Night", "City Arena, Chennai", "concert", 12, 19, 1500, 300),
    ("CON-JAZZ-02", "Jazz Under the Stars", "Open Air Theatre, Pune", "concert", 25, 20, 900, 150),
    ("CNF-PYCON-01", "PyCon India Meetup", "Convention Centre, Bengaluru", "conference", 18, 9, 2500, 500),
    ("CNF-AI-02", "Applied AI Summit", "Tech Park Hall, Hyderabad", "conference", 40, 10, 4500, 250),
    ("SPT-CRIC-01", "Premier Cricket Final", "National Stadium, Mumbai", "sports", 30, 15, 1200, 1000),
    ("SPT-FOOT-02", "City Derby Football", "Salt Lake Stadium, Kolkata", "sports", 9, 18, 600, 800),
    ("THR-PLAY-01", "The Last Curtain (Play)", "Royal Playhouse, Delhi", "theatre", 15, 19, 750, 120),
    ("THR-MUS-02", "Broadway Musical Evening", "Grand Theatre, Mumbai", "theatre", 50, 18, 2200, 200),
]


def seed(db: Session) -> None:
    settings = get_settings()
    users = UserRepository(db)
    if users.get_by_email(settings.admin_email) is None:
        users.add("Administrator", settings.admin_email,
                  hash_password(settings.admin_password), Role.ADMIN)

    events = EventRepository(db)
    base = clock.now().astimezone(IST).replace(minute=0, second=0, microsecond=0)
    for code, name, venue, category, days, hour, price, seats in DEMO_EVENTS:
        if events.get_by_code(code) is None:
            events.add(code=code, name=name, venue=venue, category=category,
                       starts_at=(base + timedelta(days=days)).replace(hour=hour),
                       price=price, seats_available=seats)


if __name__ == "__main__":
    from app.database import SessionLocal

    with SessionLocal() as session:
        seed(session)
    print("Seed complete.")

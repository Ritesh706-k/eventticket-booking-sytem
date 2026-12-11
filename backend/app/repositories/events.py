"""Data access for events."""
from dataclasses import dataclass
from datetime import datetime
from decimal import Decimal

from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

from app.models import Booking, Event


@dataclass
class EventFilters:
    name: str | None = None
    venue: str | None = None
    category: str | None = None
    date_from: datetime | None = None
    date_to: datetime | None = None
    min_price: Decimal | None = None
    max_price: Decimal | None = None


def _contains(column, text: str):
    """Case-insensitive substring match with LIKE wildcards escaped."""
    escaped = text.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
    return column.ilike(f"%{escaped}%", escape="\\")


class EventRepository:
    def __init__(self, db: Session):
        self.db = db

    def get(self, event_id: int) -> Event | None:
        return self.db.get(Event, event_id)

    def get_by_code(self, code: str) -> Event | None:
        return self.db.scalar(select(Event).where(Event.code == code))

    def add(self, **fields) -> Event:
        event = Event(**fields)
        self.db.add(event)
        self.db.commit()
        return event

    def save(self, event: Event) -> Event:
        self.db.commit()
        return event

    def delete(self, event: Event) -> None:
        self.db.delete(event)
        self.db.commit()

    def has_bookings(self, event_id: int) -> bool:
        count = self.db.scalar(select(func.count()).select_from(Booking).where(
            Booking.event_id == event_id))
        return bool(count)

    def list_upcoming(self, now: datetime, filters: EventFilters | None = None) -> list[Event]:
        filters = filters or EventFilters()
        query = select(Event).where(Event.starts_at > now)
        if filters.name:
            query = query.where(_contains(Event.name, filters.name))
        if filters.venue:
            query = query.where(_contains(Event.venue, filters.venue))
        if filters.category:
            query = query.where(func.lower(Event.category) == filters.category.lower())
        if filters.date_from:
            query = query.where(Event.starts_at >= filters.date_from)
        if filters.date_to:
            query = query.where(Event.starts_at <= filters.date_to)
        if filters.min_price is not None:
            query = query.where(Event.price >= filters.min_price)
        if filters.max_price is not None:
            query = query.where(Event.price <= filters.max_price)
        return list(self.db.scalars(query.order_by(Event.starts_at, Event.id)))

    # -- seat counters: single atomic UPDATEs so concurrent requests cannot oversell ----------
    def reserve_seats(self, event_id: int, count: int, now: datetime) -> bool:
        """Take `count` seats if enough remain and the event has not started.

        Does not commit; the caller commits together with the booking row.
        """
        result = self.db.execute(
            update(Event)
            .where(Event.id == event_id, Event.seats_available >= count, Event.starts_at > now)
            .values(seats_available=Event.seats_available - count)
        )
        return result.rowcount == 1

    def release_seats(self, event_id: int, count: int) -> None:
        """Give seats back (cancellation). Does not commit."""
        self.db.execute(
            update(Event).where(Event.id == event_id)
            .values(seats_available=Event.seats_available + count)
        )

    def add_seats(self, event_id: int, count: int) -> None:
        """Increase capacity (admin). Does not commit."""
        self.release_seats(event_id, count)

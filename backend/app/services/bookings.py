"""Booking rules: reserving seats and recording what was bought."""
from decimal import Decimal

from sqlalchemy.orm import Session

from app import clock
from app.exceptions import ConflictError, NotFoundError, ValidationError
from app.models import Booking, User
from app.repositories.bookings import BookingRepository
from app.repositories.events import EventRepository


class BookingService:
    def __init__(self, db: Session):
        self.db = db
        self.events = EventRepository(db)
        self.bookings = BookingRepository(db)

    def book(self, user: User, event_id: int, tickets: int) -> Booking:
        now = clock.now()
        event = self.events.get(event_id)
        if event is None:
            raise NotFoundError("Event not found")
        if event.starts_at <= now:
            raise ConflictError("This event has already started and can no longer be booked")
        self._check_seats(event.seats_available, tickets)

        # Seat decrement and booking row are one transaction. The decrement is a conditional
        # UPDATE, so if another request took the seats first it fails instead of overselling.
        try:
            if not self.events.reserve_seats(event.id, tickets, now):
                self.db.rollback()
                self.db.refresh(event)
                if event.starts_at <= now:
                    raise ConflictError("This event has already started and can no longer be booked")
                self._check_seats(event.seats_available, tickets)
                raise ConflictError("Could not reserve seats, please try again")
            total = Decimal(str(event.price)) * tickets  # price at the moment of booking
            booking = self.bookings.add(user.id, event.id, tickets, total, now)
            self.db.commit()
        except Exception:
            self.db.rollback()
            raise
        self.db.refresh(booking)
        return booking

    @staticmethod
    def _check_seats(available: int, tickets: int) -> None:
        if available == 0:
            raise ValidationError("This event is sold out")
        if tickets > available:
            raise ValidationError(f"Only {available} seat(s) available, cannot book {tickets}")

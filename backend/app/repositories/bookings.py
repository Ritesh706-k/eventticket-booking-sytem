"""Data access for bookings."""
from datetime import datetime
from decimal import Decimal

from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.models import Booking, BookingStatus


class BookingRepository:
    def __init__(self, db: Session):
        self.db = db

    def add(self, user_id: int, event_id: int, tickets: int, total_price: Decimal,
            booked_at: datetime) -> Booking:
        """Stage a confirmed booking. Does not commit."""
        booking = Booking(user_id=user_id, event_id=event_id, tickets=tickets,
                          total_price=total_price, booked_at=booked_at,
                          status=BookingStatus.CONFIRMED)
        self.db.add(booking)
        self.db.flush()
        return booking

    def get(self, booking_id: int) -> Booking | None:
        return self.db.get(Booking, booking_id)

    def list_for_user(self, user_id: int) -> list[Booking]:
        query = (select(Booking).where(Booking.user_id == user_id)
                 .order_by(Booking.booked_at.desc(), Booking.id.desc()))
        return list(self.db.scalars(query))

    def mark_cancelled(self, booking_id: int) -> bool:
        """Flip confirmed -> cancelled atomically; False if it was not confirmed any more.

        The status condition makes a double cancel (even two simultaneous requests)
        succeed only once, so seats are never returned twice. Does not commit.
        """
        result = self.db.execute(
            update(Booking)
            .where(Booking.id == booking_id, Booking.status == BookingStatus.CONFIRMED)
            .values(status=BookingStatus.CANCELLED)
        )
        return result.rowcount == 1

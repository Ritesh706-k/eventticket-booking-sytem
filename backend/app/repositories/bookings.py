"""Data access for bookings."""
from datetime import datetime
from decimal import Decimal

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

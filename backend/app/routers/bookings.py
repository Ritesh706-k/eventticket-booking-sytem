"""Booking endpoints for the logged-in user."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app import clock
from app.database import get_db
from app.deps import get_current_user
from app.models import User
from app.schemas import BookingOut
from app.services.bookings import BookingService

router = APIRouter(prefix="/api/bookings", tags=["bookings"])


@router.get("/me", response_model=list[BookingOut])
def my_bookings(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    now = clock.now()
    return [BookingOut.from_booking(b, now) for b in BookingService(db).list_for_user(user)]


@router.post("/{booking_id}/cancel", response_model=BookingOut)
def cancel_booking(booking_id: int, user: User = Depends(get_current_user),
                   db: Session = Depends(get_db)):
    booking = BookingService(db).cancel(user, booking_id)
    return BookingOut.from_booking(booking, clock.now())

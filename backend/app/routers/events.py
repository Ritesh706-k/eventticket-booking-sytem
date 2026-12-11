"""Event endpoints. Reading needs a login; writing needs an admin."""
from decimal import Decimal

from fastapi import APIRouter, Depends, Query, Response
from pydantic import AwareDatetime
from sqlalchemy.orm import Session

from app import clock
from app.database import get_db
from app.deps import get_current_user, require_admin
from app.models import User
from app.repositories.events import EventFilters
from app.schemas import AddSeatsRequest, BookingOut, BookRequest, EventCreate, EventOut, EventUpdate
from app.services.bookings import BookingService
from app.services.events import EventService

router = APIRouter(prefix="/api/events", tags=["events"])


@router.post("", response_model=EventOut, status_code=201, dependencies=[Depends(require_admin)])
def create_event(body: EventCreate, db: Session = Depends(get_db)):
    return EventService(db).create(body)


@router.get("", response_model=list[EventOut], dependencies=[Depends(get_current_user)])
def list_events(db: Session = Depends(get_db)):
    return EventService(db).list_upcoming()


# Declared before "/{event_id}" routes so "search" is never parsed as an id.
@router.get("/search", response_model=list[EventOut], dependencies=[Depends(get_current_user)])
def search_events(
    name: str | None = None,
    venue: str | None = None,
    category: str | None = None,
    date_from: AwareDatetime | None = None,
    date_to: AwareDatetime | None = None,
    min_price: Decimal | None = Query(default=None, ge=0),
    max_price: Decimal | None = Query(default=None, ge=0),
    db: Session = Depends(get_db),
):
    filters = EventFilters(name, venue, category, date_from, date_to,
                           min_price, max_price)
    return EventService(db).search(filters)


@router.put("/{event_id}", response_model=EventOut, dependencies=[Depends(require_admin)])
def update_event(event_id: int, body: EventUpdate, db: Session = Depends(get_db)):
    return EventService(db).update(event_id, body)


@router.delete("/{event_id}", status_code=204, dependencies=[Depends(require_admin)])
def delete_event(event_id: int, db: Session = Depends(get_db)):
    EventService(db).delete(event_id)
    return Response(status_code=204)



@router.post("/{event_id}/book", response_model=BookingOut, status_code=201)
def book_event(event_id: int, body: BookRequest, user: User = Depends(get_current_user),
               db: Session = Depends(get_db)):
    booking = BookingService(db).book(user, event_id, body.tickets)
    return BookingOut.from_booking(booking, clock.now())


@router.post("/{event_id}/add-seats", response_model=EventOut, dependencies=[Depends(require_admin)])
def add_seats(event_id: int, body: AddSeatsRequest, db: Session = Depends(get_db)):
    return EventService(db).add_seats(event_id, body.seats)

"""Event management rules."""
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app import clock
from app.exceptions import ConflictError, NotFoundError, ValidationError
from app.models import Event
from app.repositories.events import EventFilters, EventRepository
from app.schemas import EventCreate, EventUpdate

DUPLICATE_CODE = "An event with this code already exists"


class EventService:
    def __init__(self, db: Session):
        self.db = db
        self.events = EventRepository(db)

    def create(self, data: EventCreate) -> Event:
        self._ensure_code_free(data.code)
        try:
            return self.events.add(**data.model_dump())
        except IntegrityError as exc:  # lost a race on the unique code
            self.db.rollback()
            raise ConflictError(DUPLICATE_CODE) from exc

    def list_upcoming(self) -> list[Event]:
        return self.events.list_upcoming(clock.now())

    def search(self, filters: EventFilters) -> list[Event]:
        self._validate_ranges(filters)
        return self.events.list_upcoming(clock.now(), filters)

    def update(self, event_id: int, data: EventUpdate) -> Event:
        event = self._get_or_404(event_id)
        changes = data.model_dump(exclude_unset=True)
        if "code" in changes:
            self._ensure_code_free(changes["code"], exclude_id=event.id)
        for field, value in changes.items():
            setattr(event, field, value)
        try:
            return self.events.save(event)
        except IntegrityError as exc:
            self.db.rollback()
            raise ConflictError(DUPLICATE_CODE) from exc

    def add_seats(self, event_id: int, seats: int) -> Event:
        event = self._get_or_404(event_id)
        self.events.add_seats(event.id, seats)
        self.db.commit()
        self.db.refresh(event)
        return event

    def delete(self, event_id: int) -> None:
        event = self._get_or_404(event_id)
        if self.events.has_bookings(event.id):
            raise ConflictError("Cannot delete an event that has bookings")
        self.events.delete(event)

    # -- helpers -------------------------------------------------------------------------
    def _get_or_404(self, event_id: int) -> Event:
        event = self.events.get(event_id)
        if event is None:
            raise NotFoundError("Event not found")
        return event

    def _ensure_code_free(self, code: str, exclude_id: int | None = None) -> None:
        existing = self.events.get_by_code(code)
        if existing is not None and existing.id != exclude_id:
            raise ConflictError(DUPLICATE_CODE)

    @staticmethod
    def _validate_ranges(f: EventFilters) -> None:
        if f.min_price is not None and f.max_price is not None and f.min_price > f.max_price:
            raise ValidationError("min_price must not be greater than max_price")
        if f.date_from and f.date_to and f.date_from > f.date_to:
            raise ValidationError("date_from must not be after date_to")

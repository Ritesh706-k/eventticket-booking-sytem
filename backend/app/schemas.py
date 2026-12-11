"""Pydantic request/response schemas."""
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

from app.models import Role


class RegisterRequest(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=64)

    @field_validator("name")
    @classmethod
    def strip_name(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("name must not be blank")
        return value

    @field_validator("password")
    @classmethod
    def password_fits_bcrypt(cls, value: str) -> str:
        if len(value.encode()) > 72:
            raise ValueError("password must be at most 72 bytes")
        return value


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: EmailStr
    role: Role


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"


# ------------------------------- events -------------------------------------------------
from datetime import datetime
from decimal import Decimal
from typing import Annotated

from pydantic import AwareDatetime, PlainSerializer, model_validator

from app import clock

Money = Annotated[
    Decimal, Field(ge=0, max_digits=10, decimal_places=2), PlainSerializer(float, return_type=float)
]


def _non_blank(value: str) -> str:
    value = value.strip()
    if not value:
        raise ValueError("must not be blank")
    return value


def _future(value: datetime) -> datetime:
    if value <= clock.now():
        raise ValueError("must be in the future")
    return value


class EventCreate(BaseModel):
    code: str = Field(min_length=1, max_length=50)
    name: str = Field(min_length=1, max_length=200)
    venue: str = Field(min_length=1, max_length=200)
    category: str = Field(min_length=1, max_length=50)
    starts_at: AwareDatetime
    price: Money
    seats_available: int = Field(ge=0)

    @field_validator("code")
    @classmethod
    def normalise_code(cls, value: str) -> str:
        return _non_blank(value).upper()

    @field_validator("category")
    @classmethod
    def normalise_category(cls, value: str) -> str:
        return _non_blank(value).lower()

    _strip = field_validator("name", "venue")(classmethod(lambda cls, v: _non_blank(v)))
    _future_start = field_validator("starts_at")(classmethod(lambda cls, v: _future(v)))


class EventUpdate(BaseModel):
    """Partial update. Seats are changed only through the add-seats endpoint."""

    code: str | None = Field(default=None, min_length=1, max_length=50)
    name: str | None = Field(default=None, min_length=1, max_length=200)
    venue: str | None = Field(default=None, min_length=1, max_length=200)
    category: str | None = Field(default=None, min_length=1, max_length=50)
    starts_at: AwareDatetime | None = None
    price: Money | None = None

    @field_validator("code")
    @classmethod
    def normalise_code(cls, value: str | None) -> str | None:
        return None if value is None else _non_blank(value).upper()

    @field_validator("category")
    @classmethod
    def normalise_category(cls, value: str | None) -> str | None:
        return None if value is None else _non_blank(value).lower()

    @field_validator("name", "venue")
    @classmethod
    def strip_text(cls, value: str | None) -> str | None:
        return None if value is None else _non_blank(value)

    @field_validator("starts_at")
    @classmethod
    def must_be_future(cls, value: datetime | None) -> datetime | None:
        return None if value is None else _future(value)

    @model_validator(mode="after")
    def at_least_one_field(self):
        if not self.model_fields_set:
            raise ValueError("provide at least one field to update")
        return self


class EventOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    name: str
    venue: str
    category: str
    starts_at: datetime
    price: Money
    seats_available: int


# ------------------------------- bookings -----------------------------------------------
from pydantic import StrictInt

from app.models import BookingStatus


class BookRequest(BaseModel):
    # StrictInt: reject 2.5, "2", true. Range errors are reported by the service so the
    # message can mention the seats left.
    tickets: StrictInt = Field(ge=1)


class AddSeatsRequest(BaseModel):
    seats: StrictInt = Field(ge=1)


class BookingOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    event_id: int
    tickets: int
    total_price: Money
    booked_at: datetime
    status: BookingStatus
    event: EventOut
    can_cancel: bool = False

    @classmethod
    def from_booking(cls, booking, now: datetime) -> "BookingOut":
        out = cls.model_validate(booking)
        out.can_cancel = booking.status == BookingStatus.CONFIRMED and booking.event.starts_at > now
        return out

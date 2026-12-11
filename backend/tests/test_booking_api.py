"""Booking tickets and adding seats."""
from datetime import timedelta

import pytest


def book(client, headers, event_id, tickets):
    return client.post(f"/api/events/{event_id}/book", json={"tickets": tickets}, headers=headers)


def seats_of(db_session, event):
    db_session.refresh(event)
    return event.seats_available


# ---------------- booking: happy path ----------------
def test_booking_creates_confirmed_record_and_reduces_seats(client, user_headers, make_event, db_session):
    event = make_event(price=500, seats_available=10)
    res = book(client, user_headers, event.id, 3)
    assert res.status_code == 201
    body = res.json()
    assert body["tickets"] == 3
    assert body["total_price"] == 1500
    assert body["status"] == "confirmed"
    assert body["event_id"] == event.id
    assert body["booked_at"]
    assert seats_of(db_session, event) == 7


def test_booking_all_remaining_seats_then_sold_out(client, user_headers, make_event, db_session):
    event = make_event(seats_available=2)
    assert book(client, user_headers, event.id, 2).status_code == 201
    assert seats_of(db_session, event) == 0
    res = book(client, user_headers, event.id, 1)
    assert res.status_code == 422
    assert "sold out" in res.json()["detail"].lower()


def test_total_price_uses_decimal_precision(client, user_headers, make_event):
    event = make_event(price="19.99")
    assert book(client, user_headers, event.id, 3).json()["total_price"] == 59.97


# ---------------- booking: validation ----------------
@pytest.mark.parametrize("bad", [0, -1, 2.5, "two", None, True])
def test_invalid_ticket_count_is_rejected_and_seats_unchanged(
    client, user_headers, make_event, db_session, bad
):
    event = make_event(seats_available=10)
    res = client.post(f"/api/events/{event.id}/book", json={"tickets": bad}, headers=user_headers)
    assert res.status_code == 422
    assert seats_of(db_session, event) == 10


def test_missing_ticket_field_is_rejected(client, user_headers, make_event):
    event = make_event()
    assert client.post(f"/api/events/{event.id}/book", json={}, headers=user_headers).status_code == 422


def test_more_tickets_than_seats_is_rejected_with_clear_error(client, user_headers, make_event, db_session):
    event = make_event(seats_available=4)
    res = book(client, user_headers, event.id, 5)
    assert res.status_code == 422
    assert "4" in res.json()["detail"]
    assert seats_of(db_session, event) == 4


# ---------------- booking: rules ----------------
def test_booking_requires_authentication(client, make_event):
    event = make_event()
    assert client.post(f"/api/events/{event.id}/book", json={"tickets": 1}).status_code == 401


def test_booking_unknown_event_is_404(client, user_headers):
    assert book(client, user_headers, 999, 1).status_code == 404


def test_past_event_cannot_be_booked(client, user_headers, make_event, db_session):
    from datetime import datetime, timezone

    event = make_event(starts_at=datetime.now(timezone.utc) - timedelta(hours=1))
    res = book(client, user_headers, event.id, 1)
    assert res.status_code == 409
    assert "started" in res.json()["detail"].lower()
    assert seats_of(db_session, event) == 10


def test_event_that_starts_while_user_waits_cannot_be_booked(
    client, user_headers, make_event, freeze_time
):
    event = make_event()
    freeze_time(event.starts_at)  # exactly at start time counts as started
    assert book(client, user_headers, event.id, 1).status_code == 409


# ---------------- add seats ----------------
def add_seats(client, headers, event_id, seats):
    return client.post(f"/api/events/{event_id}/add-seats", json={"seats": seats}, headers=headers)


def test_admin_can_add_seats(client, admin_headers, make_event):
    event = make_event(seats_available=10)
    res = add_seats(client, admin_headers, event.id, 50)
    assert res.status_code == 200
    assert res.json()["seats_available"] == 60


def test_adding_seats_to_sold_out_event_reopens_it(client, admin_headers, user_headers, make_event):
    event = make_event(seats_available=0)
    assert book(client, user_headers, event.id, 1).status_code == 422
    add_seats(client, admin_headers, event.id, 5)
    assert book(client, user_headers, event.id, 1).status_code == 201


def test_add_seats_forbidden_for_regular_user(client, user_headers, make_event):
    event = make_event()
    assert add_seats(client, user_headers, event.id, 5).status_code == 403


def test_add_seats_requires_authentication(client, make_event):
    event = make_event()
    assert client.post(f"/api/events/{event.id}/add-seats", json={"seats": 5}).status_code == 401


@pytest.mark.parametrize("bad", [0, -3, 1.5, "ten", None])
def test_add_seats_rejects_invalid_amounts(client, admin_headers, make_event, db_session, bad):
    event = make_event(seats_available=10)
    res = client.post(f"/api/events/{event.id}/add-seats", json={"seats": bad}, headers=admin_headers)
    assert res.status_code == 422
    assert seats_of(db_session, event) == 10


def test_add_seats_unknown_event_is_404(client, admin_headers):
    assert add_seats(client, admin_headers, 999, 5).status_code == 404

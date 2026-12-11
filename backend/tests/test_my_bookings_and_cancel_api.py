"""Viewing own bookings and cancelling them."""
from datetime import timedelta


def book(client, headers, event_id, tickets=1):
    return client.post(f"/api/events/{event_id}/book", json={"tickets": tickets}, headers=headers)


def cancel(client, headers, booking_id):
    return client.post(f"/api/bookings/{booking_id}/cancel", headers=headers)


def seats(db_session, event):
    db_session.refresh(event)
    return event.seats_available


# ---------------- GET /api/bookings/me ----------------
def test_my_bookings_requires_authentication(client):
    assert client.get("/api/bookings/me").status_code == 401


def test_my_bookings_empty_for_new_user(client, user_headers):
    res = client.get("/api/bookings/me", headers=user_headers)
    assert res.status_code == 200 and res.json() == []


def test_my_bookings_lists_only_own_with_event_details(client, user_headers, other_user_headers, make_event):
    event = make_event()
    book(client, user_headers, event.id, 2)
    book(client, other_user_headers, event.id, 1)
    res = client.get("/api/bookings/me", headers=user_headers)
    rows = res.json()
    assert len(rows) == 1
    assert rows[0]["tickets"] == 2
    assert rows[0]["event"]["name"] == "Rock Night"
    assert rows[0]["can_cancel"] is True


def test_my_bookings_newest_first(client, user_headers, make_event):
    a = make_event(code="A")
    b = make_event(code="B")
    first = book(client, user_headers, a.id).json()["id"]
    second = book(client, user_headers, b.id).json()["id"]
    ids = [r["id"] for r in client.get("/api/bookings/me", headers=user_headers).json()]
    assert ids == [second, first]


def test_booking_keeps_price_paid_when_event_price_changes(
    client, user_headers, admin_headers, make_event
):
    event = make_event(price=500)
    book(client, user_headers, event.id, 2)
    client.put(f"/api/events/{event.id}", json={"price": 900}, headers=admin_headers)
    row = client.get("/api/bookings/me", headers=user_headers).json()[0]
    assert row["total_price"] == 1000


# ---------------- cancel ----------------
def test_cancel_marks_cancelled_and_returns_seats(client, user_headers, make_event, db_session):
    event = make_event(seats_available=10)
    booking_id = book(client, user_headers, event.id, 4).json()["id"]
    assert seats(db_session, event) == 6
    res = cancel(client, user_headers, booking_id)
    assert res.status_code == 200
    assert res.json()["status"] == "cancelled"
    assert res.json()["can_cancel"] is False
    assert seats(db_session, event) == 10


def test_cancelled_booking_still_listed_with_status(client, user_headers, make_event):
    event = make_event()
    booking_id = book(client, user_headers, event.id).json()["id"]
    cancel(client, user_headers, booking_id)
    row = client.get("/api/bookings/me", headers=user_headers).json()[0]
    assert row["status"] == "cancelled" and row["can_cancel"] is False


def test_cannot_cancel_twice_and_seats_returned_once(client, user_headers, make_event, db_session):
    event = make_event(seats_available=10)
    booking_id = book(client, user_headers, event.id, 3).json()["id"]
    assert cancel(client, user_headers, booking_id).status_code == 200
    again = cancel(client, user_headers, booking_id)
    assert again.status_code == 409
    assert "already cancelled" in again.json()["detail"].lower()
    assert seats(db_session, event) == 10


def test_only_owner_can_cancel(client, user_headers, other_user_headers, make_event, db_session):
    event = make_event(seats_available=10)
    booking_id = book(client, user_headers, event.id, 2).json()["id"]
    res = cancel(client, other_user_headers, booking_id)
    assert res.status_code == 403
    assert seats(db_session, event) == 8
    status = client.get("/api/bookings/me", headers=user_headers).json()[0]["status"]
    assert status == "confirmed"


def test_admin_cannot_cancel_someone_elses_booking(client, user_headers, admin_headers, make_event):
    event = make_event()
    booking_id = book(client, user_headers, event.id).json()["id"]
    assert cancel(client, admin_headers, booking_id).status_code == 403


def test_cannot_cancel_after_event_started(client, user_headers, make_event, db_session, freeze_time):
    event = make_event(seats_available=10)
    booking_id = book(client, user_headers, event.id, 2).json()["id"]
    freeze_time(event.starts_at + timedelta(minutes=1))
    res = cancel(client, user_headers, booking_id)
    assert res.status_code == 409
    assert "started" in res.json()["detail"].lower()
    assert seats(db_session, event) == 8
    row = client.get("/api/bookings/me", headers=user_headers).json()[0]
    assert row["status"] == "confirmed" and row["can_cancel"] is False


def test_cancel_unknown_booking_is_404(client, user_headers):
    assert cancel(client, user_headers, 999).status_code == 404


def test_cancel_requires_authentication(client):
    assert client.post("/api/bookings/1/cancel").status_code == 401


def test_cancelled_seats_can_be_booked_again(client, user_headers, other_user_headers, make_event):
    event = make_event(seats_available=2)
    booking_id = book(client, user_headers, event.id, 2).json()["id"]
    assert book(client, other_user_headers, event.id, 1).status_code == 422
    cancel(client, user_headers, booking_id)
    assert book(client, other_user_headers, event.id, 2).status_code == 201


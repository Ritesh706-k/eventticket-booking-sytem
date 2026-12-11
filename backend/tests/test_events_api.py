from datetime import datetime, timedelta, timezone

from app.models import Booking, BookingStatus, Event, User


def future(days=10):
    return (datetime.now(timezone.utc) + timedelta(days=days)).isoformat()


def payload(**overrides):
    base = {
        "code": "CON-001",
        "name": "Rock Night",
        "venue": "City Arena",
        "category": "concert",
        "starts_at": future(),
        "price": 499.5,
        "seats_available": 100,
    }
    return {**base, **overrides}


def create(client, headers, **overrides):
    return client.post("/api/events", json=payload(**overrides), headers=headers)


# ---------------- create ----------------
def test_admin_can_create_event(client, admin_headers):
    res = create(client, admin_headers)
    assert res.status_code == 201
    body = res.json()
    assert body["id"] and body["code"] == "CON-001" and body["seats_available"] == 100
    assert body["price"] == 499.5


def test_create_requires_authentication(client):
    assert client.post("/api/events", json=payload()).status_code == 401


def test_create_forbidden_for_regular_user(client, user_headers):
    assert create(client, user_headers).status_code == 403


def test_duplicate_code_is_rejected_with_clear_error(client, admin_headers):
    create(client, admin_headers)
    res = create(client, admin_headers, name="Other")
    assert res.status_code == 409
    assert "code" in res.json()["detail"].lower()


def test_duplicate_code_is_case_insensitive(client, admin_headers):
    create(client, admin_headers, code="abc-1")
    assert create(client, admin_headers, code="ABC-1").status_code == 409


def test_create_rejects_past_date(client, admin_headers):
    assert create(client, admin_headers, starts_at=future(-1)).status_code == 422


def test_create_rejects_naive_datetime(client, admin_headers):
    assert create(client, admin_headers, starts_at="2099-01-01T10:00:00").status_code == 422


def test_create_rejects_negative_price_and_seats(client, admin_headers):
    assert create(client, admin_headers, price=-1).status_code == 422
    assert create(client, admin_headers, seats_available=-5).status_code == 422


def test_create_rejects_blank_fields(client, admin_headers):
    assert create(client, admin_headers, name="  ").status_code == 422
    assert create(client, admin_headers, venue="").status_code == 422


# ---------------- list ----------------
def test_list_requires_authentication(client):
    assert client.get("/api/events").status_code == 401


def test_list_returns_only_upcoming_sorted_by_date(client, admin_headers, user_headers, db_session):
    create(client, admin_headers, code="B", starts_at=future(20))
    create(client, admin_headers, code="A", starts_at=future(5))
    # A past event can only exist via direct insertion (the API refuses to create one).
    db_session.add(Event(
        code="OLD", name="Old", venue="V", category="concert",
        starts_at=datetime.now(timezone.utc) - timedelta(days=1), price=10, seats_available=5,
    ))
    db_session.commit()
    res = client.get("/api/events", headers=user_headers)
    assert res.status_code == 200
    assert [e["code"] for e in res.json()] == ["A", "B"]


# ---------------- search ----------------
def seed_for_search(client, admin_headers):
    create(client, admin_headers, code="1", name="Rock Night", venue="City Arena",
           category="concert", price=500, starts_at=future(5))
    create(client, admin_headers, code="2", name="PyCon India", venue="Convention Hall",
           category="conference", price=1500, starts_at=future(15))
    create(client, admin_headers, code="3", name="Derby Final", venue="City Stadium",
           category="sports", price=300, starts_at=future(30))


def codes(res):
    return sorted(e["code"] for e in res.json())


def test_search_by_name_partial_case_insensitive(client, admin_headers, user_headers):
    seed_for_search(client, admin_headers)
    assert codes(client.get("/api/events/search?name=rock", headers=user_headers)) == ["1"]


def test_search_by_venue(client, admin_headers, user_headers):
    seed_for_search(client, admin_headers)
    assert codes(client.get("/api/events/search?venue=city", headers=user_headers)) == ["1", "3"]


def test_search_by_category_is_case_insensitive(client, admin_headers, user_headers):
    seed_for_search(client, admin_headers)
    assert codes(client.get("/api/events/search?category=SPORTS", headers=user_headers)) == ["3"]


def test_search_by_price_range(client, admin_headers, user_headers):
    seed_for_search(client, admin_headers)
    res = client.get("/api/events/search?min_price=400&max_price=1500", headers=user_headers)
    assert codes(res) == ["1", "2"]


def test_search_by_date_range(client, admin_headers, user_headers):
    seed_for_search(client, admin_headers)
    start = (datetime.now(timezone.utc) + timedelta(days=10)).isoformat()
    end = (datetime.now(timezone.utc) + timedelta(days=20)).isoformat()
    res = client.get("/api/events/search", params={"date_from": start, "date_to": end},
                     headers=user_headers)
    assert codes(res) == ["2"]


def test_search_combines_filters(client, admin_headers, user_headers):
    seed_for_search(client, admin_headers)
    res = client.get("/api/events/search?venue=city&max_price=400", headers=user_headers)
    assert codes(res) == ["3"]


def test_search_without_filters_returns_all_upcoming(client, admin_headers, user_headers):
    seed_for_search(client, admin_headers)
    assert len(client.get("/api/events/search", headers=user_headers).json()) == 3


def test_search_rejects_inverted_ranges(client, user_headers):
    assert client.get("/api/events/search?min_price=10&max_price=5", headers=user_headers).status_code == 422
    res = client.get("/api/events/search", params={
        "date_from": future(10), "date_to": future(2)}, headers=user_headers)
    assert res.status_code == 422


def test_search_requires_authentication(client):
    assert client.get("/api/events/search").status_code == 401


# ---------------- update ----------------
def test_admin_can_update_event_partially(client, admin_headers):
    event_id = create(client, admin_headers).json()["id"]
    res = client.put(f"/api/events/{event_id}", json={"name": "Renamed", "price": 650},
                     headers=admin_headers)
    assert res.status_code == 200
    assert res.json()["name"] == "Renamed" and res.json()["price"] == 650
    assert res.json()["venue"] == "City Arena"


def test_update_forbidden_for_regular_user(client, admin_headers, user_headers):
    event_id = create(client, admin_headers).json()["id"]
    assert client.put(f"/api/events/{event_id}", json={"name": "X"}, headers=user_headers).status_code == 403


def test_update_unknown_event_is_404(client, admin_headers):
    assert client.put("/api/events/999", json={"name": "X"}, headers=admin_headers).status_code == 404


def test_update_to_existing_code_is_rejected(client, admin_headers):
    create(client, admin_headers, code="TAKEN")
    other = create(client, admin_headers, code="MINE").json()["id"]
    res = client.put(f"/api/events/{other}", json={"code": "taken"}, headers=admin_headers)
    assert res.status_code == 409


def test_update_keeping_own_code_is_allowed(client, admin_headers):
    event_id = create(client, admin_headers).json()["id"]
    res = client.put(f"/api/events/{event_id}", json={"code": "con-001", "name": "Again"},
                     headers=admin_headers)
    assert res.status_code == 200


def test_update_rejects_past_date_and_empty_body(client, admin_headers):
    event_id = create(client, admin_headers).json()["id"]
    assert client.put(f"/api/events/{event_id}", json={"starts_at": future(-2)},
                      headers=admin_headers).status_code == 422
    assert client.put(f"/api/events/{event_id}", json={}, headers=admin_headers).status_code == 422


# ---------------- delete ----------------
def test_admin_can_delete_event(client, admin_headers, user_headers):
    event_id = create(client, admin_headers).json()["id"]
    assert client.delete(f"/api/events/{event_id}", headers=admin_headers).status_code == 204
    assert client.get("/api/events", headers=user_headers).json() == []


def test_delete_forbidden_for_regular_user(client, admin_headers, user_headers):
    event_id = create(client, admin_headers).json()["id"]
    assert client.delete(f"/api/events/{event_id}", headers=user_headers).status_code == 403


def test_delete_unknown_event_is_404(client, admin_headers):
    assert client.delete("/api/events/999", headers=admin_headers).status_code == 404


def test_delete_event_with_bookings_is_conflict(client, admin_headers, db_session):
    event_id = create(client, admin_headers).json()["id"]
    user = db_session.query(User).first()
    db_session.add(Booking(user_id=user.id, event_id=event_id, tickets=1, total_price=499.5,
                           booked_at=datetime.now(timezone.utc), status=BookingStatus.CONFIRMED))
    db_session.commit()
    res = client.delete(f"/api/events/{event_id}", headers=admin_headers)
    assert res.status_code == 409
    assert "booking" in res.json()["detail"].lower()

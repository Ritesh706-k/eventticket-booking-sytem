"""Every error body is {"detail": "<readable string>"}, never a nested list."""


def assert_readable(res, status, *fragments):
    assert res.status_code == status
    detail = res.json()["detail"]
    assert isinstance(detail, str)
    for fragment in fragments:
        assert fragment.lower() in detail.lower()


def test_validation_error_names_the_field(client):
    res = client.post("/api/auth/register",
                      json={"name": "A", "email": "a@example.com", "password": "short"})
    assert_readable(res, 422, "password")


def test_invalid_ticket_count_message_names_tickets(client, user_headers, make_event):
    event = make_event()
    res = client.post(f"/api/events/{event.id}/book", json={"tickets": 0}, headers=user_headers)
    assert_readable(res, 422, "tickets")


def test_missing_body_field_is_readable(client, user_headers, make_event):
    event = make_event()
    res = client.post(f"/api/events/{event.id}/book", json={}, headers=user_headers)
    assert_readable(res, 422, "tickets", "required")


def test_multiple_problems_are_all_reported(client, admin_headers):
    res = client.post("/api/events", json={"code": "X", "name": "N"}, headers=admin_headers)
    assert_readable(res, 422, "venue", "category", "price")


def test_non_numeric_path_id_is_readable(client, user_headers):
    res = client.post("/api/bookings/abc/cancel", headers=user_headers)
    assert_readable(res, 422, "booking_id")


def test_auth_and_domain_errors_keep_the_same_shape(client):
    assert_readable(client.get("/api/events"), 401, "authentication")

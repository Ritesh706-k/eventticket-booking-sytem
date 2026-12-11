VALID = {"name": "Asha", "email": "asha@example.com", "password": "Secret123!"}


def register(client, **overrides):
    return client.post("/api/auth/register", json={**VALID, **overrides})


def test_register_creates_user_without_exposing_password(client):
    res = register(client)
    assert res.status_code == 201
    body = res.json()
    assert body["email"] == "asha@example.com"
    assert body["role"] == "user"
    assert "password" not in body and "password_hash" not in body


def test_register_cannot_choose_admin_role(client):
    res = register(client, role="admin")
    assert res.status_code == 201
    assert res.json()["role"] == "user"


def test_register_duplicate_email_is_conflict_case_insensitive(client):
    register(client)
    res = register(client, email="ASHA@example.com")
    assert res.status_code == 409
    assert "already" in res.json()["detail"].lower()


def test_register_rejects_invalid_email(client):
    assert register(client, email="not-an-email").status_code == 422


def test_register_rejects_short_password(client):
    assert register(client, password="123").status_code == 422


def test_login_returns_bearer_token(client):
    register(client)
    res = client.post("/api/auth/login", json={"email": "asha@example.com", "password": "Secret123!"})
    assert res.status_code == 200
    assert res.json()["token_type"] == "bearer"
    assert res.json()["access_token"]


def test_login_wrong_password_is_401(client):
    register(client)
    res = client.post("/api/auth/login", json={"email": "asha@example.com", "password": "wrong-pass"})
    assert res.status_code == 401


def test_login_unknown_user_gives_same_401(client):
    res = client.post("/api/auth/login", json={"email": "ghost@example.com", "password": "whatever1"})
    assert res.status_code == 401
    assert res.json()["detail"] == "Invalid email or password"


def test_me_requires_token(client):
    assert client.get("/api/auth/me").status_code == 401


def test_me_returns_current_user(client):
    register(client)
    token = client.post(
        "/api/auth/login", json={"email": "asha@example.com", "password": "Secret123!"}
    ).json()["access_token"]
    res = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200
    assert res.json()["email"] == "asha@example.com"


def test_me_rejects_bad_token(client):
    res = client.get("/api/auth/me", headers={"Authorization": "Bearer garbage"})
    assert res.status_code == 401

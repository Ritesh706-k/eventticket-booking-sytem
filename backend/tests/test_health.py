def test_unknown_route_returns_404(client):
    assert client.get("/nope").status_code == 404

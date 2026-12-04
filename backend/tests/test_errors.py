from unittest.mock import MagicMock

from fastapi.testclient import TestClient

from app.core import supabase as supabase_core
from app.main import app


def _assert_error_shape(payload: dict, expected_code: str) -> dict:
    assert set(payload.keys()) == {"error"}
    err = payload["error"]
    assert set(err.keys()) == {"code", "message"}
    assert err["code"] == expected_code
    assert isinstance(err["message"], str) and len(err["message"]) > 0
    return err


def test_validation_error_uses_unified_format(client):
    response = client.post("/api/assistant/chat", json={"lang": "en"})

    assert response.status_code == 422
    _assert_error_shape(response.json(), "VALIDATION_ERROR")


def test_not_found_error_uses_unified_format(client, monkeypatch):
    mock_query = MagicMock()
    mock_query.select.return_value = mock_query
    mock_query.eq.return_value = mock_query
    mock_query.execute.return_value = MagicMock(data=[])
    mock_client = MagicMock()
    mock_client.table.return_value = mock_query
    monkeypatch.setattr("app.services.places.get_supabase", lambda: mock_client)

    response = client.get("/api/places/missing-id")

    assert response.status_code == 404
    err = _assert_error_shape(response.json(), "NOT_FOUND")
    assert err["message"] == "Place not found"


def test_unauthorized_error_uses_unified_format(client):
    response = client.get("/api/passport")

    assert response.status_code == 401
    _assert_error_shape(response.json(), "UNAUTHORIZED")


def test_rate_limit_error_uses_unified_format(client):
    # Reset slowapi storage so repeated runs stay deterministic
    app.state.limiter._storage.reset()

    last_response = None
    for _ in range(11):
        last_response = client.post(
            "/api/assistant/chat",
            json={"message": "hello", "lang": "en"},
        )

    assert last_response is not None
    assert last_response.status_code == 429
    _assert_error_shape(last_response.json(), "RATE_LIMITED")
    app.state.limiter._storage.reset()


def test_server_error_hides_internal_details(monkeypatch):
    monkeypatch.setattr(
        "app.services.places.get_supabase",
        MagicMock(side_effect=RuntimeError("secret internal connection string")),
    )
    monkeypatch.setattr(
        supabase_core,
        "get_supabase",
        MagicMock(side_effect=RuntimeError("secret internal connection string")),
    )

    with TestClient(app, raise_server_exceptions=False) as safe_client:
        response = safe_client.get("/api/places")

    assert response.status_code == 500
    err = _assert_error_shape(response.json(), "INTERNAL_ERROR")
    assert err["message"] == "Internal server error"
    assert "secret" not in response.text
    assert "Traceback" not in response.text

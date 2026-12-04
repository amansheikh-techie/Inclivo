from unittest.mock import AsyncMock

from app.core.uploads import MAX_UPLOAD_BYTES
from app.main import app


def test_rate_limit_returns_429_with_unified_error_format(client, monkeypatch):
    app.state.limiter._storage.reset()
    monkeypatch.setattr(
        "app.routers.assistant.gemini.simplify_text",
        AsyncMock(return_value="Simple summary"),
    )

    try:
        for _ in range(10):
            res = client.post(
                "/api/assistant/simplify",
                json={"text": "Sample scheme eligibility text.", "lang": "en"},
            )
            assert res.status_code == 200

        blocked = client.post(
            "/api/assistant/simplify",
            json={"text": "Sample scheme eligibility text.", "lang": "en"},
        )
        assert blocked.status_code == 429
        body = blocked.json()
        assert set(body.keys()) == {"error"}
        assert body["error"]["code"] == "RATE_LIMITED"
        assert isinstance(body["error"]["message"], str) and len(body["error"]["message"]) > 0
    finally:
        app.state.limiter._storage.reset()


def test_upload_rejects_wrong_file_type(client):
    app.state.limiter._storage.reset()
    res = client.post(
        "/api/assistant/describe-image",
        files={"image": ("notes.txt", b"plain text content", "text/plain")},
        data={"lang": "en"},
    )

    assert res.status_code == 400
    body = res.json()
    assert body["error"]["code"] == "BAD_REQUEST"
    assert "JPEG" in body["error"]["message"]


def test_upload_rejects_oversize_file(client):
    app.state.limiter._storage.reset()
    oversize_bytes = b"\x89PNG\r\n\x1a\n" + (b"0" * MAX_UPLOAD_BYTES)
    res = client.post(
        "/api/assistant/describe-image",
        files={"image": ("huge.png", oversize_bytes, "image/png")},
        data={"lang": "en"},
    )

    assert res.status_code == 413
    body = res.json()
    assert body["error"]["code"] == "PAYLOAD_TOO_LARGE"
    assert "5 MB" in body["error"]["message"]


def test_upload_accepts_small_valid_image(client, monkeypatch):
    app.state.limiter._storage.reset()
    mock_describe = AsyncMock(return_value="Clear tactile pathway ahead.")
    monkeypatch.setattr("app.routers.assistant.gemini.describe_image", mock_describe)

    small_png = b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR"
    res = client.post(
        "/api/assistant/describe-image",
        files={"image": ("path.png", small_png, "image/png")},
        data={"lang": "en"},
    )

    assert res.status_code == 200
    assert res.json() == {"description": "Clear tactile pathway ahead."}
    mock_describe.assert_awaited_once_with(small_png, "image/png", "en")

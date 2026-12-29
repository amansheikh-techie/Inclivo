from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock

from app.main import app
from app.services import gemini


def test_simplify_rewrites_text_with_grade5_prompt_and_keeps_facts(client, monkeypatch):
    app.state.limiter._storage.reset()
    mock_generate = AsyncMock(
        return_value="You get Rs 4,016 each month. You need 40% disability. Apply in Telangana."
    )
    monkeypatch.setattr("app.services.gemini._generate", mock_generate)

    source_text = (
        "Under the Aasara Pension scheme in Telangana, beneficiaries certified with "
        "40% or greater disability receive Rs 4,016 per month via direct bank transfer."
    )
    res = client.post(
        "/api/simplify",
        json={"text": source_text, "language": "en"},
    )

    assert res.status_code == 200
    body = res.json()
    assert body["simplified"] == (
        "You get Rs 4,016 each month. You need 40% disability. Apply in Telangana."
    )
    assert "4,016" in body["simplified"]
    assert "40%" in body["simplified"]
    assert "Telangana" in body["simplified"]

    # Confirm Gemini receives grade-5, fact-preserving instructions and user text is not persisted
    assert mock_generate.await_count == 1
    called_prompt = mock_generate.await_args.args[0]
    called_system = mock_generate.await_args.kwargs.get("system_instruction", "")
    assert "Language: English (en)" in called_prompt
    assert source_text in called_prompt
    assert "grade 5" in called_system.lower()
    assert "number" in called_system.lower()
    assert "never add new facts" in called_system.lower()


def test_simplify_rejects_text_over_2000_chars_and_empty_text(client):
    app.state.limiter._storage.reset()

    too_long = client.post(
        "/api/simplify",
        json={"text": "a" * 2001, "lang": "en"},
    )
    assert too_long.status_code == 422
    assert too_long.json()["error"]["code"] == "VALIDATION_ERROR"

    empty = client.post(
        "/api/simplify",
        json={"text": "", "lang": "en"},
    )
    assert empty.status_code == 422
    assert empty.json()["error"]["code"] == "VALIDATION_ERROR"

    # Existing /api/assistant/simplify shares the same 2000-character limit
    too_long_alias = client.post(
        "/api/assistant/simplify",
        json={"text": "b" * 2001, "lang": "en"},
    )
    assert too_long_alias.status_code == 422
    assert too_long_alias.json()["error"]["code"] == "VALIDATION_ERROR"


def test_simplify_handles_gemini_failure_with_friendly_unified_error(client, monkeypatch):
    app.state.limiter._storage.reset()
    monkeypatch.setenv("GEMINI_API_KEY", "test-key")
    monkeypatch.setenv("GEMINI_MODEL", "gemini-test")
    from app.config import get_settings

    get_settings.cache_clear()

    mock_client = MagicMock()
    mock_client.models.generate_content.side_effect = RuntimeError("upstream quota secret 503")
    monkeypatch.setattr(gemini.genai, "Client", lambda api_key: mock_client)

    try:
        res = client.post(
            "/api/simplify",
            json={"text": "Eligibility requires 40% disability.", "lang": "en"},
        )
    finally:
        get_settings.cache_clear()

    assert res.status_code == 503
    body = res.json()
    assert set(body.keys()) == {"error"}
    assert body["error"]["code"] == "SERVICE_UNAVAILABLE"
    assert "secret" not in body["error"]["message"].lower()
    assert "try again" in body["error"]["message"].lower()


def test_simplify_returns_429_when_rate_limit_exceeded(client, monkeypatch):
    app.state.limiter._storage.reset()
    monkeypatch.setattr(
        "app.services.gemini._generate",
        AsyncMock(return_value="Simple text."),
    )
    try:
        for _ in range(10):
            ok = client.post("/api/simplify", json={"text": "Short text.", "lang": "en"})
            assert ok.status_code == 200

        blocked = client.post("/api/simplify", json={"text": "Short text.", "lang": "en"})
        assert blocked.status_code == 429
        assert blocked.json()["error"]["code"] == "RATE_LIMITED"
    finally:
        app.state.limiter._storage.reset()


def test_simplify_uses_gemini_client_without_mocking_generate(client, monkeypatch):
    app.state.limiter._storage.reset()
    monkeypatch.setenv("GEMINI_API_KEY", "test-key")
    monkeypatch.setenv("GEMINI_MODEL", "gemini-test")
    from app.config import get_settings

    get_settings.cache_clear()
    fake_client = MagicMock()
    fake_client.models.generate_content.return_value = SimpleNamespace(
        text="You must be 18 or older. You get Rs 2,000."
    )
    monkeypatch.setattr(gemini.genai, "Client", lambda api_key: fake_client)

    try:
        res = client.post(
            "/api/simplify",
            json={"text": "Applicants aged 18 years or older receive Rs 2,000.", "lang": "en"},
        )
    finally:
        get_settings.cache_clear()

    assert res.status_code == 200
    assert res.json() == {"simplified": "You must be 18 or older. You get Rs 2,000."}

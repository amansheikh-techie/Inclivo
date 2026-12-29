from types import SimpleNamespace
from unittest.mock import MagicMock

from app.main import app


class _FakePassportQuery:
    def __init__(self, state: dict[str, dict], table_name: str):
        self.state = state
        self.table_name = table_name
        self._op = "select"
        self._filters: dict[str, object] = {}
        self._payload = None

    def select(self, *_args, **_kwargs):
        self._op = "select"
        return self

    def eq(self, column: str, value: object):
        self._filters[column] = value
        return self

    def upsert(self, payload: dict, on_conflict: str | None = None):
        assert on_conflict == "user_id"
        self._op = "upsert"
        self._payload = payload
        return self

    def delete(self):
        self._op = "delete"
        return self

    def execute(self):
        assert self.table_name == "passport_preferences"
        rows = self.state["passport_preferences"]

        if self._op == "select":
            user_id = self._filters.get("user_id")
            if user_id in rows:
                return SimpleNamespace(data=[dict(rows[user_id])])
            return SimpleNamespace(data=[])

        if self._op == "upsert":
            uid = self._payload["user_id"]
            rows[uid] = dict(self._payload)
            return SimpleNamespace(data=[dict(rows[uid])])

        if self._op == "delete":
            uid = self._filters.get("user_id")
            removed = rows.pop(uid, None)
            return SimpleNamespace(data=[removed] if removed else [])

        raise AssertionError(f"Unexpected op {self._op}")


class _FakePassportSupabase:
    def __init__(self, users_by_token: dict[str, str]):
        self.state: dict[str, dict] = {"passport_preferences": {}}
        self._users_by_token = users_by_token
        self.auth = MagicMock()
        self.auth.get_user.side_effect = self._get_user

    def _get_user(self, token: str):
        uid = self._users_by_token.get(token)
        if not uid:
            raise ValueError("Invalid token")
        return SimpleNamespace(user=SimpleNamespace(id=uid))

    def table(self, name: str):
        return _FakePassportQuery(self.state, name)


def test_passport_endpoints_require_authentication(client):
    app.state.limiter._storage.reset()
    for method in ("get", "put", "delete"):
        kwargs = {"json": {}} if method == "put" else {}
        res = getattr(client, method)("/api/passport", **kwargs)
        assert res.status_code == 401
        assert res.json()["error"]["code"] == "UNAUTHORIZED"


def test_passport_get_put_delete_and_validation(client, monkeypatch):
    app.state.limiter._storage.reset()
    fake_db = _FakePassportSupabase({"token-a": "user-a"})
    monkeypatch.setattr("app.core.auth.get_supabase", lambda: fake_db)
    monkeypatch.setattr("app.services.passport.get_supabase", lambda: fake_db)

    # Defaults returned before first save
    initial = client.get("/api/passport", headers={"Authorization": "Bearer token-a"})
    assert initial.status_code == 200
    assert initial.json() == {
        "user_id": "user-a",
        "text_size": "normal",
        "high_contrast": False,
        "dyslexia_font": False,
        "language": "en",
        "needs": [],
        "captions_default": False,
        "emergency_contact_name": None,
        "emergency_contact_phone": None,
        "updated_at": None,
    }

    # Save valid preferences (including duplicate needs collapsed & whitespace trimmed)
    saved = client.put(
        "/api/passport",
        headers={"Authorization": "Bearer token-a"},
        json={
            "text_size": "large",
            "high_contrast": True,
            "dyslexia_font": True,
            "language": "hi",
            "needs": ["vision", "hearing", "vision"],
            "captions_default": True,
            "emergency_contact_name": "  Asha  ",
            "emergency_contact_phone": "  +919876543210  ",
        },
    )
    assert saved.status_code == 200
    body = saved.json()
    assert body["user_id"] == "user-a"
    assert body["text_size"] == "large"
    assert body["high_contrast"] is True
    assert body["dyslexia_font"] is True
    assert body["language"] == "hi"
    assert body["needs"] == ["vision", "hearing"]
    assert body["captions_default"] is True
    assert body["emergency_contact_name"] == "Asha"
    assert body["emergency_contact_phone"] == "+919876543210"
    assert body["updated_at"] is not None

    # Read back persisted row
    loaded = client.get("/api/passport", headers={"Authorization": "Bearer token-a"})
    assert loaded.status_code == 200
    assert loaded.json()["language"] == "hi"
    assert loaded.json()["needs"] == ["vision", "hearing"]

    # Medical/unknown fields and invalid need types are rejected
    bad_medical = client.put(
        "/api/passport",
        headers={"Authorization": "Bearer token-a"},
        json={"diagnosis": "should not be accepted"},
    )
    assert bad_medical.status_code == 422
    assert bad_medical.json()["error"]["code"] == "VALIDATION_ERROR"

    bad_need = client.put(
        "/api/passport",
        headers={"Authorization": "Bearer token-a"},
        json={"needs": ["medical_history"]},
    )
    assert bad_need.status_code == 422
    assert bad_need.json()["error"]["code"] == "VALIDATION_ERROR"

    # Delete removes row and subsequent GET returns defaults
    deleted = client.delete("/api/passport", headers={"Authorization": "Bearer token-a"})
    assert deleted.status_code == 200
    assert deleted.json() == {"deleted": True, "user_id": "user-a"}

    after_delete = client.get("/api/passport", headers={"Authorization": "Bearer token-a"})
    assert after_delete.status_code == 200
    assert after_delete.json()["updated_at"] is None
    assert after_delete.json()["needs"] == []


def test_passport_blocks_access_to_another_users_row(client, monkeypatch):
    app.state.limiter._storage.reset()
    fake_db = _FakePassportSupabase({"token-a": "user-a", "token-b": "user-b"})
    monkeypatch.setattr("app.core.auth.get_supabase", lambda: fake_db)
    monkeypatch.setattr("app.services.passport.get_supabase", lambda: fake_db)

    res_a = client.put(
        "/api/passport",
        headers={"Authorization": "Bearer token-a"},
        json={
            "language": "te",
            "needs": ["mobility"],
            "emergency_contact_name": "Secret Contact A",
        },
    )
    assert res_a.status_code == 200

    # User B passing ?user_id=user-a cannot read User A's row
    res_b_get = client.get(
        "/api/passport?user_id=user-a",
        headers={"Authorization": "Bearer token-b"},
    )
    assert res_b_get.status_code == 200
    assert res_b_get.json()["user_id"] == "user-b"
    assert res_b_get.json()["emergency_contact_name"] is None
    assert res_b_get.json()["needs"] == []

    # User B trying to overwrite User A by forging user_id in JSON body is rejected
    res_b_forged = client.put(
        "/api/passport",
        headers={"Authorization": "Bearer token-b"},
        json={"user_id": "user-a", "language": "ta"},
    )
    assert res_b_forged.status_code == 422
    assert res_b_forged.json()["error"]["code"] == "VALIDATION_ERROR"

    # User B deleting ?user_id=user-a only deletes User B, leaving User A untouched
    res_b_del = client.delete(
        "/api/passport?user_id=user-a",
        headers={"Authorization": "Bearer token-b"},
    )
    assert res_b_del.status_code == 200
    assert res_b_del.json()["user_id"] == "user-b"

    still_there = client.get("/api/passport", headers={"Authorization": "Bearer token-a"})
    assert still_there.status_code == 200
    assert still_there.json()["language"] == "te"
    assert still_there.json()["emergency_contact_name"] == "Secret Contact A"


def test_passport_and_gemini_support_extended_languages(client, monkeypatch):
    from app.services import gemini

    app.state.limiter._storage.reset()
    fake_db = _FakePassportSupabase({"token-a": "user-a"})
    monkeypatch.setattr("app.core.auth.get_supabase", lambda: fake_db)
    monkeypatch.setattr("app.services.passport.get_supabase", lambda: fake_db)

    for code, expected_name in [
        ("en", "English"),
        ("hi", "Hindi"),
        ("te", "Telugu"),
        ("ta", "Tamil"),
        ("kn", "Kannada"),
        ("mr", "Marathi"),
        ("bn", "Bengali"),
    ]:
        res = client.put(
            "/api/passport",
            headers={"Authorization": "Bearer token-a"},
            json={"language": code},
        )
        assert res.status_code == 200
        assert res.json()["language"] == code
        assert gemini.resolve_language_name(code) == expected_name
        assert gemini.resolve_language_name(f"{code}-IN") == expected_name

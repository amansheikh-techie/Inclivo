from types import SimpleNamespace
from unittest.mock import MagicMock

from app.main import app


class _FakeCardQuery:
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
        assert self.table_name == "emergency_cards"
        rows = self.state["emergency_cards"]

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


class _FakeCardSupabase:
    def __init__(self, users_by_token: dict[str, str]):
        self.state: dict[str, dict] = {"emergency_cards": {}}
        self._users_by_token = users_by_token
        self.auth = MagicMock()
        self.auth.get_user.side_effect = self._get_user

    def _get_user(self, token: str):
        uid = self._users_by_token.get(token)
        if not uid:
            raise ValueError("Invalid token")
        return SimpleNamespace(user=SimpleNamespace(id=uid))

    def table(self, name: str):
        return _FakeCardQuery(self.state, name)


def test_emergency_card_requires_authentication(client):
    app.state.limiter._storage.reset()
    for method in ("get", "put", "delete"):
        kwargs = {"json": {}} if method == "put" else {}
        res = getattr(client, method)("/api/emergency-card", **kwargs)
        assert res.status_code == 401
        assert res.json()["error"]["code"] == "UNAUTHORIZED"


def test_emergency_card_save_read_delete_and_rejects_medical_fields(client, monkeypatch):
    app.state.limiter._storage.reset()
    fake_db = _FakeCardSupabase({"token-a": "user-a"})
    monkeypatch.setattr("app.core.auth.get_supabase", lambda: fake_db)
    monkeypatch.setattr("app.services.emergency_card.get_supabase", lambda: fake_db)

    initial = client.get("/api/emergency-card", headers={"Authorization": "Bearer token-a"})
    assert initial.status_code == 200
    assert initial.json() == {
        "user_id": "user-a",
        "display_name": "",
        "emergency_contact_name": None,
        "emergency_contact_phone": None,
        "notes": None,
        "updated_at": None,
    }

    saved = client.put(
        "/api/emergency-card",
        headers={"Authorization": "Bearer token-a"},
        json={
            "display_name": "  Kiran  ",
            "emergency_contact_name": "  Asha  ",
            "emergency_contact_phone": "  +919876543210  ",
            "notes": "  Prefers large print and calm voice.  ",
        },
    )
    assert saved.status_code == 200
    body = saved.json()
    assert body["user_id"] == "user-a"
    assert body["display_name"] == "Kiran"
    assert body["emergency_contact_name"] == "Asha"
    assert body["emergency_contact_phone"] == "+919876543210"
    assert body["notes"] == "Prefers large print and calm voice."
    assert body["updated_at"] is not None

    loaded = client.get("/api/emergency-card", headers={"Authorization": "Bearer token-a"})
    assert loaded.status_code == 200
    assert loaded.json()["display_name"] == "Kiran"

    # Medical diagnosis / blood group fields must be rejected
    for forbidden in ({"diagnosis": "none"}, {"blood_group": "O+"}, {"medications": "none"}):
        bad = client.put(
            "/api/emergency-card",
            headers={"Authorization": "Bearer token-a"},
            json=forbidden,
        )
        assert bad.status_code == 422
        assert bad.json()["error"]["code"] == "VALIDATION_ERROR"

    deleted = client.delete("/api/emergency-card", headers={"Authorization": "Bearer token-a"})
    assert deleted.status_code == 200
    assert deleted.json() == {"deleted": True, "user_id": "user-a"}

    after = client.get("/api/emergency-card", headers={"Authorization": "Bearer token-a"})
    assert after.status_code == 200
    assert after.json()["updated_at"] is None
    assert after.json()["display_name"] == ""


def test_emergency_card_isolates_users(client, monkeypatch):
    app.state.limiter._storage.reset()
    fake_db = _FakeCardSupabase({"token-a": "user-a", "token-b": "user-b"})
    monkeypatch.setattr("app.core.auth.get_supabase", lambda: fake_db)
    monkeypatch.setattr("app.services.emergency_card.get_supabase", lambda: fake_db)

    res_a = client.put(
        "/api/emergency-card",
        headers={"Authorization": "Bearer token-a"},
        json={
            "display_name": "User A",
            "emergency_contact_name": "Family A",
            "emergency_contact_phone": "+919000000001",
            "notes": "Private note",
        },
    )
    assert res_a.status_code == 200

    res_b_get = client.get(
        "/api/emergency-card?user_id=user-a",
        headers={"Authorization": "Bearer token-b"},
    )
    assert res_b_get.status_code == 200
    assert res_b_get.json()["user_id"] == "user-b"
    assert res_b_get.json()["display_name"] == ""
    assert res_b_get.json()["notes"] is None

    res_b_forged = client.put(
        "/api/emergency-card",
        headers={"Authorization": "Bearer token-b"},
        json={"user_id": "user-a", "display_name": "Hacked"},
    )
    assert res_b_forged.status_code == 422
    assert res_b_forged.json()["error"]["code"] == "VALIDATION_ERROR"

    res_b_del = client.delete(
        "/api/emergency-card?user_id=user-a",
        headers={"Authorization": "Bearer token-b"},
    )
    assert res_b_del.status_code == 200
    assert res_b_del.json()["user_id"] == "user-b"

    still_there = client.get("/api/emergency-card", headers={"Authorization": "Bearer token-a"})
    assert still_there.status_code == 200
    assert still_there.json()["display_name"] == "User A"
    assert still_there.json()["notes"] == "Private note"

from types import SimpleNamespace
from unittest.mock import MagicMock

from app.main import app


class _FakeQuery:
    def __init__(self, state: dict, table_name: str):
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

    def insert(self, payload: dict):
        self._op = "insert"
        self._payload = payload
        return self

    def update(self, payload: dict):
        self._op = "update"
        self._payload = payload
        return self

    def execute(self):
        if self.table_name == "places":
            rows = self.state["places"]
            if self._op == "select":
                matched = [
                    dict(r)
                    for r in rows
                    if all(r.get(k) == v for k, v in self._filters.items())
                ]
                return SimpleNamespace(data=matched)
            if self._op == "update":
                updated = []
                for row in rows:
                    if all(row.get(k) == v for k, v in self._filters.items()):
                        row.update(self._payload)
                        updated.append(dict(row))
                return SimpleNamespace(data=updated)

        if self.table_name == "place_verifications":
            if self._op == "insert":
                place_id = self._payload["place_id"]
                user_id = self._payload["user_id"]
                key = (place_id, user_id)
                if key in self.state["place_verifications"]:
                    err = Exception(
                        'duplicate key value violates unique constraint "place_verifications_unique_user_place" (23505)'
                    )
                    err.code = "23505"
                    raise err
                self.state["place_verifications"].add(key)
                return SimpleNamespace(data=[dict(self._payload)])

        if self.table_name == "place_data_reports" and self._op == "insert":
            saved = {"id": f"wdr-{len(self.state['place_data_reports']) + 1}", **self._payload}
            self.state["place_data_reports"].append(saved)
            return SimpleNamespace(data=[dict(saved)])

        raise AssertionError(f"Unexpected query {self._op} on {self.table_name}")


class _FakeSupabase:
    def __init__(self, places: list[dict], users_by_token: dict[str, str]):
        self.state = {
            "places": places,
            "place_verifications": set(),
            "place_data_reports": [],
        }
        self._users_by_token = users_by_token
        self.auth = MagicMock()
        self.auth.get_user.side_effect = self._get_user

    def _get_user(self, token: str):
        user_id = self._users_by_token.get(token)
        if not user_id:
            raise ValueError("Invalid token")
        return SimpleNamespace(user=SimpleNamespace(id=user_id))

    def table(self, name: str):
        return _FakeQuery(self.state, name)


def _sample_place(place_id: str = "place-1", verified_count: int = 2) -> dict:
    return {
        "id": place_id,
        "name": "Salar Jung Museum",
        "category": "Museum",
        "lat": 17.3713,
        "lng": 78.4804,
        "address": "Darulshifa, Hyderabad",
        "has_ramp": True,
        "has_elevator": True,
        "accessible_parking": True,
        "wheelchair_friendly": True,
        "quiet": True,
        "rating": 4.8,
        "verified_count": verified_count,
        "last_verified_at": None,
        "source": "in-person survey",
    }


def test_verify_place_requires_authentication(client):
    app.state.limiter._storage.reset()
    res = client.post("/api/places/place-1/verify")

    assert res.status_code == 401
    body = res.json()
    assert set(body.keys()) == {"error"}
    assert body["error"]["code"] == "UNAUTHORIZED"


def test_verify_place_increments_count_and_blocks_duplicate(client, monkeypatch):
    app.state.limiter._storage.reset()
    fake_db = _FakeSupabase(
        places=[_sample_place("place-1", verified_count=2)],
        users_by_token={"token-user-a": "user-a"},
    )
    monkeypatch.setattr("app.core.auth.get_supabase", lambda: fake_db)
    monkeypatch.setattr("app.services.places.get_supabase", lambda: fake_db)

    first = client.post(
        "/api/places/place-1/verify",
        headers={"Authorization": "Bearer token-user-a"},
    )
    assert first.status_code == 200
    payload = first.json()
    assert payload["place_id"] == "place-1"
    assert payload["verified_count"] == 3
    assert payload["last_verified_at"]

    # Confirm persisted state shows up in GET /api/places
    listed = client.get("/api/places")
    assert listed.status_code == 200
    assert listed.json()[0]["verified_count"] == 3
    assert listed.json()[0]["last_verified_at"] == payload["last_verified_at"]
    assert listed.json()[0]["source"] == "in-person survey"

    # Second verify by the same user returns 409 CONFLICT in unified error shape
    duplicate = client.post(
        "/api/places/place-1/verify",
        headers={"Authorization": "Bearer token-user-a"},
    )
    assert duplicate.status_code == 409
    err = duplicate.json()
    assert err["error"]["code"] == "CONFLICT"
    assert "already" in err["error"]["message"].lower()
    assert fake_db.state["places"][0]["verified_count"] == 3


def test_verify_place_returns_not_found_for_missing_place(client, monkeypatch):
    app.state.limiter._storage.reset()
    fake_db = _FakeSupabase(
        places=[],
        users_by_token={"token-user-a": "user-a"},
    )
    monkeypatch.setattr("app.core.auth.get_supabase", lambda: fake_db)
    monkeypatch.setattr("app.services.places.get_supabase", lambda: fake_db)

    res = client.post(
        "/api/places/does-not-exist/verify",
        headers={"Authorization": "Bearer token-user-a"},
    )
    assert res.status_code == 404
    assert res.json()["error"]["code"] == "NOT_FOUND"


def test_verify_place_rate_limit_blocks_excess_requests(client, monkeypatch):
    app.state.limiter._storage.reset()
    fake_db = _FakeSupabase(
        places=[_sample_place("place-1", verified_count=0)],
        users_by_token={"token-user-a": "user-a"},
    )
    monkeypatch.setattr("app.core.auth.get_supabase", lambda: fake_db)
    monkeypatch.setattr("app.services.places.get_supabase", lambda: fake_db)

    try:
        for idx in range(10):
            res = client.post(
                "/api/places/place-1/verify",
                headers={"Authorization": "Bearer token-user-a"},
            )
            assert res.status_code == (200 if idx == 0 else 409)

        blocked = client.post(
            "/api/places/place-1/verify",
            headers={"Authorization": "Bearer token-user-a"},
        )
        assert blocked.status_code == 429
        err = blocked.json()
        assert err["error"]["code"] == "RATE_LIMITED"
    finally:
        app.state.limiter._storage.reset()


def test_report_wrong_data_saves_report_and_is_not_readable(client, monkeypatch):
    app.state.limiter._storage.reset()
    fake_db = _FakeSupabase(
        places=[_sample_place("place-1", verified_count=1)],
        users_by_token={"token-user-a": "user-a"},
    )
    monkeypatch.setattr("app.core.auth.get_supabase", lambda: fake_db)
    monkeypatch.setattr("app.services.places.get_supabase", lambda: fake_db)

    res = client.post(
        "/api/places/place-1/report-wrong-data",
        headers={"Authorization": "Bearer token-user-a"},
        json={"reason": "missing_ramp", "note": "  Ramp entrance is closed  "},
    )
    assert res.status_code == 200
    body = res.json()
    assert body["place_id"] == "place-1"
    assert body["reason"] == "missing_ramp"
    assert body["note"] == "Ramp entrance is closed"
    assert len(fake_db.state["place_data_reports"]) == 1
    assert fake_db.state["place_data_reports"][0]["user_id"] == "user-a"

    # Invalid reason rejected via validation handler
    bad = client.post(
        "/api/places/place-1/report-wrong-data",
        json={"reason": "made_up_reason"},
    )
    assert bad.status_code == 422
    assert bad.json()["error"]["code"] == "VALIDATION_ERROR"

    # Public users cannot GET submitted wrong-data reports through the API
    get_res = client.get("/api/places/place-1/report-wrong-data")
    assert get_res.status_code in (404, 405)


def test_verify_place_rejects_invalid_token_and_cannot_edit_other_users(client, monkeypatch):
    app.state.limiter._storage.reset()
    fake_db = _FakeSupabase(
        places=[_sample_place("place-1", verified_count=0)],
        users_by_token={"token-a": "user-a", "token-b": "user-b"},
    )
    monkeypatch.setattr("app.core.auth.get_supabase", lambda: fake_db)
    monkeypatch.setattr("app.services.places.get_supabase", lambda: fake_db)

    # Logged-out / invalid Bearer token is rejected
    bad_auth = client.post(
        "/api/places/place-1/verify",
        headers={"Authorization": "Bearer tampered-token"},
    )
    assert bad_auth.status_code == 401
    assert bad_auth.json()["error"]["code"] == "UNAUTHORIZED"

    # User A verifies: count increments from 0 to exactly 1
    res_a = client.post(
        "/api/places/place-1/verify",
        headers={"Authorization": "Bearer token-a"},
    )
    assert res_a.status_code == 200
    assert res_a.json()["verified_count"] == 1

    # User B sends forged body trying to overwrite User A: server ignores body and records User B separately (+1 -> 2)
    res_b = client.post(
        "/api/places/place-1/verify",
        headers={"Authorization": "Bearer token-b"},
        json={"user_id": "user-a", "verified_count": 999},
    )
    assert res_b.status_code == 200
    assert res_b.json()["verified_count"] == 2
    assert fake_db.state["place_verifications"] == {
        ("place-1", "user-a"),
        ("place-1", "user-b"),
    }

    # No PUT/PATCH/DELETE endpoint exists to alter or remove another user's verification
    for method in ("put", "patch", "delete"):
        res_edit = getattr(client, method)(
            "/api/places/place-1/verify",
            headers={"Authorization": "Bearer token-b"},
        )
        assert res_edit.status_code == 405
    assert fake_db.state["places"][0]["verified_count"] == 2

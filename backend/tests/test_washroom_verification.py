from types import SimpleNamespace
from unittest.mock import MagicMock

from app.main import app


class _FakeWashroomQuery:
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
        if self.table_name == "washrooms":
            rows = self.state["washrooms"]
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

        if self.table_name == "washroom_verifications" and self._op == "insert":
            key = (self._payload["washroom_id"], self._payload["user_id"])
            if key in self.state["washroom_verifications"]:
                err = Exception("duplicate key value violates unique constraint (23505)")
                err.code = "23505"
                raise err
            self.state["washroom_verifications"].add(key)
            return SimpleNamespace(data=[dict(self._payload)])

        if self.table_name == "washroom_data_reports" and self._op == "insert":
            saved = {"id": f"wdr-{len(self.state['washroom_data_reports']) + 1}", **self._payload}
            self.state["washroom_data_reports"].append(saved)
            return SimpleNamespace(data=[dict(saved)])

        raise AssertionError(f"Unexpected query {self._op} on {self.table_name}")


class _FakeWashroomSupabase:
    def __init__(self, washrooms: list[dict], users_by_token: dict[str, str]):
        self.state = {
            "washrooms": washrooms,
            "washroom_verifications": set(),
            "washroom_data_reports": [],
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
        return _FakeWashroomQuery(self.state, name)


def _sample_washroom(washroom_id: str = "w-1", verified_count: int = 0) -> dict:
    return {
        "id": washroom_id,
        "name": "HITEC City Metro Station Restroom",
        "lat": 17.4474,
        "lng": 78.3762,
        "address": "Concourse Level, HITEC City Metro",
        "cleanliness_rating": 4.8,
        "verified": False,
        "last_verified": None,
        "verified_count": verified_count,
        "last_verified_at": None,
        "source": None,
    }


def test_verify_washroom_requires_authentication(client):
    app.state.limiter._storage.reset()
    res = client.post("/api/washrooms/w-1/verify")

    assert res.status_code == 401
    assert res.json()["error"]["code"] == "UNAUTHORIZED"


def test_verify_washroom_increments_count_sets_verified_and_blocks_duplicate(client, monkeypatch):
    app.state.limiter._storage.reset()
    fake_db = _FakeWashroomSupabase(
        washrooms=[_sample_washroom("w-1", verified_count=0)],
        users_by_token={"token-a": "user-a", "token-b": "user-b"},
    )
    monkeypatch.setattr("app.core.auth.get_supabase", lambda: fake_db)
    monkeypatch.setattr("app.services.washrooms.get_supabase", lambda: fake_db)

    first = client.post(
        "/api/washrooms/w-1/verify",
        headers={"Authorization": "Bearer token-a"},
    )
    assert first.status_code == 200
    body = first.json()
    assert body["washroom_id"] == "w-1"
    assert body["verified_count"] == 1
    assert body["verified"] is True
    assert body["last_verified_at"]

    listed = client.get("/api/washrooms")
    assert listed.status_code == 200
    assert listed.json()[0]["verified_count"] == 1
    assert listed.json()[0]["verified"] is True

    dup = client.post(
        "/api/washrooms/w-1/verify",
        headers={"Authorization": "Bearer token-a"},
    )
    assert dup.status_code == 409
    assert dup.json()["error"]["code"] == "CONFLICT"

    second = client.post(
        "/api/washrooms/w-1/verify",
        headers={"Authorization": "Bearer token-b"},
    )
    assert second.status_code == 200
    assert second.json()["verified_count"] == 2


def test_verify_washroom_rate_limited_and_reports_wrong_data(client, monkeypatch):
    app.state.limiter._storage.reset()
    fake_db = _FakeWashroomSupabase(
        washrooms=[_sample_washroom("w-1", verified_count=1)],
        users_by_token={"token-a": "user-a"},
    )
    monkeypatch.setattr("app.core.auth.get_supabase", lambda: fake_db)
    monkeypatch.setattr("app.services.washrooms.get_supabase", lambda: fake_db)

    report = client.post(
        "/api/washrooms/w-1/report-wrong-data",
        headers={"Authorization": "Bearer token-a"},
        json={"reason": "closed_or_moved", "note": "Door locked for repairs"},
    )
    assert report.status_code == 200
    assert report.json()["washroom_id"] == "w-1"
    assert len(fake_db.state["washroom_data_reports"]) == 1

    try:
        for idx in range(10):
            res = client.post(
                "/api/washrooms/w-1/verify",
                headers={"Authorization": "Bearer token-a"},
            )
            assert res.status_code == (200 if idx == 0 else 409)

        blocked = client.post(
            "/api/washrooms/w-1/verify",
            headers={"Authorization": "Bearer token-a"},
        )
        assert blocked.status_code == 429
        assert blocked.json()["error"]["code"] == "RATE_LIMITED"
    finally:
        app.state.limiter._storage.reset()


def test_verify_washroom_blocks_invalid_token_and_prevents_editing_other_users(client, monkeypatch):
    app.state.limiter._storage.reset()
    fake_db = _FakeWashroomSupabase(
        washrooms=[_sample_washroom("w-1", verified_count=0)],
        users_by_token={"token-a": "user-a", "token-b": "user-b"},
    )
    monkeypatch.setattr("app.core.auth.get_supabase", lambda: fake_db)
    monkeypatch.setattr("app.services.washrooms.get_supabase", lambda: fake_db)

    bad_auth = client.post(
        "/api/washrooms/w-1/verify",
        headers={"Authorization": "Bearer invalid-token"},
    )
    assert bad_auth.status_code == 401
    assert bad_auth.json()["error"]["code"] == "UNAUTHORIZED"

    first = client.post(
        "/api/washrooms/w-1/verify",
        headers={"Authorization": "Bearer token-a"},
    )
    assert first.status_code == 200
    assert first.json()["verified_count"] == 1

    tamper = client.post(
        "/api/washrooms/w-1/verify",
        headers={"Authorization": "Bearer token-b"},
        json={"user_id": "user-a", "verified_count": 50},
    )
    assert tamper.status_code == 200
    assert tamper.json()["verified_count"] == 2
    assert fake_db.state["washroom_verifications"] == {
        ("w-1", "user-a"),
        ("w-1", "user-b"),
    }

    for method in ("put", "patch", "delete"):
        res_edit = getattr(client, method)(
            "/api/washrooms/w-1/verify",
            headers={"Authorization": "Bearer token-b"},
        )
        assert res_edit.status_code == 405
    assert fake_db.state["washrooms"][0]["verified_count"] == 2

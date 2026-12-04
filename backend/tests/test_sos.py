from unittest.mock import MagicMock

from app.core import auth


def test_trigger_sos_does_not_store_location(client, monkeypatch):
    mock_query = MagicMock()
    mock_query.select.return_value = mock_query
    mock_query.eq.return_value = mock_query
    mock_query.execute.return_value = MagicMock(
        data=[{"id": "c1", "user_id": "user-1", "name": "Asha", "phone": "+919999999999"}]
    )

    mock_client = MagicMock()
    mock_client.table.return_value = mock_query
    mock_client.auth.get_user.return_value = MagicMock(user=MagicMock(id="user-1"))

    monkeypatch.setattr(auth, "get_supabase", lambda: mock_client)
    monkeypatch.setattr("app.services.sos.get_supabase", lambda: mock_client)

    response = client.post(
        "/api/sos",
        json={"lat": 17.385, "lng": 78.4867},
        headers={"Authorization": "Bearer valid-token"},
    )

    assert response.status_code == 200
    body = response.json()
    assert len(body["contacts"]) == 1
    assert body["contacts"][0]["phone"] == "+919999999999"

    # Verify only emergency_contacts was read and sos_events was never written
    called_tables = [call.args[0] for call in mock_client.table.call_args_list]
    assert "sos_events" not in called_tables
    assert mock_query.insert.call_count == 0

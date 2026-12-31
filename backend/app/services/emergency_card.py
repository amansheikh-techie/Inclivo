from datetime import datetime, timezone
from app.core.supabase import get_supabase
from app.schemas.emergency_card import EmergencyCardPayload

TABLE_NAME = "emergency_cards"


def get_card(user_id: str) -> dict:
    """Return the signed-in user's emergency info card or empty defaults."""
    res = get_supabase().table(TABLE_NAME).select("*").eq("user_id", user_id).execute()
    rows = res.data or []
    if rows:
        return rows[0]
    return {"user_id": user_id, **EmergencyCardPayload().model_dump(), "updated_at": None}


def upsert_card(user_id: str, payload: EmergencyCardPayload) -> dict:
    """Create or update the emergency info card for the authenticated user only."""
    row = {
        "user_id": user_id,
        **payload.model_dump(),
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }
    res = get_supabase().table(TABLE_NAME).upsert(row, on_conflict="user_id").execute()
    return res.data[0]


def delete_card(user_id: str) -> dict:
    """Delete only the authenticated user's emergency info card row."""
    get_supabase().table(TABLE_NAME).delete().eq("user_id", user_id).execute()
    return {"deleted": True, "user_id": user_id}

from datetime import datetime, timezone
from app.core.supabase import get_supabase
from app.schemas.passport import PassportPayload

TABLE_NAME = "passport_preferences"


def get_passport(user_id: str) -> dict:
    """Return the signed-in user's preferences row or default preferences."""
    res = get_supabase().table(TABLE_NAME).select("*").eq("user_id", user_id).execute()
    rows = res.data or []
    if rows:
        return rows[0]
    return {"user_id": user_id, **PassportPayload().model_dump(), "updated_at": None}


def upsert_passport(user_id: str, payload: PassportPayload) -> dict:
    """Create or update accessibility preferences for the authenticated user only."""
    row = {
        "user_id": user_id,
        **payload.model_dump(),
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }
    res = get_supabase().table(TABLE_NAME).upsert(row, on_conflict="user_id").execute()
    return res.data[0]


def delete_passport(user_id: str) -> dict:
    """Delete only the authenticated user's saved accessibility preferences row."""
    get_supabase().table(TABLE_NAME).delete().eq("user_id", user_id).execute()
    return {"deleted": True, "user_id": user_id}


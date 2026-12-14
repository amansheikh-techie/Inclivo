from datetime import datetime, timezone
from app.core.supabase import get_supabase
from app.services.scoring import filter_by_radius
from app.services.verification import submit_wrong_data_report, verify_entity


def list_washrooms(
    lat: float | None = None,
    lng: float | None = None,
    radius_km: float | None = None,
    verified: bool | None = None,
) -> list[dict]:
    query = get_supabase().table("washrooms").select("*")
    if verified is not None:
        query = query.eq("verified", verified)
    rows = query.execute().data or []
    return filter_by_radius(rows, lat, lng, radius_km)


def verify_washroom(washroom_id: str, user_id: str) -> dict:
    """Confirm accessibility for a washroom once per authenticated user."""
    today_iso = datetime.now(timezone.utc).date().isoformat()
    result = verify_entity(
        supabase=get_supabase(),
        entity_table="washrooms",
        verification_table="washroom_verifications",
        fk_column="washroom_id",
        entity_id=washroom_id,
        user_id=user_id,
        not_found_detail="Washroom not found",
        duplicate_detail="You have already verified this washroom",
        extra_update_fields={
            "verified": True,
            "last_verified": today_iso,
        },
    )
    return {"washroom_id": washroom_id, "verified": True, **result}


def report_wrong_data(
    washroom_id: str,
    reason: str,
    note: str | None = None,
    user_id: str | None = None,
) -> dict:
    """Record a wrong accessibility data report on a washroom for admin review."""
    return submit_wrong_data_report(
        supabase=get_supabase(),
        entity_table="washrooms",
        report_table="washroom_data_reports",
        fk_column="washroom_id",
        entity_id=washroom_id,
        user_id=user_id,
        reason=reason,
        note=note,
        not_found_detail="Washroom not found",
    )


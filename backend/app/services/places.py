from fastapi import HTTPException, status
from app.core.supabase import get_supabase
from app.services.scoring import compute_accessibility_score, filter_by_radius
from app.services.verification import submit_wrong_data_report, verify_entity


def _enrich_place(row: dict) -> dict:
    score, breakdown = compute_accessibility_score(row)
    return {**row, "accessibility_score": score, "score_breakdown": breakdown}


def list_places(
    ramp: bool | None = None,
    elevator: bool | None = None,
    parking: bool | None = None,
    wheelchair: bool | None = None,
    quiet: bool | None = None,
    lat: float | None = None,
    lng: float | None = None,
    radius_km: float | None = None,
) -> list[dict]:
    query = get_supabase().table("places").select("*")
    filters = (
        ("has_ramp", ramp),
        ("has_elevator", elevator),
        ("accessible_parking", parking),
        ("wheelchair_friendly", wheelchair),
        ("quiet", quiet),
    )
    for column, value in filters:
        if value is not None:
            query = query.eq(column, value)

    rows = query.execute().data or []
    rows = filter_by_radius(rows, lat, lng, radius_km)
    return [_enrich_place(row) for row in rows]


def get_place(place_id: str) -> dict:
    res = get_supabase().table("places").select("*").eq("id", place_id).execute()
    rows = res.data or []
    if not rows:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Place not found",
        )
    return _enrich_place(rows[0])


def verify_place(place_id: str, user_id: str) -> dict:
    """Confirm accessibility for a place once per authenticated user."""
    result = verify_entity(
        supabase=get_supabase(),
        entity_table="places",
        verification_table="place_verifications",
        fk_column="place_id",
        entity_id=place_id,
        user_id=user_id,
        not_found_detail="Place not found",
        duplicate_detail="You have already verified this place",
    )
    return {"place_id": place_id, **result}


def report_wrong_data(
    place_id: str,
    reason: str,
    note: str | None = None,
    user_id: str | None = None,
) -> dict:
    """Record a wrong accessibility data report for admin review."""
    return submit_wrong_data_report(
        supabase=get_supabase(),
        entity_table="places",
        report_table="place_data_reports",
        fk_column="place_id",
        entity_id=place_id,
        user_id=user_id,
        reason=reason,
        note=note,
        not_found_detail="Place not found",
    )


from datetime import datetime, timezone
from typing import Any
from fastapi import HTTPException, status


def is_unique_violation(exc: Exception) -> bool:
    """Return True when a PostgREST or Postgres exception indicates a unique-constraint collision."""
    msg = str(exc).lower()
    return (
        getattr(exc, "code", None) == "23505"
        or "23505" in msg
        or "duplicate" in msg
        or "already exists" in msg
    )


def verify_entity(
    *,
    supabase: Any,
    entity_table: str,
    verification_table: str,
    fk_column: str,
    entity_id: str,
    user_id: str,
    not_found_detail: str,
    duplicate_detail: str,
    extra_update_fields: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Record one user verification for a target entity and increment its aggregate counter."""
    existing = (
        supabase.table(entity_table)
        .select("id, verified_count")
        .eq("id", entity_id)
        .execute()
        .data
        or []
    )
    if not existing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=not_found_detail,
        )

    try:
        supabase.table(verification_table).insert(
            {fk_column: entity_id, "user_id": user_id}
        ).execute()
    except Exception as exc:
        if is_unique_violation(exc):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=duplicate_detail,
            ) from exc
        raise

    current_count = int(existing[0].get("verified_count") or 0)
    new_count = current_count + 1
    now_iso = datetime.now(timezone.utc).isoformat()
    update_payload: dict[str, Any] = {
        "verified_count": new_count,
        "last_verified_at": now_iso,
        **(extra_update_fields or {}),
    }
    supabase.table(entity_table).update(update_payload).eq("id", entity_id).execute()

    return {
        "verified_count": new_count,
        "last_verified_at": now_iso,
    }


def submit_wrong_data_report(
    *,
    supabase: Any,
    entity_table: str,
    report_table: str,
    fk_column: str,
    entity_id: str,
    user_id: str | None,
    reason: str,
    note: str | None,
    not_found_detail: str,
) -> dict[str, Any]:
    """Save an accessibility data correction report without exposing saved rows publicly."""
    existing = (
        supabase.table(entity_table)
        .select("id")
        .eq("id", entity_id)
        .execute()
        .data
        or []
    )
    if not existing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=not_found_detail,
        )

    clean_note = note.strip() if note and note.strip() else None
    payload = {
        fk_column: entity_id,
        "user_id": user_id,
        "reason": reason,
        "note": clean_note,
    }
    res = supabase.table(report_table).insert(payload).execute()
    row = res.data[0] if res.data else {}
    return {
        "id": str(row.get("id") or ""),
        fk_column: entity_id,
        "reason": str(row.get("reason") or reason),
        "note": row.get("note", clean_note),
        "created_at": row.get("created_at") or datetime.now(timezone.utc).isoformat(),
    }

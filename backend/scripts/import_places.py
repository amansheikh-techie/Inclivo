import argparse
import csv
import math
import sys
from datetime import datetime, timezone
from pathlib import Path

BACKEND_ROOT = Path(__file__).resolve().parent.parent
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from app.core.supabase import get_supabase  # noqa: E402
from app.services.scoring import compute_accessibility_score  # noqa: E402

DEFAULT_CSV_PATH = BACKEND_ROOT.parent / "data" / "places.csv"

REQUIRED_COLUMNS = (
    "name",
    "category",
    "address",
    "latitude",
    "longitude",
    "has_ramp",
    "has_lift",
    "has_accessible_parking",
    "wheelchair_friendly",
    "source",
    "verified_by_visit",
)

BOOLEAN_FIELDS = (
    "has_ramp",
    "has_lift",
    "has_accessible_parking",
    "wheelchair_friendly",
    "verified_by_visit",
)

TRUE_VALUES = {"true", "1", "yes", "y"}
FALSE_VALUES = {"false", "0", "no", "n"}


def parse_bool(raw: str | None, field_name: str) -> bool:
    val = (raw or "").strip().lower()
    if val in TRUE_VALUES:
        return True
    if val in FALSE_VALUES:
        return False
    raise ValueError(f"invalid boolean for '{field_name}': {raw!r} (expected true/false)")


def parse_coord(raw: str | None, field_name: str, min_val: float, max_val: float) -> float:
    text = (raw or "").strip()
    if not text:
        raise ValueError(f"missing required field '{field_name}'")
    try:
        num = float(text)
    except ValueError as exc:
        raise ValueError(f"invalid number for '{field_name}': {raw!r}") from exc
    if not math.isfinite(num) or num < min_val or num > max_val:
        raise ValueError(
            f"'{field_name}' out of range [{min_val}, {max_val}]: {num}"
        )
    return num


def parse_and_validate_row(row: dict[str, str | None], line_number: int) -> dict:
    for field in ("name", "category", "address", "source"):
        if not (row.get(field) or "").strip():
            raise ValueError(f"Line {line_number}: missing required field '{field}'")

    try:
        lat = parse_coord(row.get("latitude"), "latitude", -90.0, 90.0)
        lng = parse_coord(row.get("longitude"), "longitude", -180.0, 180.0)
        bools = {field: parse_bool(row.get(field), field) for field in BOOLEAN_FIELDS}
    except ValueError as exc:
        raise ValueError(f"Line {line_number}: {exc}") from exc

    db_fields = {
        "name": (row.get("name") or "").strip(),
        "category": (row.get("category") or "").strip(),
        "address": (row.get("address") or "").strip(),
        "lat": lat,
        "lng": lng,
        "has_ramp": bools["has_ramp"],
        "has_elevator": bools["has_lift"],
        "accessible_parking": bools["has_accessible_parking"],
        "wheelchair_friendly": bools["wheelchair_friendly"],
        "source": (row.get("source") or "").strip(),
    }
    score, breakdown = compute_accessibility_score(db_fields)

    return {
        "line_number": line_number,
        "db_fields": db_fields,
        "verified_by_visit": bools["verified_by_visit"],
        "score": score,
        "breakdown": breakdown,
    }


def load_and_validate_csv(csv_path: Path) -> tuple[list[dict], list[str]]:
    if not csv_path.is_file():
        return [], [f"CSV file not found: {csv_path}"]

    valid_rows: list[dict] = []
    errors: list[str] = []

    with csv_path.open("r", encoding="utf-8-sig", newline="") as handle:
        reader = csv.DictReader(handle)
        if reader.fieldnames is None:
            return [], [f"CSV file is empty: {csv_path}"]

        missing_cols = [col for col in REQUIRED_COLUMNS if col not in reader.fieldnames]
        if missing_cols:
            return [], [f"Missing required CSV columns: {', '.join(missing_cols)}"]

        for idx, raw_row in enumerate(reader, start=2):
            if not any((v or "").strip() for v in raw_row.values()):
                continue
            try:
                parsed = parse_and_validate_row(raw_row, line_number=idx)
                valid_rows.append(parsed)
            except ValueError as exc:
                errors.append(str(exc))

    return valid_rows, errors


def _place_key(name: str, lat: float, lng: float) -> tuple[str, float, float]:
    return (name.strip().lower(), round(float(lat), 4), round(float(lng), 4))


def import_places(csv_path: Path, *, dry_run: bool = False) -> int:
    valid_rows, errors = load_and_validate_csv(csv_path)

    for err in errors:
        print(f"ERROR: {err}", file=sys.stderr)

    if errors:
        print(
            f"Validation failed: {len(valid_rows)} valid row(s), {len(errors)} error(s).",
            file=sys.stderr,
        )
        return 1

    print(f"Validated {len(valid_rows)} place(s) from {csv_path}:")
    for item in valid_rows:
        db = item["db_fields"]
        details = ", ".join(item["breakdown"]) or "no listed features"
        print(
            f"  - Line {item['line_number']}: {db['name']} "
            f"(score {item['score']}/100: {details}; verified_by_visit={item['verified_by_visit']})"
        )

    if dry_run:
        print(f"Dry run complete: {len(valid_rows)} valid row(s), 0 written to Supabase.")
        return 0

    supabase = get_supabase()
    existing_res = supabase.table("places").select("id,name,lat,lng").execute()
    existing_map = {
        _place_key(row["name"], row["lat"], row["lng"]): row["id"]
        for row in (existing_res.data or [])
        if row.get("name") is not None and row.get("lat") is not None and row.get("lng") is not None
    }

    inserted = 0
    updated = 0
    now_iso = datetime.now(timezone.utc).isoformat()

    for item in valid_rows:
        db = dict(item["db_fields"])
        key = _place_key(db["name"], db["lat"], db["lng"])
        existing_id = existing_map.get(key)
        if existing_id:
            supabase.table("places").update(db).eq("id", existing_id).execute()
            updated += 1
        else:
            if item["verified_by_visit"]:
                db["verified_count"] = 1
                db["last_verified_at"] = now_iso
            supabase.table("places").insert(db).execute()
            inserted += 1

    print(f"Import complete: {inserted} inserted, {updated} updated.")
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Validate and upsert collected Hyderabad places into Supabase."
    )
    parser.add_argument(
        "--file",
        type=Path,
        default=DEFAULT_CSV_PATH,
        help="Path to the places CSV file (default: data/places.csv)",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Validate rows and print accessibility scores without writing to Supabase",
    )
    args = parser.parse_args(argv)
    return import_places(args.file, dry_run=args.dry_run)


if __name__ == "__main__":
    raise SystemExit(main())

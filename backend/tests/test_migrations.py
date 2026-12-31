from pathlib import Path

MIGRATIONS_DIR = (
    Path(__file__).resolve().parent.parent.parent / "supabase" / "migrations"
)
MIGRATION_PATH = MIGRATIONS_DIR / "20261208000001_add_place_verification.sql"
WRONG_DATA_MIGRATION_PATH = MIGRATIONS_DIR / "20261214000001_add_wrong_data_reports.sql"
WASHROOM_MIGRATION_PATH = MIGRATIONS_DIR / "20261214000002_add_washroom_verification.sql"
PASSPORT_MIGRATION_PATH = MIGRATIONS_DIR / "20261218000001_add_passport_preferences.sql"
EMERGENCY_CARD_MIGRATION_PATH = MIGRATIONS_DIR / "20270101000001_add_emergency_card.sql"


def test_place_verification_migration_defines_columns_and_rls():
    assert MIGRATION_PATH.is_file(), f"Missing migration file: {MIGRATION_PATH}"
    sql = MIGRATION_PATH.read_text(encoding="utf-8").lower()

    # 1. Columns added to places
    assert "alter table public.places" in sql
    assert "verified_count integer not null default 0" in sql
    assert "last_verified_at timestamptz" in sql
    assert "source text" in sql

    # 2. place_verifications table and uniqueness constraint
    assert "create table if not exists public.place_verifications" in sql
    assert "references public.places(id)" in sql
    assert "references auth.users(id)" in sql
    assert "unique (place_id, user_id)" in sql

    # 3. RLS policies: public read, authenticated own-row insert, no cross-user update/delete
    assert "enable row level security" in sql
    assert "for select" in sql
    assert "using (true)" in sql
    assert "for insert" in sql
    assert "to authenticated" in sql
    assert "with check (auth.uid() = user_id)" in sql
    assert "for update" not in sql
    assert "for delete" not in sql


def test_wrong_data_reports_migration_enforces_admin_only_select():
    assert WRONG_DATA_MIGRATION_PATH.is_file(), f"Missing migration file: {WRONG_DATA_MIGRATION_PATH}"
    sql = WRONG_DATA_MIGRATION_PATH.read_text(encoding="utf-8").lower()

    assert "create table if not exists public.place_data_reports" in sql
    assert "place_id uuid not null references public.places(id)" in sql
    assert "enable row level security" in sql
    assert "for select" in sql
    assert "'admin'" in sql
    assert "using (true)" not in sql


def test_washroom_verification_migration_defines_columns_and_rls():
    assert WASHROOM_MIGRATION_PATH.is_file(), f"Missing migration file: {WASHROOM_MIGRATION_PATH}"
    sql = WASHROOM_MIGRATION_PATH.read_text(encoding="utf-8").lower()

    assert "alter table public.washrooms" in sql
    assert "verified_count integer not null default 0" in sql
    assert "last_verified_at timestamptz" in sql
    assert "create table if not exists public.washroom_verifications" in sql
    assert "unique (washroom_id, user_id)" in sql
    assert "with check (auth.uid() = user_id)" in sql
    assert "create table if not exists public.washroom_data_reports" in sql
    assert "'admin'" in sql
    assert "for update" not in sql
    assert "for delete" not in sql


def test_passport_preferences_migration_defines_owner_only_rls():
    assert PASSPORT_MIGRATION_PATH.is_file(), f"Missing migration file: {PASSPORT_MIGRATION_PATH}"
    sql = PASSPORT_MIGRATION_PATH.read_text(encoding="utf-8").lower()

    assert "create table if not exists public.passport_preferences" in sql
    for col in (
        "user_id uuid primary key references auth.users(id)",
        "text_size text",
        "high_contrast boolean",
        "dyslexia_font boolean",
        "language text",
        "needs text[]",
        "captions_default boolean",
        "emergency_contact_name text",
        "emergency_contact_phone text",
        "updated_at timestamptz",
    ):
        assert col in sql
    assert "'vision', 'hearing', 'mobility', 'cognitive'" in sql
    assert "diagnosis" not in sql
    assert "medical" not in sql
    assert "enable row level security" in sql
    assert "using (true)" not in sql
    assert sql.count("auth.uid() = user_id") >= 4


def test_emergency_card_migration_defines_owner_only_rls():
    assert EMERGENCY_CARD_MIGRATION_PATH.is_file(), f"Missing migration file: {EMERGENCY_CARD_MIGRATION_PATH}"
    sql = EMERGENCY_CARD_MIGRATION_PATH.read_text(encoding="utf-8").lower()

    assert "create table if not exists public.emergency_cards" in sql
    for col in (
        "user_id uuid primary key references auth.users(id)",
        "display_name text",
        "emergency_contact_name text",
        "emergency_contact_phone text",
        "notes text",
        "updated_at timestamptz",
    ):
        assert col in sql
    assert "blood_group" not in sql
    assert "enable row level security" in sql
    assert "using (true)" not in sql
    assert sql.count("auth.uid() = user_id") >= 4

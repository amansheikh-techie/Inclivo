from pathlib import Path

MIGRATIONS_DIR = (
    Path(__file__).resolve().parent.parent.parent / "supabase" / "migrations"
)
MIGRATION_PATH = MIGRATIONS_DIR / "20261208000001_add_place_verification.sql"
WRONG_DATA_MIGRATION_PATH = MIGRATIONS_DIR / "20261214000001_add_wrong_data_reports.sql"
WASHROOM_MIGRATION_PATH = MIGRATIONS_DIR / "20261214000002_add_washroom_verification.sql"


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

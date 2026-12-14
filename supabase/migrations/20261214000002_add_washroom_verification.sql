-- P2-7: Add crowd-verification fields, washroom_verifications, and washroom_data_reports with RLS.

alter table public.washrooms
  add column if not exists verified_count integer not null default 0,
  add column if not exists last_verified_at timestamptz,
  add column if not exists source text;

create table if not exists public.washroom_verifications (
  id uuid primary key default gen_random_uuid(),
  washroom_id uuid not null references public.washrooms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint washroom_verifications_unique_user_washroom unique (washroom_id, user_id)
);

alter table public.washroom_verifications enable row level security;

drop policy if exists "Washroom verifications are publicly readable" on public.washroom_verifications;
create policy "Washroom verifications are publicly readable"
  on public.washroom_verifications
  for select
  using (true);

drop policy if exists "Authenticated users insert own washroom verifications" on public.washroom_verifications;
create policy "Authenticated users insert own washroom verifications"
  on public.washroom_verifications
  for insert
  to authenticated
  with check (auth.uid() = user_id);

-- No UPDATE or DELETE policies are created so users cannot edit or delete verifications.

create table if not exists public.washroom_data_reports (
  id uuid primary key default gen_random_uuid(),
  washroom_id uuid not null references public.washrooms(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  reason text not null check (
    reason in (
      'missing_ramp',
      'no_elevator',
      'no_accessible_parking',
      'inaccurate_score',
      'closed_or_moved',
      'other'
    )
  ),
  note text,
  created_at timestamptz not null default now()
);

alter table public.washroom_data_reports enable row level security;

drop policy if exists "Authenticated users can submit washroom wrong data reports" on public.washroom_data_reports;
create policy "Authenticated users can submit washroom wrong data reports"
  on public.washroom_data_reports
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Only admins can read washroom wrong data reports" on public.washroom_data_reports;
create policy "Only admins can read washroom wrong data reports"
  on public.washroom_data_reports
  for select
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- P2-6: Enforce admin-only read access for wrong-data reports on places.

create table if not exists public.place_data_reports (
  id uuid primary key default gen_random_uuid(),
  place_id uuid not null references public.places(id) on delete cascade,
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

alter table public.place_data_reports enable row level security;

drop policy if exists "Authenticated users can submit wrong data reports" on public.place_data_reports;
create policy "Authenticated users can submit wrong data reports"
  on public.place_data_reports
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Only admins can read wrong data reports" on public.place_data_reports;
create policy "Only admins can read wrong data reports"
  on public.place_data_reports
  for select
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

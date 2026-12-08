-- P2-1: Add crowd-verification fields to places and create place_verifications table with RLS.

alter table public.places
  add column if not exists verified_count integer not null default 0,
  add column if not exists last_verified_at timestamptz,
  add column if not exists source text;

create table if not exists public.place_verifications (
  id uuid primary key default gen_random_uuid(),
  place_id uuid not null references public.places(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint place_verifications_unique_user_place unique (place_id, user_id)
);

alter table public.place_verifications enable row level security;

drop policy if exists "Place verifications are publicly readable" on public.place_verifications;
create policy "Place verifications are publicly readable"
  on public.place_verifications
  for select
  using (true);

drop policy if exists "Authenticated users insert own place verifications" on public.place_verifications;
create policy "Authenticated users insert own place verifications"
  on public.place_verifications
  for insert
  to authenticated
  with check (auth.uid() = user_id);

-- No UPDATE or DELETE policies are created so nobody can modify or remove
-- other users' (or existing) verification records via PostgREST/RLS.

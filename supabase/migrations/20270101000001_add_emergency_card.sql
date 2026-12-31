-- P5-1: Optional emergency info card per user (no medical/diagnosis fields) with strict owner-only RLS.

create table if not exists public.emergency_cards (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  emergency_contact_name text,
  emergency_contact_phone text,
  notes text,
  updated_at timestamptz not null default now()
);

alter table public.emergency_cards enable row level security;

drop policy if exists "Users read own emergency card" on public.emergency_cards;
create policy "Users read own emergency card"
  on public.emergency_cards
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users insert own emergency card" on public.emergency_cards;
create policy "Users insert own emergency card"
  on public.emergency_cards
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users update own emergency card" on public.emergency_cards;
create policy "Users update own emergency card"
  on public.emergency_cards
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users delete own emergency card" on public.emergency_cards;
create policy "Users delete own emergency card"
  on public.emergency_cards
  for delete
  to authenticated
  using (auth.uid() = user_id);

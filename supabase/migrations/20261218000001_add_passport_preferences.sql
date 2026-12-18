-- P3-1: Preferences-only Accessibility Passport per user with strict owner-only RLS.

create table if not exists public.passport_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  text_size text not null default 'normal' check (text_size in ('normal', 'large', 'xlarge')),
  high_contrast boolean not null default false,
  dyslexia_font boolean not null default false,
  language text not null default 'en' check (language in ('en', 'hi', 'te', 'ta')),
  needs text[] not null default '{}'::text[] check (
    needs <@ array['vision', 'hearing', 'mobility', 'cognitive']::text[]
  ),
  captions_default boolean not null default false,
  emergency_contact_name text,
  emergency_contact_phone text,
  updated_at timestamptz not null default now()
);

alter table public.passport_preferences enable row level security;

drop policy if exists "Users read own passport preferences" on public.passport_preferences;
create policy "Users read own passport preferences"
  on public.passport_preferences
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users insert own passport preferences" on public.passport_preferences;
create policy "Users insert own passport preferences"
  on public.passport_preferences
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users update own passport preferences" on public.passport_preferences;
create policy "Users update own passport preferences"
  on public.passport_preferences
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users delete own passport preferences" on public.passport_preferences;
create policy "Users delete own passport preferences"
  on public.passport_preferences
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- P4-3: Allow Kannada (kn), Marathi (mr), and Bengali (bn) in passport_preferences.language.

alter table public.passport_preferences
  drop constraint if exists passport_preferences_language_check;

alter table public.passport_preferences
  add constraint passport_preferences_language_check
  check (language in ('en', 'hi', 'te', 'ta', 'kn', 'mr', 'bn'));

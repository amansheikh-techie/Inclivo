# Inclivo User Testing Notes (Phase 3 — P3-8)

> Status: Template ready — **no participant results recorded yet**. Fill in real observations after 2–3 people try the Accessibility Passport, Simple words mode, and voice navigation.

## Privacy Rules

- Use anonymous participant IDs only (`P01`, `P02`, `P03`).
- Do **not** record real names, phone numbers, email addresses, photos, audio recordings, or medical details/diagnoses.
- Record consent verbally before starting each session.

## Tasks to Give Each Participant

1. **Accessibility Passport (`/passport`):** Complete the 4-step setup (needs, language, text size/contrast, optional emergency contact or skip) and reload the app to confirm settings apply.
2. **Simple words (`/schemes` or `/places`):** Toggle **Simple words** on a scheme or place card, check that the official source link stays visible below, and toggle it back off.
3. **Voice navigation (TopBar mic or `Alt+V`):** Say commands such as "open places", "open washrooms", "help", an unknown phrase, and "emergency SOS" (confirming it never triggers SOS automatically).
4. **Mic-denied fallback:** Deny microphone permission and check that every feature still works with normal buttons.
5. **Settings & delete (`/settings`):** Review and delete saved Passport preferences.

## Summary Table

| Participant (Anonymous ID) | Date | Tasks Given | What Worked | Problems | Quotes | Severity |
| --- | --- | --- | --- | --- | --- | --- |
| P01 | TBD | TBD | TBD | TBD | TBD | TBD |
| P02 | TBD | TBD | TBD | TBD | TBD | TBD |
| P03 | TBD | TBD | TBD | TBD | TBD | TBD |

## Participant Notes

### P01

- **Date:** TBD
- **Tasks given:** TBD
- **What worked:** TBD
- **Problems:** TBD
- **Quotes:** TBD
- **Severity:** Low / Medium / High / Critical (select one per problem)

### P02

- **Date:** TBD
- **Tasks given:** TBD
- **What worked:** TBD
- **Problems:** TBD
- **Quotes:** TBD
- **Severity:** Low / Medium / High / Critical (select one per problem)

### P03

- **Date:** TBD
- **Tasks given:** TBD
- **What worked:** TBD
- **Problems:** TBD
- **Quotes:** TBD
- **Severity:** Low / Medium / High / Critical (select one per problem)

## Top 3 Issues to Fix in P3-9

Fill in after completing the real sessions above:

1. TBD
2. TBD
3. TBD

## Automated and Browser QA Findings (Non-Human, Separate from P01–P03)

> Note: These 3 items were observed directly during live browser checks (2026-12-22) and source inspection (2026-12-24). They are **not** human participant feedback; `P01`–`P03` above remain open pending real sessions.

1. **Floating SOS button overlap clearance (`App.tsx`) — Medium:** `<main>` used `lg:pb-10` while `SOSButton` sits fixed at `bottom-6` (`min-h-[52px]`), and mobile used `pb-24` against `bottom-20`. Updated `<main>` and `<footer>` to `pb-36 lg:pb-24` for clear scroll-bottom spacing.
2. **Passport summary raw values vs effective overrides (`PassportSummaryCard.tsx`) — Medium:** Summary rendered raw `text_size`, `high_contrast`, and `captions_default` fields instead of the effective values applied when `vision` or `hearing` needs are active. Updated to read from `resolvePassportSettings`.
3. **Missing `id`/`name` attributes on `/schemes` search & filter controls (`Schemes.tsx`) — Low:** DevTools flagged 3 form fields without `id`/`name` (`schemes-search`, `schemes-disability-filter`, `schemes-state-filter`). Added explicit `id` and `name` attributes.

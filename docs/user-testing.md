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

> Note: Human participant rows (`P01`–`P03`) remain blank because no real human sessions have been conducted yet; **zero human quotes or results were invented**. Below are the real checks and fixes completed via automated tests and live Chrome QA.

### Round 1 (2026-12-22 to 2026-12-24 — Phase 3 QA)

1. **Floating SOS button overlap clearance (`App.tsx`) — Medium:** `<main>` used `lg:pb-10` while `SOSButton` sits fixed at `bottom-6` (`min-h-[52px]`), and mobile used `pb-24` against `bottom-20`. Updated `<main>` and `<footer>` to `pb-36 lg:pb-24` (`5c0260a`). Live verified: `21.7px` footer / `181.7px` last-card clearance on desktop, `13.3px` / `241.3px` on mobile.
2. **Passport summary raw values vs effective overrides (`PassportSummaryCard.tsx`) — Medium:** Summary rendered raw `text_size`, `high_contrast`, and `captions_default` instead of the effective values applied for `vision`/`hearing` needs. Updated to read from `resolvePassportSettings` (`5c0260a`). Live verified on `/passport` and `/settings`.
3. **Missing `id`/`name` attributes on `/schemes` search & filter controls (`Schemes.tsx`) — Low:** DevTools flagged 3 form fields without `id`/`name`. Added `schemes-search`, `schemes-disability-filter`, and `schemes-state-filter` (`5c0260a`). Live verified: `0` form-field issues on `/schemes`.

### Round 2 Summary (2027-01-01 — Automated & Live Browser QA, Non-Human)

**Themes Observed:**

- **Core flows working live:** Accessibility Passport (save, effective overrides, delete), Simple words (`POST /api/simplify` `200`, official source links), Voice navigation (`Alt+V`, `speechSynthesis` feedback, mic-denied fallback buttons, SOS confirmation guard), 7 languages (`en`/`hi`/`te`/`ta`/`kn`/`mr`/`bn` with 100% key parity), PWA manifest/icons/`sw.js` caching + offline banner + AI offline notice, and Emergency Info Card (consent required, big-text offline view, `tel:` link, reload persistence, delete).
- **Remaining small polish defects caught in browser DevTools:** Mobile TopBar overflow at `375x812` and missing `id`/`name` attributes on `/passport` and `/assistant`.

**Fixes Applied from Round 2 QA:**

1. **Mobile TopBar horizontal overflow (`TopBar.tsx`) — Medium:** At `375x812`, `/schemes` had `scrollWidth: 395` (`20px` overflow) because the brand text plus 4 icon controls exceeded `375px`. Hid the mobile brand wordmark below `sm` (keeping logo + `aria-label`) and tightened horizontal padding/gaps so controls fit cleanly on `375px` screens.
2. **Missing `id`/`name` attributes on `/passport` (`Passport.tsx`, `PassportOnboarding.tsx`) — Low:** Added explicit `id`/`name` to email OTP input (`passport-auth-email`), Step 1 need checkboxes (`passport-need-*`), and Step 3 display checkboxes (`passport-high-contrast`, `passport-dyslexia-font`, `passport-captions-default`).
3. **Missing `id`/`name` attributes on `/assistant` (`Assistant.tsx`) — Low:** Added explicit `id`/`name` to prompt input (`assistant-prompt-input`) and hidden image upload input (`assistant-image-upload`).

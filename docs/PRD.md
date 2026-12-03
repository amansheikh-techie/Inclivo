# Inclivo PRD v2: Phases, Full Prompts and Git Commands

Team Continental · CMR Hackfest 4.0 (Fri 8 – Sat 9 Jan 2027) · Prepared Wed 25 Nov 2026 · Plan period: Thu 26 Nov 2026 – Thu 7 Jan 2027

## Calendar (new dates)

| Phase | Dates | Sessions | Done when | Git tag |
| --- | --- | --- | --- | --- |
| 0. Setup and baseline | Thu 26 Nov – Mon 30 Nov 2026 | 3 | Fresh clone runs from the README; baseline recorded | v0.1.0-baseline |
| 1. Stability and trust | Wed 2 Dec – Sun 6 Dec 2026 | 3 | Demo never fails; accessibility fixed | v0.2.0-stable |
| 2. Place data and crowd ratings | Tue 8 Dec – Wed 16 Dec 2026 | 5 | 30 verified places; verification works | v0.3.0-data |
| 3. Personalization and voice | Fri 18 Dec – Thu 24 Dec 2026 | 4 | Passport, simple words, voice navigation work | v0.4.0-personalization |
| 4. Languages and offline PWA | Sat 26 Dec – Wed 30 Dec 2026 | 3 | 3 new languages; installs and works offline | v0.5.0-lang-pwa |
| 5. Validation and event prep | Fri 1 Jan – Thu 7 Jan 2027 | 4 | Code freeze Tue 5 Jan; rehearsal Thu 7 Jan | v1.0.0-hackfest |
| Event | Fri 8 – Sat 9 Jan 2027 |  | Present |  |

Today (Wed 25 Nov): read this PRD, install and open Antigravity, and set up git (next section). Start Phase 0 on Thu 26 Nov. You work every 2nd day (see the session plan below).

If exams or college work block you, shift every date by the same number of days.

## Session plan: work every 2nd day

You work on alternate days, with 2–3 tasks per session. The days in between are rest and buffer days.

| Session | Date | Tasks | Notes |
| --- | --- | --- | --- |
| 1 | Thu 26 Nov | P0-1, P0-2, P0-3 | Phase 0 starts |
| 2 | Sat 28 Nov | P0-4, P0-5, P0-6 |  |
| 3 | Mon 30 Nov | P0-7, P0-8 | Phase 0 done; tag v0.1.0-baseline |
| 4 | Wed 2 Dec | P1-1, P1-2 | Phase 1 starts |
| 5 | Fri 4 Dec | P1-3, P1-4, P1-5 |  |
| 6 | Sun 6 Dec | P1-6, P1-7, P1-8 | Phase 1 done; tag v0.2.0-stable |
| 7 | Tue 8 Dec | P2-1, P2-2 | Phase 2 starts; collect the places before session 8 |
| 8 | Thu 10 Dec | P2-2 (data), P2-3 | 30 places entered |
| 9 | Sat 12 Dec | P2-4, P2-5 |  |
| 10 | Mon 14 Dec | P2-6, P2-7 |  |
| 11 | Wed 16 Dec | P2-8 and buffer | Phase 2 done; tag v0.3.0-data |
| 12 | Fri 18 Dec | P3-1, P3-2 | Phase 3 starts |
| 13 | Sun 20 Dec | P3-3, P3-4 |  |
| 14 | Tue 22 Dec | P3-5, P3-6 | Voice may need Wed 23 Dec to finish |
| 15 | Thu 24 Dec | P3-7, P3-8, P3-9 | Phase 3 done; tag v0.4.0-personalization |
| 16 | Sat 26 Dec | P4-1, P4-2 | Phase 4 starts |
| 17 | Mon 28 Dec | P4-3, P4-4 |  |
| 18 | Wed 30 Dec | P4-5, P4-6 | Phase 4 done; tag v0.5.0-lang-pwa |
| 19 | Fri 1 Jan | P5-1, P5-2 | Phase 5 starts |
| 20 | Sun 3 Jan | P5-3, P5-4, P5-5 |  |
| 21 | Tue 5 Jan | P5-6, P5-7 | Code freeze; tag v1.0.0-hackfest |
| 22 | Thu 7 Jan | P5-8 | Rehearsal; event tomorrow |

Rest days (for example Fri 27 Nov, Sun 29 Nov): test by hand, fix leftovers, collect data, and sleep. Don't start new tasks.

Wed 6 Jan is a spare day: only fix critical bugs.

Commit and push after every task as before, so one session gives 2–3 pushes.

## Git setup (do once, today)

Open a terminal in your Inclivo folder and run:

git config user.name "Your Name"
git config user.email "your-github-email@example.com"
git remote -v
git branch --show-current

Use an email that is added to your GitHub account (Settings → Emails), or your GitHub noreply email. Otherwise commits will not show on your profile.

git remote -v must show your GitHub repo. git branch --show-current should say main.

If the repo is private: on your GitHub profile, open the contribution settings and turn on Include private contributions, so your private commits show as green squares.

## Commit and push after every task

GitHub's green squares count commits on the default branch (main) made with your linked email. So the simplest way is to work on main and push after each task.

Run this after every task, with the commit message from that task:

git status
git add -A
git commit -m "feat: your message from the task"
git push origin main

Check that it worked:

git log --oneline -3

Two commits for one task (test first, then feature): this is natural and gives honest, small commits.

git add path/to/test-files
git commit -m "test: add tests for the feature"
git add -A
git commit -m "feat: the feature itself"
git push origin main

If you prefer a branch per phase: run git checkout -b phase-1-stability once, push with git push -u origin phase-1-stability, and merge into main at least once a day with a merge commit (not squash), so the commits land on main.

At the end of each phase, add the tag:

git tag v0.1.0-baseline
git push origin v0.1.0-baseline

Rules for honest green squares

Only commit real work. No empty or padding commits.

Commit small and often: one task, one or two commits, pushed the same day.

If a push is rejected, run git pull --rebase origin main, fix any conflict, then push again.

Never commit .env or any secret key. Check git status before git add -A.

## Paste a prompt into Antigravity

Open your Inclivo folder in Antigravity, then open the Agent Manager and click New Task.

Pick the mode from the task table (Planning or Fast).

Copy the task's grey prompt block from this doc and paste it into the chat box.

Replace anything in [square brackets] with your real results, then press Enter.

In Planning mode, read the plan, comment if needed, then approve.

Review the changes, run the task's test, then run the commit and push block for that task.

## Master prompt (add as an Antigravity Rule, or paste at the start of each task)

You are helping me build Inclivo, an AI-powered accessibility web app for people with disabilities (team Continental, CMR Hackfest 4.0, event 8-9 Jan 2027).

Stack: React 19 + Vite + Tailwind + Leaflet + Web Speech API (frontend); Python FastAPI backend (18 endpoints, rate limiting, upload validation); Supabase (Postgres, RLS, OTP login, storage); Google Gemini for chat, vision, OCR and scheme simplification. Languages today: English, Hindi, Telugu, Tamil.

Working rules:
1. Inspect the existing code first. Reuse existing patterns, components and folder structure. Do not rewrite working features.
2. Make the smallest change that completes the task. One task at a time.
3. Accessibility first: semantic HTML, labels, visible focus, keyboard access, ARIA only when needed, WCAG 2.1 AA contrast, text that scales.
4. Privacy: never store photos or audio, no medical details, never log personal data, never commit secrets. Use .env and keep .env.example updated.
5. Every feature needs a test (pytest for backend, Vitest for frontend) or a short list of manual test steps.
6. Show friendly error messages. Keep the offline fallback data working.
7. Do NOT run git commit or git push. When done, tell me: files changed, how to run it, how to test it, and a one-line commit message.
8. If something is unclear, ask me before guessing.

### Add this rule too (so Antigravity stops and tells you to rest)

Add this as rule 9 under the master prompt:

9. Do only the task I give you. When it is finished, stop and print: "Task <ID> done. Now run the test, then commit and push." Do not start the next task or the next phase until I paste it.

At the end of every phase there is a Phase complete prompt. If you finish a phase on a different day than planned, change the date in its message before you paste it.

## Phase 0: Setup and baseline

Dates: Thu 26 Nov – Mon 30 Nov 2026 (3 sessions: Thu 26, Sat 28, Mon 30 Nov)

### Objective and scope

Objective: a clean, documented repo with tests and a starting score to improve from.

Requirements: a README that works, issue and PR templates, backend and frontend test setups, baseline accessibility scores, real screenshots.

Out of scope: new features.

### Task plan

| Date | ID | Task | Mode | Commit message |
| --- | --- | --- | --- | --- |
| Thu 26 Nov | P0-1 | Create GitHub milestones per phase and one issue per task | Manual | (issues only) |
| Thu 26 Nov | P0-2 | Copy this PRD into docs/PRD.md | Manual | docs: add phase-wise PRD |
| Thu 26 Nov | P0-3 | README with setup steps, .env.example, architecture diagram | Fast | docs: add setup guide and architecture |
| Sat 28 Nov | P0-4 | PR template and issue templates | Fast | chore: add PR and issue templates |
| Sat 28 Nov | P0-5 | Backend test setup (pytest) and a /health test | Planning | test: add pytest setup and health test |
| Sat 28 Nov | P0-6 | Frontend test setup (Vitest) and one render test | Planning | test: add vitest setup |
| Mon 30 Nov | P0-7 | Run Lighthouse and axe on 3 pages; save scores in docs/baseline.md | Fast | docs: record baseline accessibility scores |
| Mon 30 Nov | P0-8 | Real screenshots of the six tools in README and docs/screenshots | Fast | docs: add real screenshots |

### Prompts and commit commands

P0-1 (Manual, Thu 26 Nov): on GitHub, create 6 milestones (Phase 0 to Phase 5) and one issue per task. No commit needed.

P0-2 (Manual, Thu 26 Nov): create the file docs/PRD.md, paste this PRD into it, then:

git add docs/PRD.md
git commit -m "docs: add phase-wise PRD"
git push origin main

P0-3 (Fast, Thu 26 Nov)

GOAL: Write a clear README.md so a new person can run Inclivo from a fresh clone.
CONTEXT: Inclivo has a React/Vite frontend and a FastAPI backend with Supabase and Gemini.
REQUIREMENTS:
1. Explain what Inclivo is and list the six tools (place finder, washroom finder, AI assistant, live captions, schemes finder, SOS and community).
2. List prerequisites and exact install and run steps for the frontend and the backend. Check every step by reading package.json, requirements.txt and the code.
3. Add a table of environment variables (name and meaning only, no real values) and create .env.example with the same names.
4. Show the project structure and a Mermaid architecture diagram: Browser -> FastAPI -> Supabase and Gemini.
ACCEPTANCE: Following only the README starts both apps. No secret values appear anywhere.
RULES: Follow the project rules. Do not run git commit or git push. When done, give me the files changed and a one-line commit message.

git add -A
git commit -m "docs: add setup guide and architecture"
git push origin main

P0-4 (Fast, Sat 28 Nov)

GOAL: Add GitHub templates so every task is tracked the same way.
REQUIREMENTS:
1. Create .github/pull_request_template.md with: summary, tasks done (IDs), test cases passed (checklist), screenshots.
2. Create .github/ISSUE_TEMPLATE/bug_report.md and .github/ISSUE_TEMPLATE/task.md (title, description, acceptance criteria, test steps).
ACCEPTANCE: The templates are valid Markdown with the correct front matter.
RULES: Follow the project rules. Do not run git commit or git push. Give me the files changed and a one-line commit message.

git add -A
git commit -m "chore: add PR and issue templates"
git push origin main

P0-5 (Planning, Sat 28 Nov)

GOAL: Set up automated tests for the FastAPI backend.
CONTEXT: The backend has 18 endpoints. We have no test setup yet.
REQUIREMENTS:
1. Add pytest and httpx as dev dependencies (for example requirements-dev.txt).
2. Create a tests/ folder with a conftest.py that provides a FastAPI TestClient.
3. Write one test for GET /health. If /health does not exist, add it, returning {"status": "ok"}.
4. Do not call real Supabase or Gemini in tests.
ACCEPTANCE: Running pytest passes. Tell me the exact command.
RULES: Follow the project rules. Do not run git commit or git push. Give me the files changed and a one-line commit message.

git add -A
git commit -m "test: add pytest setup and health test"
git push origin main

P0-6 (Planning, Sat 28 Nov)

GOAL: Set up automated tests for the React frontend.
REQUIREMENTS:
1. Add Vitest, React Testing Library, jest-dom and jsdom as dev dependencies.
2. Configure the test section in the Vite config and create a setup file.
3. Mock browser APIs that jsdom lacks (Web Speech API, geolocation, matchMedia) in the setup file.
4. Add an npm test script and one test that renders the App without crashing.
ACCEPTANCE: npm test passes. Tell me the exact command.
RULES: Follow the project rules. Do not run git commit or git push. Give me the files changed and a one-line commit message.

git add -A
git commit -m "test: add vitest setup"
git push origin main

P0-7 (Fast, Mon 30 Nov)

First run Lighthouse (Chrome DevTools → Lighthouse) and the axe browser extension on three pages: Places, Assistant, Schemes. Note the scores. Then paste this prompt:

GOAL: Record our accessibility baseline.
REQUIREMENTS:
1. Create docs/baseline.md with a table: page, tool (Lighthouse or axe), performance, accessibility, best practices, number of axe issues, date.
2. Fill in these results for the three pages:
[paste your Lighthouse and axe results here]
3. Add a short list of the top 5 issues found.
ACCEPTANCE: The table is complete and matches what I pasted. Do not invent numbers.
RULES: Do not run git commit or git push. Give me a one-line commit message.

git add -A
git commit -m "docs: record baseline accessibility scores"
git push origin main

P0-8 (Fast, Mon 30 Nov)

Take real screenshots of the six tools and save them in docs/screenshots/ (for example place-finder.png). Then paste:

GOAL: Show the real app in the README.
REQUIREMENTS:
1. Add a Screenshots section to README.md that embeds every image in docs/screenshots/ with clear alt text describing what the screen shows.
2. Use relative paths. Only list files that exist. Do not invent images.
ACCEPTANCE: Every image link works on GitHub.
RULES: Do not run git commit or git push. Give me a one-line commit message.

git add -A
git commit -m "docs: add real screenshots"
git push origin main

### Acceptance criteria

Someone new can run the app by following only the README.

Backend and frontend tests run and pass.

Baseline scores are written for 3 pages.

Screenshots are from the real app.

### Test cases

| ID | What to do | Expected result | Pass |
| --- | --- | --- | --- |
| T0-1 | Clone into a new folder and follow only the README | App and API start without extra help | ☐ |
| T0-2 | Run pytest | Health test passes | ☐ |
| T0-3 | Run npm test | Render test passes | ☐ |
| T0-4 | Open docs/baseline.md | Scores written for 3 pages | ☐ |
| T0-5 | Look at the screenshots | Real app, not mockups | ☐ |

Tag Phase 0 (Mon 30 Nov):

git tag v0.1.0-baseline
git push origin v0.1.0-baseline

### Phase complete: stop for today

Paste this in Antigravity after you have finished and committed every task of Phase 0. It checks the work and tells you to rest.

PHASE COMPLETE CHECK for Phase 0: Setup and baseline.
1. Run all backend and frontend tests and show the results.
2. List tasks P0-1 to P0-8. Mark each Done, Partly done or Not done, using the real code and files in this repo. Do not guess.
3. List anything I should fix before moving on.
4. Then print this message on its own lines, exactly:

✅ PHASE 0 COMPLETE: Setup and baseline
Great work today. Rest now.
Your next session is Wed 2 Dec 2026: continue with PHASE 1: Stability and trust.

5. Do not start the next phase. Do not run git commit or git push.

When it prints the message, run the tag commands above and close Antigravity for today.

## Phase 1: Stability and trust

Dates: Wed 2 Dec – Sun 6 Dec 2026 (3 sessions: Wed 2, Fri 4, Sun 6 Dec)

### Objective and scope

Objective: the demo never fails, SOS behaviour is clear, and the app works with the keyboard.

Requirements: cold-start handling, one error format, SOS check, rate-limit and upload tests, accessibility fixes, keyboard support.

Out of scope: new tools or languages.

### Task plan

| Date | ID | Task | Mode | Commit message |
| --- | --- | --- | --- | --- |
| Wed 2 Dec | P1-1 | Show a "waking the server" message and retry when the API is asleep | Planning | feat: loading state and retry for cold start |
| Wed 2 Dec | P1-2 | Call /health on app load to wake the backend early | Fast | feat: pre-warm backend on app load |
| Fri 4 Dec | P1-3 | One error format from the API and friendly UI messages | Planning | fix: unify API errors and UI messages |
| Fri 4 Dec | P1-4 | Check what SOS does today; share a location link with a saved contact | Planning | feat: SOS shares location link with contact |
| Fri 4 Dec | P1-5 | Tests for rate limiting and upload validation | Fast | test: add rate-limit and upload tests |
| Sun 6 Dec | P1-6 | Fix baseline issues: labels, focus order, contrast | Planning | fix(a11y): labels, focus and contrast |
| Sun 6 Dec | P1-7 | Keyboard-only walkthrough of all six tools; remove traps | Planning | fix(a11y): keyboard navigation |
| Sun 6 Dec | P1-8 | Re-run Lighthouse and axe; record the new scores | Fast | docs: update accessibility scores |

### Prompts and commit commands

P1-1 (Planning, Wed 2 Dec)

GOAL: When the backend is asleep (cold start on a free host) the app must not look broken.
CONTEXT: All six tools call the FastAPI backend through shared code. The first request after idle can take up to a minute.
REQUIREMENTS:
1. In the shared API client or hook, if a request takes longer than 3 seconds, show an accessible message with role=status: the server is waking up and may take up to a minute.
2. Retry automatically up to 5 times with increasing delay, then show a friendly error with a Try again button.
3. Hide the message when data arrives.
4. Make the message available in all four current languages.
ACCEPTANCE: With a slow mocked response, the message appears at 3 seconds and goes away when data loads. No manual refresh is needed.
TESTS: Add Vitest tests with mocked slow and failing responses.
RULES: Follow the project rules. Do not run git commit or git push. Give me the files changed and a one-line commit message.

git add -A
git commit -m "feat: loading state and retry for cold start"
git push origin main

P1-2 (Fast, Wed 2 Dec)

GOAL: Wake the backend as early as possible.
REQUIREMENTS: On app load, call GET /health once in the background. Do not block the UI, ignore errors, and call it only once per page load.
ACCEPTANCE: The request is sent on load and never causes an error message.
TESTS: Add a small Vitest test that checks the call is made once.
RULES: Do not run git commit or git push. Give me the files changed and a one-line commit message.

git add -A
git commit -m "feat: pre-warm backend on app load"
git push origin main

P1-3 (Planning, Fri 4 Dec)

GOAL: Make every API error look the same and read well.
REQUIREMENTS:
1. Backend: with FastAPI exception handlers, return {"error": {"code": "...", "message": "..."}} for validation errors, rate limits (429), not found, and server errors. Never leak stack traces.
2. Frontend: map each error code to a friendly, translated message shown in an accessible alert (role=alert).
3. Update all existing endpoints to follow this.
ACCEPTANCE: A bad request, a rate-limited request and a server error each show a clear message.
TESTS: Add pytest tests for each error type and a Vitest test for the message mapping.
RULES: Follow the project rules. Do not run git commit or git push. Give me the files changed and a one-line commit message.

git add -A
git commit -m "fix: unify API errors and UI messages"
git push origin main

P1-4 (Planning, Fri 4 Dec)

GOAL: Make the SOS feature clear and useful.
STEP 1: Read the SOS code and tell me in 5 lines exactly what it does today.
STEP 2: If it does not already do this, change it so that after the hold, with no cancel in the 5-second window, it shares a Google Maps link with the user's latitude and longitude to the saved emergency contact using the Web Share API, with an sms: link as fallback.
REQUIREMENTS:
1. Keep the 5-second cancel window.
2. If location permission is denied, show a clear message and offer to send without location.
3. Do not store the location on the server.
ACCEPTANCE: Cancel within 5 seconds sends nothing. No cancel sends the link.
TESTS: Add tests for the cancel window and the message text.
RULES: Follow the project rules. Do not run git commit or git push. Give me the files changed and a one-line commit message.

git add -A
git commit -m "feat: SOS shares location link with contact"
git push origin main

P1-5 (Fast, Fri 4 Dec)

GOAL: Prove that rate limiting and upload validation work.
REQUIREMENTS:
1. pytest: calling a rate-limited endpoint past its limit returns 429 with our error format.
2. pytest: the upload endpoint rejects a wrong file type and an oversize file, and accepts a small valid image.
3. Do not change production behaviour unless a test shows a real bug. If it does, explain the bug first.
ACCEPTANCE: All new tests pass.
RULES: Do not run git commit or git push. Give me the files changed and a one-line commit message.

git add -A
git commit -m "test: add rate-limit and upload tests"
git push origin main

P1-6 (Planning, Sun 6 Dec)

GOAL: Fix the accessibility problems found in the baseline.
REQUIREMENTS:
1. Fix these findings: missing form labels, wrong focus order, colour contrast below WCAG 2.1 AA, heading structure, missing alt text, missing landmarks.
2. Change the visual design only as much as needed.
3. List every fix at the end, grouped by page.
FINDINGS:
[paste your axe and Lighthouse findings here]
ACCEPTANCE: The listed issues no longer appear when I re-run axe.
RULES: Follow the project rules. Do not run git commit or git push. Give me the files changed and a one-line commit message.

git add -A
git commit -m "fix(a11y): labels, focus and contrast"
git push origin main

P1-7 (Planning, Sun 6 Dec)

GOAL: Make all six tools fully usable with the keyboard only.
REQUIREMENTS:
1. For each tool, check that every control can be reached and used with Tab, Shift+Tab, Enter, Space and Escape.
2. Fix keyboard traps, missing visible focus outlines, and clickable divs that should be buttons.
3. Add a skip-to-content link at the top of the page.
4. Make modals return focus to the button that opened them.
ACCEPTANCE: I can finish every main action in every tool without a mouse.
OUTPUT: A table of what you changed, per tool.
RULES: Follow the project rules. Do not run git commit or git push. Give me the files changed and a one-line commit message.

git add -A
git commit -m "fix(a11y): keyboard navigation"
git push origin main

P1-8 (Fast, Sun 6 Dec)

Re-run Lighthouse and axe on the same three pages, then paste:

GOAL: Show the improvement since the baseline.
REQUIREMENTS: In docs/baseline.md add an "After Phase 1" column and a "Change" column, using the new results below. Do not invent numbers.
NEW RESULTS:
[paste the new scores here]
RULES: Do not run git commit or git push. Give me a one-line commit message.

git add -A
git commit -m "docs: update accessibility scores"
git push origin main

### Acceptance criteria

A sleeping backend shows a clear message and recovers on its own.

Every API error looks the same and is readable.

SOS behaviour is documented and tested.

All six tools work with the keyboard alone.

Accessibility scores are better than the baseline.

### Test cases

| ID | What to do | Expected result | Pass |
| --- | --- | --- | --- |
| T1-1 | Let the backend sleep, then open the app | "Waking server" message, then data loads without a manual refresh | ☐ |
| T1-2 | Turn off the internet; open places, washrooms, schemes | Offline fallback data appears | ☐ |
| T1-3 | Send a bad request to the API | Same JSON error shape and a readable UI message | ☐ |
| T1-4 | Upload a wrong or too large file | Rejected with a clear message | ☐ |
| T1-5 | Call one endpoint about 30 times quickly | 429 and a UI message | ☐ |
| T1-6 | Hold SOS, cancel within 5 seconds | Nothing is sent | ☐ |
| T1-7 | Hold SOS, do not cancel | Location link goes to the saved contact | ☐ |
| T1-8 | Use only the Tab key through every page | All controls reachable, focus visible, no trap | ☐ |
| T1-9 | Run Lighthouse accessibility | Higher than baseline (target 90 or more) | ☐ |

Tag Phase 1 (Sun 6 Dec):

git tag v0.2.0-stable
git push origin v0.2.0-stable

### Phase complete: stop for today

Paste this in Antigravity after you have finished and committed every task of Phase 1.

PHASE COMPLETE CHECK for Phase 1: Stability and trust.
1. Run all backend and frontend tests and show the results.
2. List tasks P1-1 to P1-8. Mark each Done, Partly done or Not done, using the real code and files in this repo. Do not guess.
3. List anything I should fix before moving on.
4. Then print this message on its own lines, exactly:

✅ PHASE 1 COMPLETE: Stability and trust
Great work today. Rest now.
Your next session is Tue 8 Dec 2026: continue with PHASE 2: Place data and crowd-verified ratings.

5. Do not start the next phase. Do not run git commit or git push.

When it prints the message, run the tag commands above and close Antigravity for today.

## Phase 2: Place data and crowd-verified ratings

Dates: Tue 8 Dec – Wed 16 Dec 2026 (5 sessions: Tue 8, Thu 10, Sat 12, Mon 14, Wed 16 Dec)

### Objective and scope

Objective: more real places and ratings people can trust.

Requirements: verification fields, 30 Hyderabad places, an import script, a confirm button, a "verified by N" badge, abuse protection, the same for washrooms.

Out of scope: new cities.

### Task plan

| Date | ID | Task | Mode | Commit message |
| --- | --- | --- | --- | --- |
| Tue 8 Dec | P2-1 | Add verification fields and a verifications table | Planning | feat(db): add verification fields |
| Tue 8 Dec | P2-2 | Template and guide now; collect 30 Hyderabad places by Thu 10 Dec (mark "verified" only if you checked) | Manual + Fast | data: add 30 Hyderabad places |
| Thu 10 Dec | P2-3 | Import script to load the CSV into Supabase | Planning | feat: place import script |
| Sat 12 Dec | P2-4 | "Confirm accessibility" button for logged-in users | Planning | feat: crowd verification for places |
| Sat 12 Dec | P2-5 | "Verified by N people" next to the score | Fast | feat(ui): verification badge |
| Mon 14 Dec | P2-6 | One verification per user per place; report wrong data | Planning | feat: prevent duplicate verification |
| Mon 14 Dec | P2-7 | Same verification for washrooms | Planning | feat: washroom verification |
| Wed 16 Dec | P2-8 | Tests and docs | Fast | test: verification tests |
| Wed 16 Dec |  | Buffer: fix leftovers, merge, tag |  |  |

### Prompts and commit commands

P2-1 (Planning, Tue 8 Dec)

GOAL: Prepare the database for crowd-verified accessibility data.
CONTEXT: Places are stored in Supabase Postgres. Users log in with OTP.
REQUIREMENTS:
1. Add to the places table: verified_count integer default 0, last_verified_at timestamptz, source text.
2. Create a place_verifications table: id, place_id (references places), user_id (references auth.users), created_at, with unique(place_id, user_id).
3. Write the SQL as a migration file in supabase/migrations.
4. Add RLS: anyone can read; authenticated users can insert only rows with their own user_id; nobody can update or delete other users' rows.
5. Do not apply the migration. Explain the exact steps for me to run it safely.
ACCEPTANCE: The SQL is valid and the policies match the rules above.
RULES: Follow the project rules. Do not run git commit or git push. Give me the files changed and a one-line commit message.

git add -A
git commit -m "feat(db): add verification fields"
git push origin main

P2-2 (Fast, Tue 8 Dec)

GOAL: Prepare to collect 30 real Hyderabad places.
REQUIREMENTS:
1. Create data/places_template.csv with columns: name, category, address, latitude, longitude, has_ramp, has_lift, has_accessible_parking, wheelchair_friendly, notes, source, verified_by_visit.
2. Write docs/data-collection-guide.md: how to check each feature in person, how to get latitude and longitude, and when verified_by_visit may be set to true (only if someone really checked in person).
3. Do not invent or add any places.
RULES: Do not run git commit or git push. Give me the files changed and a one-line commit message.

Then visit or check 30 places yourself (cafes, hospitals, metro stations, malls, offices) between your Tue 8 and Thu 10 Dec sessions, and fill in data/places.csv. Commit the template first, then the data:

git add data/places_template.csv docs/data-collection-guide.md
git commit -m "docs: add place data template and guide"
git add data/places.csv
git commit -m "data: add 30 Hyderabad places"
git push origin main

P2-3 (Planning, Thu 10 Dec)

GOAL: Load the collected places into Supabase safely.
REQUIREMENTS:
1. Write backend/scripts/import_places.py that reads data/places.csv.
2. Validate each row: required fields present, latitude and longitude in valid ranges, booleans valid. Print a clear error per bad row.
3. Compute the 0-100 accessibility score with the same formula the app already uses (ramp 30, lift 25, accessible parking 20, wheelchair-friendly 25).
4. Upsert into Supabase using environment variables (never hard-code keys).
5. Add a --dry-run option that validates and prints without writing.
ACCEPTANCE: A dry run on a good file prints a summary; a bad row is reported with its line number.
TESTS: pytest tests for the validation and the score calculation.
RULES: Follow the project rules. Do not run git commit or git push. Give me the files changed and a one-line commit message.

git add -A
git commit -m "feat: place import script"
git push origin main

P2-4 (Planning, Sat 12 Dec)

GOAL: Let logged-in users confirm that a place is really accessible.
REQUIREMENTS:
1. Backend: POST /places/{id}/verify for authenticated users inserts a row into place_verifications, increments verified_count, updates last_verified_at, and returns the new count. A duplicate returns a friendly error in our error format.
2. Frontend: add a "Confirm accessibility" button on place details with loading, success and error states. If the user is logged out, prompt them to log in.
3. The button must be keyboard and screen-reader friendly and translated.
ACCEPTANCE: A logged-in user can confirm once; the count goes up by 1 and stays after refresh.
TESTS: Backend and frontend tests for success, duplicate, and logged-out.
RULES: Follow the project rules. Do not run git commit or git push. Give me the files changed and a one-line commit message.

git add -A
git commit -m "feat: crowd verification for places"
git push origin main

P2-5 (Fast, Sat 12 Dec)

GOAL: Show how trustworthy a score is.
REQUIREMENTS: Next to the accessibility score, show "Verified by N people" (or "Not verified yet" when 0). Keep the score breakdown unchanged. Make the text clear to screen readers and translated.
ACCEPTANCE: The badge matches verified_count and updates after a verification.
RULES: Do not run git commit or git push. Give me the files changed and a one-line commit message.

git add -A
git commit -m "feat(ui): verification badge"
git push origin main

P2-6 (Planning, Mon 14 Dec)

GOAL: Stop abuse of the verification feature.
REQUIREMENTS:
1. One verification per user per place: enforced by the database constraint and a friendly error.
2. Rate-limit the verify endpoint.
3. Add a "Report wrong data" button that saves place_id, a reason (from a short list) and an optional note. Only admins can read reports (RLS).
ACCEPTANCE: A second verification by the same user is rejected; a report is saved and not visible to normal users.
TESTS: Backend tests for duplicate, rate limit and report saving.
RULES: Follow the project rules. Do not run git commit or git push. Give me the files changed and a one-line commit message.

git add -A
git commit -m "feat: prevent duplicate verification"
git push origin main

P2-7 (Planning, Mon 14 Dec)

GOAL: Give washrooms the same crowd verification as places.
REQUIREMENTS: Reuse the place verification code and components. Do not duplicate logic. Add the needed table or fields and RLS for washrooms, the endpoint, the button and the badge.
ACCEPTANCE: Washroom verification works exactly like place verification.
TESTS: Add backend and frontend tests.
RULES: Follow the project rules. Do not run git commit or git push. Give me the files changed and a one-line commit message.

git add -A
git commit -m "feat: washroom verification"
git push origin main

P2-8 (Fast, Wed 16 Dec)

GOAL: Make sure verification stays correct.
REQUIREMENTS: Write pytest and Vitest tests for: logged-out users blocked, duplicate rejected, count goes up by exactly 1, and one user cannot edit another user's verification. List anything you could not test automatically so I can test it by hand.
RULES: Do not run git commit or git push. Give me the files changed and a one-line commit message.

git add -A
git commit -m "test: verification tests"
git push origin main

### Acceptance criteria

30 Hyderabad places are loaded, and each "verified" one was really checked.

A logged-in user can verify a place once; the count shows and stays.

Wrong data can be reported.

Washrooms work the same way.

### Test cases

| ID | What to do | Expected result | Pass |
| --- | --- | --- | --- |
| T2-1 | Open the seeded data | 30 places, each with all required fields | ☐ |
| T2-2 | Sort by distance from a known spot | Nearest place is first | ☐ |
| T2-3 | Check the score: ramp and lift only | 55. All four features: 100 | ☐ |
| T2-4 | Log out and try to verify | Blocked with a login prompt | ☐ |
| T2-5 | Log in and verify a place | Count goes up by 1 and stays after refresh | ☐ |
| T2-6 | Verify the same place again | Rejected | ☐ |
| T2-7 | Try to edit another user's verification through the API | Blocked by row-level security | ☐ |
| T2-8 | Submit a barrier report with a photo | Appears in the list with the photo | ☐ |
| T2-9 | Go offline | New places still appear from fallback data | ☐ |

Tag Phase 2 (Wed 16 Dec):

git tag v0.3.0-data
git push origin v0.3.0-data

### Phase complete: stop for today

Paste this in Antigravity after you have finished and committed every task of Phase 2.

PHASE COMPLETE CHECK for Phase 2: Place data and crowd-verified ratings.
1. Run all backend and frontend tests and show the results.
2. List tasks P2-1 to P2-8. Mark each Done, Partly done or Not done, using the real code and files in this repo. Do not guess.
3. List anything I should fix before moving on.
4. Then print this message on its own lines, exactly:

✅ PHASE 2 COMPLETE: Place data and crowd-verified ratings
Great work today. Rest now.
Your next session is Fri 18 Dec 2026: continue with PHASE 3: Personalization and voice.

5. Do not start the next phase. Do not run git commit or git push.

When it prints the message, run the tag commands above and close Antigravity for today.

## Phase 3: Personalization and voice

Dates: Fri 18 Dec – Thu 24 Dec 2026 (4 sessions: Fri 18, Sun 20, Tue 22, Thu 24 Dec)

### Objective and scope

Objective: the app adapts to each user, can be used by voice, and explains things in simple words.

Requirements: Accessibility Passport, simple-words mode, voice navigation, a small real user test.

Out of scope: new languages (Phase 4).

Privacy rule: the Passport stores preferences only (text size, contrast, language, needs like "I use captions"). No medical details. Ask for consent and give a delete button.

### Task plan

| Date | ID | Task | Mode | Commit message |
| --- | --- | --- | --- | --- |
| Fri 18 Dec | P3-1 | Passport data model per user (preferences only) | Planning | feat(db): passport preferences |
| Fri 18 Dec | P3-2 | Passport onboarding screen with 4 simple questions | Planning | feat(ui): passport onboarding |
| Sun 20 Dec | P3-3 | Apply the Passport at start-up | Planning | feat: apply passport settings |
| Sun 20 Dec | P3-4 | API that rewrites text in simple words (Gemini, length limit) | Planning | feat(api): simple-language rewrite |
| Tue 22 Dec | P3-5 | "Simple words" toggle on schemes and place details | Fast | feat(ui): simple-language toggle |
| Tue 22 Dec | P3-6 | Voice commands with the Web Speech API (finish on Wed 23 Dec if needed) | Planning | feat: voice navigation commands |
| Thu 24 Dec | P3-7 | Spoken confirmation, clear errors, buttons as fallback | Fast | feat: voice feedback and fallback |
| Thu 24 Dec | P3-8 | Ask 2–3 people to try Passport and voice; write real notes | Manual + Fast | docs: add user test notes |
| Thu 24 Dec | P3-9 | Fix the top 3 issues; merge; tag | Planning | fix: issues from user test |

### Prompts and commit commands

P3-1 (Planning, Fri 18 Dec)

GOAL: Store each user's accessibility preferences so the app can adapt to them.
REQUIREMENTS:
1. Create a passport_preferences table: user_id (primary key, references auth.users), text_size, high_contrast boolean, dyslexia_font boolean, language, needs text[] (allowed values: vision, hearing, mobility, cognitive), captions_default boolean, emergency_contact_name, emergency_contact_phone, updated_at.
2. Preferences only. No medical details or diagnoses.
3. RLS: a user can read and write only their own row.
4. Write the migration file and API endpoints GET /passport, PUT /passport and DELETE /passport (delete removes the row).
ACCEPTANCE: A user can save, read and delete only their own preferences.
TESTS: Backend tests for each endpoint, including access to another user's row being blocked.
RULES: Follow the project rules. Do not run git commit or git push. Give me the files changed and a one-line commit message.

git add -A
git commit -m "feat(db): passport preferences"
git push origin main

P3-2 (Planning, Fri 18 Dec)

GOAL: Build a short, friendly onboarding screen for the Accessibility Passport.
REQUIREMENTS:
1. Four steps, one question each: (a) how do you want to use Inclivo (checkboxes for needs), (b) language, (c) text size and contrast, (d) optional emergency contact with a clear consent message.
2. Fully usable with keyboard and screen reader; announce progress (step 2 of 4); allow skipping; allow going back.
3. Save to /passport. Guests can complete it and keep the result in localStorage.
4. Translated in all current languages.
ACCEPTANCE: A new user finishes in under one minute and the settings are saved.
TESTS: Frontend tests for navigation between steps and saving.
RULES: Follow the project rules. Do not run git commit or git push. Give me the files changed and a one-line commit message.

git add -A
git commit -m "feat(ui): passport onboarding"
git push origin main

P3-3 (Planning, Sun 20 Dec)

GOAL: Make the app apply the Passport automatically.
REQUIREMENTS:
1. On app start, load the passport (or the localStorage copy for guests) and apply text size, contrast, dyslexia font, language and the default for live captions.
2. If the vision need is chosen, turn on large text and high contrast.
3. If the hearing need is chosen, open captions by default.
4. Provide a Settings page to change or delete the Passport.
ACCEPTANCE: Settings are applied on every reload and after login.
TESTS: Unit tests for how needs map to settings.
RULES: Follow the project rules. Do not run git commit or git push. Give me the files changed and a one-line commit message.

git add -A
git commit -m "feat: apply passport settings"
git push origin main

P3-4 (Planning, Sun 20 Dec)

GOAL: Rewrite hard text in simple words, without changing the facts.
REQUIREMENTS:
1. Add POST /simplify taking text (max 2000 characters) and a language.
2. Ask Gemini to rewrite it in short, simple sentences at about grade 5 level, keeping numbers, names, dates and eligibility conditions exactly as they are, and never adding new facts.
3. Rate-limit the endpoint. Handle Gemini errors with a friendly message in our error format.
4. Do not store the text.
ACCEPTANCE: A scheme description becomes shorter and easier; every number is unchanged.
TESTS: Backend tests with a mocked Gemini client for success, too-long input and Gemini failure.
RULES: Follow the project rules. Do not run git commit or git push. Give me the files changed and a one-line commit message.

git add -A
git commit -m "feat(api): simple-language rewrite"
git push origin main

P3-5 (Fast, Tue 22 Dec)

GOAL: Let users read schemes and place details in simple words.
REQUIREMENTS: Add a "Simple words" toggle on scheme details and place details. It calls /simplify, shows a loading state, caches the result per text and language, and always shows the link to the official source below the text. Make it keyboard and screen-reader friendly.
ACCEPTANCE: Turning the toggle off shows the original text again.
RULES: Do not run git commit or git push. Give me the files changed and a one-line commit message.

git add -A
git commit -m "feat(ui): simple-language toggle"
git push origin main

P3-6 (Planning, Tue 22 Dec)

GOAL: Let users move around the app by voice.
REQUIREMENTS:
1. Add a mic button (and a keyboard shortcut) that listens with the Web Speech API for these commands: open places, open washrooms, open assistant, start captions, open schemes, help.
2. Use a command map per language (English, Hindi, Telugu, Tamil) with simple keyword matching.
3. Show the recognised text on screen.
4. Never trigger SOS by voice without a spoken confirmation step.
5. If the browser does not support speech recognition, hide the mic button and show buttons only.
ACCEPTANCE: Each command opens the right page in English.
TESTS: Unit tests for the command matching in each language.
RULES: Follow the project rules. Do not run git commit or git push. Give me the files changed and a one-line commit message.

git add -A
git commit -m "feat: voice navigation commands"
git push origin main

P3-7 (Fast, Thu 24 Dec)

GOAL: Make voice control friendly and safe.
REQUIREMENTS: Add spoken feedback with speechSynthesis after each command (for example "Opening washrooms"). Add polite messages for unknown commands and for a denied microphone. Make sure every voice action also has a normal button.
ACCEPTANCE: With the microphone denied, all features still work with buttons.
RULES: Do not run git commit or git push. Give me the files changed and a one-line commit message.

git add -A
git commit -m "feat: voice feedback and fallback"
git push origin main

P3-8 (Manual + Fast, Thu 24 Dec)

GOAL: Prepare to record real user feedback.
REQUIREMENTS: Create docs/user-testing.md with a template: participant (anonymous ID), date, tasks given, what worked, problems, quotes, severity. Do not invent any results.
RULES: Do not run git commit or git push. Give me a one-line commit message.

Then ask 2–3 real people to try the Passport and voice features, and write their feedback into the file yourself.

git add -A
git commit -m "docs: add user test notes"
git push origin main

P3-9 (Planning, Thu 24 Dec)

GOAL: Fix the top 3 problems found in user testing.
REQUIREMENTS: Fix each issue with the smallest change and add tests where possible. List what you changed per issue.
ISSUES:
[paste the 3 issues here]
RULES: Follow the project rules. Do not run git commit or git push. Give me the files changed and a one-line commit message.

git add -A
git commit -m "fix: issues from user test"
git push origin main

### Acceptance criteria

A new user sets up the Passport in under a minute, and the app adapts.

Simple words keeps numbers and conditions and still links the official source.

Voice commands open the right pages; buttons always work as a fallback.

At least 2 real people tried it, with notes saved.

### Test cases

| ID | What to do | Expected result | Pass |
| --- | --- | --- | --- |
| T3-1 | New user finishes the Passport | Under 1 minute; settings stay after logout and login | ☐ |
| T3-2 | Choose "low vision" | Large text and high contrast turn on automatically | ☐ |
| T3-3 | Rewrite a scheme text in simple words | Shorter, easier words, official link still shown | ☐ |
| T3-4 | Turn off the AI service and use simple words | Friendly message, no crash | ☐ |
| T3-5 | Say each voice command | Correct page opens; spoken confirmation plays | ☐ |
| T3-6 | Say a command it does not know | Polite "try again" message | ☐ |
| T3-7 | Deny the microphone | Buttons still work; clear message shown | ☐ |
| T3-8 | Delete Passport data | Row removed in the database | ☐ |
| T3-9 | Use a screen reader (NVDA or TalkBack) on the Passport form | Every field read with its label | ☐ |

Tag Phase 3 (Thu 24 Dec):

git tag v0.4.0-personalization
git push origin v0.4.0-personalization

### Phase complete: stop for today

Paste this in Antigravity after you have finished and committed every task of Phase 3.

PHASE COMPLETE CHECK for Phase 3: Personalization and voice.
1. Run all backend and frontend tests and show the results.
2. List tasks P3-1 to P3-9. Mark each Done, Partly done or Not done, using the real code and files in this repo. Do not guess.
3. List anything I should fix before moving on.
4. Then print this message on its own lines, exactly:

✅ PHASE 3 COMPLETE: Personalization and voice
Great work today. Rest now.
Your next session is Sat 26 Dec 2026: continue with PHASE 4: Languages and offline PWA.

5. Do not start the next phase. Do not run git commit or git push.

When it prints the message, run the tag commands above and close Antigravity for today.

## Phase 4: Languages and offline PWA

Dates: Sat 26 Dec – Wed 30 Dec 2026 (3 sessions: Sat 26, Mon 28, Wed 30 Dec)

### Objective and scope

Objective: reach more people and keep working without internet.

Requirements: Kannada, Marathi and Bengali; an installable PWA; offline caching.

Out of scope: indoor navigation.

### Task plan

| Date | ID | Task | Mode | Commit message |
| --- | --- | --- | --- | --- |
| Sat 26 Dec | P4-1 | Move hard-coded text into the language files | Planning | refactor: move strings to i18n files |
| Sat 26 Dec | P4-2 | Add Kannada, Marathi, Bengali text; a native speaker checks 20 key strings each | Fast | feat(i18n): add Kannada, Marathi, Bengali |
| Mon 28 Dec | P4-3 | Add the languages to the assistant and captions; check browser support | Planning | feat: extend assistant and captions languages |
| Mon 28 Dec | P4-4 | PWA manifest, icons and install prompt | Planning | feat(pwa): manifest and install prompt |
| Wed 30 Dec | P4-5 | Service worker: cache the app shell and fallback data | Planning | feat(pwa): offline caching |
| Wed 30 Dec | P4-6 | Tests and docs; merge; tag | Fast | test: language and PWA checks |

### Prompts and commit commands

P4-1 (Planning, Sat 26 Dec)

GOAL: Get ready to add more languages by putting all UI text in language files.
REQUIREMENTS:
1. Find all hard-coded UI text in the frontend (labels, buttons, messages, aria-labels, placeholders).
2. Move it into the i18n files. Use the existing i18n setup, or add react-i18next if there is none.
3. Organise keys by screen. Do not change the wording.
ACCEPTANCE: Switching between the current four languages still works and no text is lost.
TESTS: A test that checks all current language files have the same keys.
RULES: Follow the project rules. Do not run git commit or git push. Give me the files changed and a one-line commit message.

git add -A
git commit -m "refactor: move strings to i18n files"
git push origin main

P4-2 (Fast, Sat 26 Dec)

GOAL: Add Kannada, Marathi and Bengali to the interface.
REQUIREMENTS:
1. Create translation files for Kannada (kn), Marathi (mr) and Bengali (bn) with exactly the same keys as English.
2. Use simple, natural wording that ordinary users would understand.
3. List every uncertain translation in docs/translation-review.md so a native speaker can check it.
ACCEPTANCE: Each new file has the same keys as English with no empty values.
RULES: Do not run git commit or git push. Give me the files changed and a one-line commit message.

Ask a native speaker to check about 20 key strings in each new language and fix any mistakes.

git add -A
git commit -m "feat(i18n): add Kannada, Marathi, Bengali"
git push origin main

P4-3 (Planning, Mon 28 Dec)

GOAL: Make the new languages work in the AI assistant and live captions.
REQUIREMENTS:
1. Add kn, mr and bn to the language selector.
2. Update the AI assistant so it replies in the chosen language.
3. Add the languages to the live captions language list. Detect whether the browser's Web Speech API supports each language, and if it does not, show a clear message instead of failing silently.
4. Keep English, Hindi, Telugu and Tamil working.
ACCEPTANCE: Captions in an unsupported language show a clear message; the assistant replies in the chosen language.
TESTS: Tests for the support detection and the message.
RULES: Follow the project rules. Do not run git commit or git push. Give me the files changed and a one-line commit message.

git add -A
git commit -m "feat: extend assistant and captions languages"
git push origin main

P4-4 (Planning, Mon 28 Dec)

GOAL: Make Inclivo installable as an app (PWA).
REQUIREMENTS:
1. Add a web manifest: name Inclivo, short name, theme colour, display standalone, icons 192 and 512 plus a maskable icon.
2. Add an install button that appears when the browser allows installing.
3. Add the needed meta tags. Use vite-plugin-pwa if it fits the project.
ACCEPTANCE: The Lighthouse PWA check says the app is installable.
RULES: Follow the project rules. Do not run git commit or git push. Give me the files changed and a one-line commit message.

git add -A
git commit -m "feat(pwa): manifest and install prompt"
git push origin main

P4-5 (Planning, Wed 30 Dec)

GOAL: Make the app useful with no internet.
REQUIREMENTS:
1. Add a service worker that caches the app shell and the fallback data (places, washrooms, schemes).
2. Use network-first for API calls, falling back to cached data.
3. Show an "Offline: showing saved data" banner when there is no connection.
4. AI features (assistant, simple words, image description) must say they need internet.
5. New deployments must update cleanly: show a "New version available, refresh" button.
ACCEPTANCE: In airplane mode the app opens and shows saved places, washrooms and schemes.
TESTS: A test for the offline banner and the AI features' offline message.
RULES: Follow the project rules. Do not run git commit or git push. Give me the files changed and a one-line commit message.

git add -A
git commit -m "feat(pwa): offline caching"
git push origin main

P4-6 (Fast, Wed 30 Dec)

GOAL: Protect languages and offline mode with tests.
REQUIREMENTS: Add tests that check every language file has the same keys as English, that switching language renders translated text, and that the offline banner shows when the network is down. Update the README feature list.
RULES: Do not run git commit or git push. Give me the files changed and a one-line commit message.

git add -A
git commit -m "test: language and PWA checks"
git push origin main

### Acceptance criteria

All 7 languages switch with no missing text.

Captions say clearly when a language is not supported by the browser.

The app installs on an Android phone and opens offline with saved data.

### Test cases

| ID | What to do | Expected result | Pass |
| --- | --- | --- | --- |
| T4-1 | Switch through all 7 languages | No missing text, no broken buttons | ☐ |
| T4-2 | Native speaker checks 20 strings per new language | No wrong or confusing text | ☐ |
| T4-3 | Start captions in a language the browser cannot do | Clear message, no silent failure | ☐ |
| T4-4 | Run the Lighthouse PWA check | Installable | ☐ |
| T4-5 | Install on an Android phone | Icon on home screen; opens full screen | ☐ |
| T4-6 | Airplane mode, open the app | Saved places, washrooms, schemes show; AI says it needs internet | ☐ |
| T4-7 | Deploy a new version and refresh | New version loads; no old cached screen | ☐ |

Tag Phase 4 (Wed 30 Dec):

git tag v0.5.0-lang-pwa
git push origin v0.5.0-lang-pwa

### Phase complete: stop for today

Paste this in Antigravity after you have finished and committed every task of Phase 4.

PHASE COMPLETE CHECK for Phase 4: Languages and offline PWA.
1. Run all backend and frontend tests and show the results.
2. List tasks P4-1 to P4-6. Mark each Done, Partly done or Not done, using the real code and files in this repo. Do not guess.
3. List anything I should fix before moving on.
4. Then print this message on its own lines, exactly:

✅ PHASE 4 COMPLETE: Languages and offline PWA
Great work today. Rest now.
Your next session is Fri 1 Jan 2027: continue with PHASE 5: Validation and event prep.

5. Do not start the next phase. Do not run git commit or git push.

When it prints the message, run the tag commands above and close Antigravity for today.

## Phase 5: Validation and event prep

Dates: Fri 1 Jan – Thu 7 Jan 2027 (4 sessions: Fri 1, Sun 3, Tue 5, Thu 7 Jan). Event: Fri 8 – Sat 9 Jan.

### Objective and scope

Objective: prove it works, polish it, and be ready to present.

Requirements: emergency info card, user testing, WCAG check, demo video, deck update, regression, code freeze, rehearsal.

Out of scope: any new big feature after Sun 3 Jan.

### Task plan

| Date | ID | Task | Mode | Commit message |
| --- | --- | --- | --- | --- |
| Fri 1 Jan | P5-1 | Emergency info card: optional, user-entered, own row only, delete button | Planning | feat: emergency info card |
| Fri 1 Jan | P5-2 | Second user test round; summarise real feedback | Manual + Fast | docs: user testing summary |
| Sun 3 Jan | P5-3 | WCAG 2.1 AA checklist and final Lighthouse and axe scores | Fast | docs: add WCAG checklist |
| Sun 3 Jan | P5-4 | 2-minute demo video and script; real screenshots in README | Fast | docs: add demo video and screenshots |
| Sun 3 Jan | P5-5 | Feature inventory, then update the pitch deck to match reality | Fast | docs: update pitch deck |
| Tue 5 Jan | P5-6 | Full regression of Phases 1–4; fix problems | Planning | chore: release v1.0.0 |
| Tue 5 Jan | P5-7 | Code freeze. Check deploy, clean demo data, back up the database | Fast | chore: code freeze checklist |
| Thu 7 Jan | P5-8 | Rehearse the demo twice; charge devices; export the deck to PDF | Manual | (no code) |

### Prompts and commit commands

P5-1 (Planning, Fri 1 Jan)

GOAL: Add an optional emergency info card that a user can open quickly, even offline.
REQUIREMENTS:
1. The user can enter a name, an emergency contact and optional free-text notes. No medical diagnosis fields.
2. Store it only in that user's own row (RLS) and cache it locally so it opens offline on a simple, big-text screen.
3. Show a clear consent notice before saving, and add a delete button that removes it from the server and the device.
4. Make it keyboard and screen-reader friendly and translated.
ACCEPTANCE: Save, view offline and delete all work.
TESTS: Backend tests for access control and delete; a frontend test for the offline view.
RULES: Follow the project rules. Do not run git commit or git push. Give me the files changed and a one-line commit message.

git add -A
git commit -m "feat: emergency info card"
git push origin main

P5-2 (Manual + Fast, Fri 1 Jan)

Run a second round with real people (an NGO or disabled users if you can). Then paste:

GOAL: Record real user feedback honestly.
REQUIREMENTS: Update docs/user-testing.md with the feedback below. Summarise the main themes and list the changes we made because of it. Do not invent anything.
FEEDBACK:
[paste your notes here]
RULES: Do not run git commit or git push. Give me a one-line commit message.

git add -A
git commit -m "docs: user testing summary"
git push origin main

P5-3 (Fast, Sun 3 Jan)

GOAL: Create a WCAG 2.1 AA checklist I can verify by hand.
REQUIREMENTS: Create docs/wcag-checklist.md covering the key criteria (for example 1.1.1, 1.3.1, 1.4.3, 1.4.4, 2.1.1, 2.4.3, 2.4.7, 3.3.2, 4.1.2). Columns: criterion, page, status (Pass, Fail, N/A), notes. Leave the status empty for me to fill.
RULES: Do not run git commit or git push. Give me a one-line commit message.

git add -A
git commit -m "docs: add WCAG checklist"
git push origin main

P5-4 (Fast, Sun 3 Jan)

GOAL: Prepare a smooth 2-minute demo.
REQUIREMENTS:
1. Write a timed demo script (second by second) that shows the six tools, the Accessibility Passport, Simple words and offline mode: what to click and what to say.
2. Update the README with the final feature list and a link to the demo video file or page.
RULES: Do not run git commit or git push. Give me a one-line commit message.

Record the demo video yourself and save it in docs/.

git add -A
git commit -m "docs: add demo video and screenshots"
git push origin main

P5-5 (Fast, Sun 3 Jan)

GOAL: Get an accurate list of what really works, to update my pitch deck.
REQUIREMENTS: List every feature that currently works in this repo, with the file or endpoint that implements it, grouped as: working today, partly working, not built. Include only things that really exist. Save it as docs/feature-inventory.md.
RULES: Do not run git commit or git push. Give me a one-line commit message.

Then update your pitch deck yourself (or ask me) so that "planned" and "working" match this list.

git add -A
git commit -m "docs: update pitch deck"
git push origin main

P5-6 (Planning, Tue 5 Jan)

GOAL: Check that nothing is broken before the freeze.
REQUIREMENTS:
1. Run all backend and frontend tests and list the failures.
2. Fix only real bugs, with the smallest changes.
3. Create docs/regression.md from the PRD test cases T1 to T5 with columns: ID, Pass, Fail, Notes.
ACCEPTANCE: All tests pass, or each failure is explained.
RULES: Follow the project rules. Do not run git commit or git push. Give me the files changed and a one-line commit message.

git add -A
git commit -m "chore: release v1.0.0"
git push origin main

P5-7 (Fast, Tue 5 Jan): code freeze

GOAL: Make the final deploy safe.
REQUIREMENTS: Create docs/code-freeze.md with a checklist: environment variables set on Vercel and Render, CORS settings, debug mode off, no console.log left, demo data clean, database backup steps, and a rollback plan. Do not change app code in this task.
RULES: Do not run git commit or git push. Give me a one-line commit message.

git add -A
git commit -m "chore: code freeze checklist"
git push origin main

P5-8 (Manual, Thu 7 Jan): rehearse the demo twice, charge your devices, and export the deck to PDF. No commit needed.

### Acceptance criteria

Every Phase 1–4 test case passes, or is listed as a known limit.

The demo runs twice in a row without errors in about 2 minutes.

The pitch deck matches what really works.

A backup demo video and a PDF deck are ready.

### Test cases

| ID | What to do | Expected result | Pass |
| --- | --- | --- | --- |
| T5-1 | Run all Phase 1–4 test cases again | No blocking failures | ☐ |
| T5-2 | Run the demo script twice | No errors, about 2 minutes | ☐ |
| T5-3 | Open the app on a fresh phone | Works without your account or settings | ☐ |
| T5-4 | Save, view offline and delete the emergency card | All three work | ☐ |
| T5-5 | Lighthouse accessibility on 3 pages | At or above the target | ☐ |
| T5-6 | Play the backup video and open the PDF deck with no internet | Both work | ☐ |

Tag the release (Tue 5 Jan, after the freeze):

git tag v1.0.0-hackfest
git push origin v1.0.0-hackfest

### Phase complete: all phases done

Paste this in Antigravity after you have finished and committed every task of Phase 5.

FINAL CHECK for Phase 5: Validation and event prep.
1. Run all backend and frontend tests and show the results.
2. List tasks P5-1 to P5-8. Mark each Done, Partly done or Not done, using the real code and files in this repo. Do not guess.
3. List anything that could break the demo, with a quick fix for each.
4. Then print this message on its own lines, exactly:

✅ PHASE 5 COMPLETE: Validation and event prep
ALL PHASES DONE. The event is tomorrow, Fri 8 Jan 2027.
Rest well and good luck, team Continental.

5. Do not change any code now. Do not run git commit or git push.

When it prints the message, run the tag commands above. Then rest, and charge your devices.

## Stretch backlog (only if you are ahead)

Sound alerts for deaf users (doorbell, horn, alarm shown as visual alerts)

Caregiver alerts when SOS is sent

Accessible transport info (low-floor buses, metro lifts)

Medicine reminders with voice and large text

Indoor navigation prototype for one metro station or hospital

## Risks and fixes

| Risk | Fix |
| --- | --- |
| Free host sleeps | Pre-warm on load (P1-2); wake the backend before the demo |
| Browser speech support differs by language | Check support (P4-3); keep buttons as a fallback |
| Wrong place data | Mark verified only if checked; crowd verification (Phase 2) |
| AI answers can be wrong | Schemes link to official sources; show limits honestly |
| Privacy of Passport and emergency card | Preferences only, consent, delete button, row-level security |
| Time slips | Stretch items drop first; code freeze on Tue 5 Jan |

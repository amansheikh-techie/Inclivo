# Accessibility & Performance Baseline

Recorded locally against the production frontend build (`vite preview` on `http://127.0.0.1:4173`) connected to the local FastAPI backend (`uvicorn` on `http://127.0.0.1:8000`) using Google Chrome headless, **Lighthouse** (desktop preset), and **axe-core**.

- **Baseline run:** 2026-12-03
- **After Phase 1 run:** 2026-12-07

## Baseline vs After Phase 1 Scores

| Page | Tool | Baseline | After Phase 1 | Change | Date |
| --- | --- | --- | --- | --- | --- |
| Places (`/places`) | Lighthouse (Perf / A11y / BP) | 74 / 100 / 96 | 73 / 100 / 96 | -1 / 0 / 0 | 2026-12-07 |
| Places (`/places`) | axe-core (issues) | 0 | 0 | 0 | 2026-12-07 |
| Assistant (`/assistant`) | Lighthouse (Perf / A11y / BP) | 67 / 100 / 96 | 66 / 100 / 96 | -1 / 0 / 0 | 2026-12-07 |
| Assistant (`/assistant`) | axe-core (issues) | 1 | 0 | -1 (resolved) | 2026-12-07 |
| Schemes (`/schemes`) | Lighthouse (Perf / A11y / BP) | 78 / 100 / 96 | 76 / 100 / 96 | -2 / 0 / 0 | 2026-12-07 |
| Schemes (`/schemes`) | axe-core (issues) | 0 | 0 | 0 | 2026-12-07 |

*(Full 9-route `axe-core` sweep on 2026-12-07 across `/`, `/places`, `/washrooms`, `/assistant`, `/captions`, `/schemes`, `/report`, `/passport`, and `/about` returned `0` violations on all 9 pages.)*

## Top Issues Found (Baseline) & Phase 1 Status

1. **Label-content-name mismatch on `/assistant` (`axe-core` `label-content-name-mismatch`, impact: serious):** *Resolved in Phase 1 (`P1-6`).* `VoiceButton` now preserves its visible text as its accessible name (`axe-core` issues dropped from `1` to `0`).
2. **Lighthouse Performance below 90 on all three audited pages (Places: 73–74, Assistant: 66–67, Schemes: 76–78):** Main JS bundle (`dist/assets/index-*.js` at ~666 kB uncompressed) and initial hydration overhead remain open for future optimization.
3. **Lighthouse Best Practices at 96 across all three audited pages:** Unchanged minor best-practice deduction (`96`).
4. **Full 9-page landmark & keyboard audit:** Resolved `CaptionBox` duplicate `region` landmark label (`landmark-unique` on `/captions`), gave `Sidebar` `<aside>` a unique label (`brand`), restored visible focus on `TopBar` language select and `Report` file upload label, added modal `Tab`/`Shift+Tab` focus trapping (`useFocusTrap`) and Escape cancellation on SOS, and converted clickable cards in `PlaceCard`/`WashroomCard` into semantic buttons.

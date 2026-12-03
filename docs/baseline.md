# Accessibility & Performance Baseline

Recorded locally on **2026-12-03** against the production frontend build (`vite preview` on `http://127.0.0.1:4173`) connected to the local FastAPI backend (`uvicorn` on `http://127.0.0.1:8000`) using Google Chrome headless, **Lighthouse** (desktop preset), and **axe-core**.

## Baseline Scores

| Page | Tool | Performance | Accessibility | Best Practices | Axe Issues | Date |
| --- | --- | --- | --- | --- | --- | --- |
| Places (`/places`) | Lighthouse | 74 | 100 | 96 | — | 2026-12-03 |
| Places (`/places`) | axe-core | — | — | — | 0 | 2026-12-03 |
| Assistant (`/assistant`) | Lighthouse | 67 | 100 | 96 | — | 2026-12-03 |
| Assistant (`/assistant`) | axe-core | — | — | — | 1 | 2026-12-03 |
| Schemes (`/schemes`) | Lighthouse | 78 | 100 | 96 | — | 2026-12-03 |
| Schemes (`/schemes`) | axe-core | — | — | — | 0 | 2026-12-03 |

## Top Issues Found

1. **Label-content-name mismatch on `/assistant` (`axe-core` `label-content-name-mismatch`, impact: serious):** `VoiceButton` renders visible text (`Hold or Click to Speak`) while setting a non-matching `aria-label` (`Toggle microphone to speak with assistant`), failing WCAG 2.5.3 (Label in Name) for voice-control users.
2. **Lighthouse Performance below 90 on all three audited pages (Places: 74, Assistant: 67, Schemes: 78):** Main JS bundle (`dist/assets/index-*.js` at ~659 kB uncompressed) and initial hydration overhead lower desktop performance scores.
3. **Lighthouse Best Practices at 96 across all three audited pages:** Minor best-practice deduction (below 100) observed across `/places`, `/assistant`, and `/schemes`.
4. **No automated axe violations detected on `/places` or `/schemes`:** Both pages passed all automated `axe-core` checks (`0` violations), though manual keyboard/screen-reader verification (P1-7) is still required since automated tools only catch a subset of WCAG criteria.

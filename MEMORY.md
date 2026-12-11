# MEMORY.md — project memory

Durable facts, decisions and gotchas. Newest first. Agents append here (one line each, dated); humans prune. No secrets, no personal data.

## Project facts

- Course: CS456 Advanced Systems Analysis and Design, 2026/2027 Sem 1. Author: Kelvin Selassie Ofori (individual submission).
- Deliverables: Part 1 Analysis (actors A1–A8, FR 01–18, NFR 01–08, UC 01–18, WF 01–09, HE 01–20) · Part 2 Architecture & Design · Deliverable 3 Build & Evaluate.
- Currency GH₵, plaza "Accra–Tema Plaza", 8 lanes; classes 1–5 at GH₵ 3.00 / 6.00 / 10.00 / 13.00 / 28.40 (sample).
- UI source of truth: "E-TMS UI Screens" design canvas, page V2 (colour system v2 + 34 screens incl. V1).

## Decisions

- 2026-12-10 · NFR targets: use Part 1 v1.1 (500 ms p95, 99.9%) over Part 2's provisional 2 s / 99.5%. **Open: confirm with lecturer.**
- 2026-12-10 · Modular monolith API (ADR-01), separate edge lane controller (ADR-02), prepaid ledger debit for RFID tolls (ADR-03).
- 2026-12-10 · Colour system v2: neutrals ≈ 90%, one action blue `#2F5EE6`, status colours only for status, gold `#F5B700` logo-only; warnings moved from amber to orange `#B54708` text.
- 2026-12-10 · Physical schema departs from Part 2 dictionary in 9 places (rfid_tags table, gateway_ref varchar, staff_users, top_ups, lane_events, idempotency keys…) — reasons in DATABASE.md §2.
- 2026-12-10 · UI v2.1 (requested by Kelvin): page canvas #EDF0F5 + card/sidebar shadows for clear separation; lucide icons on every admin nav item; blurred progress-bar underline on nav hover; real free photos (Unsplash, see designs/IMAGE-CREDITS.md) instead of illustrations.
- 2026-12-10 · Screens live in three apps on mock data (`mocks.ts` per app); shared web UI in `packages/web-ui`; spec per screen in docs/SCREENS.md. Admin "Tariffs & accounts" is one page with tab routes /accounts, /accounts/drivers, /accounts/staff.
- 2026-12-11 · Driver app moved from Expo/React Native to a responsive React + Vite web app (requested by Kelvin): same tokens, fonts and card/sidebar patterns as admin; bottom tabs ≤ 900 px. Kiosk made phone-responsive (single column ≤ 1100 px: amount due → payment → queue → actions).

## Gotchas

- Never compute money with JS floats; API uses integer pesewas, DB `numeric(12,2)`.
- Lane events replay after offline mode with the same `event_key`; the toll engine must return the original decision.
- Gate CLOSE requires a clearance signal — the simulator sends `vehicle_cleared`; do not remove it in tests.
- Windows: `pnpm install` can fail with EBUSY on @react-navigation — just re-run it. Prisma engines postinstall fails with `--offline`; run a normal install when online.
- Layout widths that must change at a breakpoint live in CSS classes, not inline `style` (inline beats media queries).
- Checking phone layouts in Chrome: a maximized window may not resize — render routes in 360 px iframes of the preview build (`vite preview`); the dev server is very slow (unbundled lucide).
- WF-09 default effective date must be in the future relative to today, or validation fires on load.

## Open questions

- Which MoMo/card gateway (sandbox) will the course allow?
- Hosting: cloud vs on-premise plaza server (affects data residency under Act 843).
- Two-person approval for tariff changes in the demo?
- Endpoints the screens need but BACKEND.md lacks: GET /reports/live, GET /search, GET /notices/:caseId, exception send-notice/close, staff invite, PATCH /me/notification-prefs.
- Top-up limits GH₵ 5.00–2,000.00 are assumed.

## Log

- 2026-12-10 · Repo scaffolded: docs, Claude hooks/agents, API + Prisma schema, lane-controller simulator, app shells.
- 2026-12-10 · All 26 screens built on mock data (kiosk 4, admin 10, driver 12) + docs/SCREENS.md, docs/FRONTEND.md, designs/ index + image credits, screen-builder agent.

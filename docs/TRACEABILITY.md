# TRACEABILITY.md — requirement → use case → screen → code → data → test

Extends Part 1 Table 8.1 and Part 2 §7. Status: **UI built (mock)** (screen + design exist) → **UI built (mock)** (screens merged, running on `mocks.ts`, no API yet) → **Built** (UI + API + data merged) → **Verified** (test passes). Per-screen detail: `docs/SCREENS.md`. Update the row in the same PR that changes it.

| Req | UC | Screens | API / component | Tables | Test | Status |
|---|---|---|---|---|---|---|
| FR-ETMS-01 Register account | UC-01 | A-03, WF-01, WF-01b | `POST /drivers/register`, `GET /tags/:n/availability` | drivers, accounts, vehicles, rfid_tags | `accounts.register.test.ts` | UI built (mock) |
| FR-ETMS-02 Top up | UC-02 | WF-02, WF-02a, WF-02b | `POST /me/topups`, webhook | top_ups, accounts | `topups.idempotency.test.ts` | UI built (mock) |
| FR-ETMS-03 Automatic payment | UC-03 | WF-03, A-04, WF-07 | `POST /lane-events` toll engine | lane_events, transactions, payments | `toll-engine.test.ts` | UI built (mock) |
| FR-ETMS-04 Manual payment | UC-04 | WF-04 | `POST /lanes/:id/manual-payments` | transactions, payments | `manual-payment.test.ts` | UI built (mock) |
| FR-ETMS-05 Read RFID | UC-05 | WF-04 strip, WF-07 | lane-controller `rfid.ts` | lane_events, rfid_tags | `lane-sim.test.ts` | UI built (mock) |
| FR-ETMS-06 ANPR | UC-06 | WF-04 snapshot, WF-05 | lane-controller `anpr.ts` | lane_events | `lane-sim.test.ts` | UI built (mock) |
| FR-ETMS-07 Classify | UC-07 | WF-04 class | toll engine `classify()` | vehicles | `toll-engine.test.ts` | UI built (mock) |
| FR-ETMS-08 Fare | UC-08 | WF-04 toll due | toll engine `fareFor()` | toll_rates | `toll-engine.test.ts` | UI built (mock) |
| FR-ETMS-09 Validate payment | UC-09 | WF-04, WF-05 | payment adapter | payments | `payment-adapter.test.ts` | UI built (mock) |
| FR-ETMS-10 Receipt | UC-10 | WF-03, A-04 | `GET /me/receipts/:id` | receipts | `receipts.test.ts` | Designed |
| FR-ETMS-11 Actuate gate | UC-11 | WF-04 confirm | lane-controller `gate.ts` | gates | `gate-safety.test.ts` | Designed |
| FR-ETMS-12 Unpaid drive / violation | UC-12 | WF-05, A-06, A-09 | `/exceptions/*` | exceptions | `exceptions.test.ts` | Designed |
| FR-ETMS-13 Unreadable tag/plate | UC-13 | WF-05, A-09, WF-07 | toll engine identify | exceptions, lane_events | `toll-engine.test.ts` | Designed |
| FR-ETMS-14 Gate override | UC-14 | WF-06 | `POST /lanes/:id/gate-overrides` | gates, audit_events | `gate-override.test.ts` | Designed |
| FR-ETMS-15 Notifications | UC-15 | WF-02 banner, A-05 toggles | notifications + outbox | notifications, notification_prefs | `notifications.test.ts` | Designed |
| FR-ETMS-16 Lane status | UC-16 | WF-04 strip, WF-07, WF-07a, A-08 | `GET /plazas/:id/lanes`, `GET /lanes/:id` | lanes, gates, alerts | `lanes.test.ts` | Designed |
| FR-ETMS-17 Reports | UC-17 | WF-08 | `GET /reports/traffic-revenue` | transactions, payments | `reports.test.ts` | Designed |
| FR-ETMS-18 Tariffs & accounts | UC-18 | WF-09, A-10 | `/tariffs`, `/admin/*` | toll_rates, accounts, staff_users | `tariffs.test.ts` | Designed |
| NFR-01 < 500 ms p95 | all | WF-07 KPI "p95 tag → gate" | toll engine, lane cache | lane_events | k6 `load/lane-events.js` | Designed |
| NFR-02 99.9% | all | WF-07 live indicator | health checks, lane offline mode | — | uptime monitor | Designed |
| NFR-03 Security | all | A-01, A-07, masking | auth, TLS, KMS | sessions | `auth.test.ts` | Designed |
| NFR-04 3× load | all | WF-07 | stateless API | — | k6 | Designed |
| NFR-05 ≤ 2 min task | UC-04 | WF-04…06, A-08 | kiosk | — | timed usability test | Designed |
| NFR-06 7-year audit | all | A-11 | `lib/audit.ts` | audit_events | `audit-immutability.test.ts` | Designed |
| NFR-07 Fail-safe | UC-11/14 | WF-06, WF-07a | lane-controller `safety.ts` | gates | `gate-safety.test.ts` | Designed |
| NFR-08 Rate ≤ 5 min | UC-18 | WF-09 note | tariff-propagator job | toll_rates | `tariff-propagation.test.ts` | Designed |

## Screens built (UI, mock data) — 10 Dec 2026

| App | Screens | Status |
|---|---|---|
| Kiosk | A-08, WF-04, WF-05, WF-06 | UI built (mock) |
| Admin | A-07, Overview, WF-07, WF-07a, A-09, WF-08, WF-09, Driver accounts, A-10, A-11 | UI built (mock) |
| Driver | A-01, A-02, A-03, WF-01, WF-01b, WF-02, WF-02a, WF-02b, WF-03, A-04, A-05, A-06 | UI built (mock) · responsive web (React + Vite) |

No screen calls the API yet; each file names its endpoints in a `TODO(api)` header.

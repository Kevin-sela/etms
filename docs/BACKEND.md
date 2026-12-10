# BACKEND.md — API and services

Service: `services/api` (Node 20, Fastify, Zod, Prisma, PostgreSQL). Base URL `/api/v1`. JSON only. All routes need a bearer token except `POST /auth/*` and the lane controller's mTLS routes.

## 1. Module map

| Module                   | Folder                      | Use cases              |
| ------------------------ | --------------------------- | ---------------------- |
| auth                     | `src/modules/auth`          | login, refresh, logout |
| accounts                 | `src/modules/accounts`      | UC-01, UC-18           |
| topups                   | `src/modules/topups`        | UC-02                  |
| toll (lane orchestrator) | `src/modules/toll`          | UC-03…11               |
| exceptions               | `src/modules/exceptions`    | UC-12, UC-13           |
| gates                    | `src/modules/gates`         | UC-11, UC-14           |
| tariffs                  | `src/modules/tariffs`       | UC-08, UC-18           |
| reports                  | `src/modules/reports`       | UC-16, UC-17           |
| notifications            | `src/modules/notifications` | UC-15                  |

## 2. Endpoints

| Method & path                                        | Permission                        | Purpose                                                          | FR / WF                                   |
| ---------------------------------------------------- | --------------------------------- | ---------------------------------------------------------------- | ----------------------------------------- |
| `POST /auth/login`                                   | public                            | Staff login (email/badge + password + TOTP for admins)           | ACCESS                                    |
| `POST /auth/otp` · `POST /auth/otp/verify`           | public                            | Driver login by phone OTP                                        | ACCESS                                    |
| `POST /drivers/register`                             | public (OTP-verified)             | Create driver, account, vehicle, tag                             | FR-01 · WF-01/01b                         |
| `GET /tags/:tagNumber/availability`                  | driver                            | Inline duplicate-tag check                                       | HE-13 · WF-01                             |
| `GET /me/account`                                    | driver                            | Balance, status, tag, plate                                      | FR-02 · WF-02                             |
| `GET /me/crossings?cursor=`                          | driver                            | Recent crossings                                                 | WF-02                                     |
| `GET /me/receipts/:id` · `GET /me/receipts/:id.pdf`  | driver (own)                      | Receipt detail / PDF                                             | FR-10 · WF-03                             |
| `POST /me/receipts/:id/disputes`                     | driver (own)                      | Report a problem with a charge                                   | HE-20                                     |
| `POST /me/topups`                                    | driver                            | Start top-up `{amountPesewas, method}`; header `Idempotency-Key` | FR-02 · WF-02a                            |
| `GET /me/topups/:id`                                 | driver (own)                      | Poll status (pending → succeeded/failed)                         | WF-02b                                    |
| `POST /webhooks/payments`                            | gateway signature                 | Async confirmation of top-ups / lane payments                    | FR-09                                     |
| `POST /lane-events`                                  | lane (mTLS)                       | Vehicle detected: tag, plate, image ref                          | FR-03, 05, 06                             |
| `POST /lanes/:laneId/manual-payments`                | `payment:collect`                 | Assisted payment `{plate, class, method, receivedPesewas}`       | FR-04 · WF-04                             |
| `POST /transactions/:id/void`                        | `payment:collect`                 | Void before confirmation                                         | HE-06                                     |
| `GET /lanes/:laneId/status`                          | `lane:read`                       | Gate, RFID, ANPR, queue                                          | FR-16 · WF-04 strip                       |
| `POST /lanes/:laneId/gate-overrides`                 | `gate:override`                   | `{action: OPEN                                                   | CLOSE, reason, laneClearConfirmed: true}` | FR-14 · WF-06 |
| `GET /exceptions?status=` · `GET /exceptions/:id`    | `exception:read`                  | Exception queue                                                  | FR-12/13                                  |
| `POST /exceptions/:id/settle`                        | `payment:collect`                 | Driver pays now                                                  | WF-05                                     |
| `POST /exceptions/:id/record-unpaid`                 | `payment:collect`                 | Record unpaid drive, open gate, route case                       | WF-05                                     |
| `POST /exceptions/:id/refer`                         | `exception:refer`                 | Export case file to enforcement                                  | UC-12                                     |
| `GET /plazas/:id/lanes`                              | `lane:read`                       | Lane monitor cards                                               | WF-07                                     |
| `GET /lanes/:laneId`                                 | `lane:read`                       | Lane detail, timeline, recent transactions                       | WF-07a                                    |
| `POST /alerts/:id/ack`                               | `lane:read`                       | Acknowledge alert                                                | WF-07                                     |
| `GET /reports/traffic-revenue?from&to&plaza&groupBy` | `report:read`                     | Totals, by day, by class                                         | FR-17 · WF-08                             |
| `GET /reports/traffic-revenue.csv` / `.pdf`          | `report:export`                   | Exports                                                          | WF-08                                     |
| `GET /tariffs`                                       | `tariff:read`                     | Current and scheduled rates                                      | WF-09                                     |
| `POST /tariffs`                                      | `tariff:write`                    | Schedule rate `{vehicleClass, amountPesewas > 0, effectiveFrom}` | FR-18 · HE-12                             |
| `GET /tariffs/history`                               | `tariff:read`                     | Change history                                                   | WF-09                                     |
| `GET/PATCH /admin/drivers/:id` · `/admin/staff/:id`  | `account:manage` / `staff:manage` | Accounts and roles                                               | FR-18                                     |
| `GET /audit-events`                                  | `audit:read`                      | Audit log                                                        | NFR-06                                    |
| `GET /health` · `GET /ready`                         | public                            | Liveness / readiness                                             | NFR-02                                    |

Error shape: `{ "error": { "code": "INSUFFICIENT_BALANCE", "message": "Insufficient balance" } }`. The `message` is the plain-language text the UI shows (HE-05).

## 3. Toll engine (`POST /lane-events`)

Input: `{ eventId, laneId, occurredAt, tagNumber?, plate?, plateConfidence?, imageRef? }`. `eventId` is generated by the lane controller and is the idempotency key.

1. **Deduplicate** on `eventId` — a replay returns the original decision.
2. **Identify** (UC-05/06): tag → vehicle; else plate (confidence ≥ 0.9) → vehicle; else `UNIDENTIFIED`.
3. **Classify** (UC-07): vehicle's registered class; unregistered → class from ANPR/lane default, flagged.
4. **Fare** (UC-08): active `toll_rates` row where `effective_from ≤ occurredAt`, latest first. None → lane default rate + admin alert.
5. **Pay** (UC-09): in one DB transaction, `SELECT … FOR UPDATE` the account, check `balance ≥ amount`, insert `transactions` + `payments(method=RFID_BALANCE, status=APPROVED)`, decrement balance, insert `receipts`, `audit_events`.
6. **Decide gate**: approved → `OPEN`; otherwise create `exceptions` with evidence and still `OPEN` (no-block, UC-12) + alert kiosk.
7. **Notify** (UC-15) after commit, via the outbox table; low-balance alert if balance < threshold (default GH₵ 50.00).

Response to lane: `{ decision: "OPEN", transactionId, receiptId?, exceptionId?, display: { plate, class, amount } }` within the NFR-01 budget.

## 4. Payments and idempotency

- Gateway adapter interface: `authorise({ key, amountPesewas, method, msisdn|cardToken })`, `status(key)`. A mock adapter is used in dev/test.
- Every outbound call uses `Idempotency-Key = payments.idempotency_key` (unique). Retries reuse the key.
- Reusing a top-up `Idempotency-Key` replays the original result only when the account, amount and method match; using the key for another request returns a conflict.
- Timeouts: 8 s for lane card/MoMo, then the transaction becomes `PENDING` → exception path; the webhook may settle it later.
- Webhooks are verified (HMAC signature + timestamp ≤ 5 min) and processed idempotently by `gateway_ref`.
- Top-up credits the account **only** on a verified success webhook or status poll, never on the client's word.

## 5. Background jobs

| Job                          | Schedule    | Does                                                                              |
| ---------------------------- | ----------- | --------------------------------------------------------------------------------- |
| `outbox-dispatcher`          | every 2 s   | Sends notifications, lane pushes                                                  |
| `tariff-propagator`          | every 60 s  | Pushes rates whose `effective_from` is within the next 10 min to lane controllers |
| `exception-escalator`        | hourly      | Grace period expired → violation notice → refer to A8                             |
| `pending-payment-reconciler` | every 5 min | Polls gateway for `PENDING` payments                                              |
| `audit-archiver`             | monthly     | Copies audit partitions > 1 year to cold storage (kept 7 years)                   |

## 6. Configuration (`.env`)

`DATABASE_URL`, `JWT_SECRET`, `JWT_ISSUER`, `PAYMENT_GATEWAY_URL`, `PAYMENT_GATEWAY_KEY`, `PAYMENT_WEBHOOK_SECRET`, `SMS_PROVIDER_KEY`, `LOW_BALANCE_THRESHOLD_PESEWAS=5000`, `CORS_ORIGINS`, `LANE_CA_CERT_PATH`.

## 7. Testing

- Unit: toll engine rules (fare lookup, insufficient balance → exception, replay → same result), money formatting.
- Route: each endpoint, allowed role → 2xx, other role → 403, invalid body → 400.
- Integration: Postgres in Docker; double-submit of the same `Idempotency-Key` creates one payment.
- Safety: lane-controller fault injection — no gate CLOSE without clearance.

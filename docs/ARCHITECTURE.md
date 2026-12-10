# ARCHITECTURE.md — E-TMS system architecture

Source: Part 2 §2 (logical architecture, deployment and failure boundaries), §5 (components), §8 (decisions). Requirements: FR-ETMS-01…18, NFR-ETMS-01…08.

## 1. System context (Level-0)

Eight external entities cross the system boundary (Part 1 Figure 2.1).

```mermaid
flowchart LR
  A1[A1 Driver] -- registration / top-up --> ETMS((E-TMS))
  ETMS -- receipt, low-balance alert --> A1
  A2[A2 Unregistered Driver] -- plate captured --> ETMS
  ETMS -- violation notice --> A2
  A3[A3 Toll Attendant] -- manual payment, gate override --> ETMS
  ETMS -- lane status, exception alert --> A3
  A4[A4 System Administrator] -- tariffs, report request --> ETMS
  ETMS -- reports --> A4
  ETMS -- debit / top-up authorisation --> A5[A5 Payment Gateway]
  A5 --> A6[A6 Bank / Card / MoMo network]
  A7[A7 Lane Hardware: RFID, ANPR, gate] -- tag read, plate image, gate position --> ETMS
  ETMS -- open / close --> A7
  ETMS -- unpaid-drive case file --> A8[A8 Enforcement Agency]
```

## 2. Components

| Component | Code | Responsibility | FR |
|---|---|---|---|
| Driver app | `apps/driver-app` | Register, top up, balance, receipts (WF-01…03) | 01, 02, 10, 15 |
| Lane kiosk | `apps/kiosk` | Assisted payment, exception dialog, gate override (WF-04…06) | 04, 12, 14, 16 |
| Admin console | `apps/admin` | Lane monitor, reports, tariffs & accounts (WF-07…09) | 16, 17, 18 |
| API gateway layer | `services/api/src/server.ts` | AuthN, RBAC, validation, routing, rate limiting | all |
| Identity & accounts | `services/api/src/modules/accounts` | Drivers, accounts, vehicles, staff | 01, 18 |
| Toll engine (lane orchestrator) | `services/api/src/modules/toll` | Identify → classify → fare → pay → receipt → gate | 03, 05–11 |
| Payment adapter | `services/api/src/adapters/payment-gateway.ts` | Gateway calls, idempotency, timeouts | 02, 09 |
| Exception manager | `services/api/src/modules/exceptions` | Evidence, case state, referral to A8 | 12, 13 |
| Notification service | `services/api/src/modules/notifications` | SMS / push / email with opt-out | 15 |
| Reporting | `services/api/src/modules/reports` | Lane status, traffic & revenue aggregates | 16, 17 |
| Tariff service | `services/api/src/modules/tariffs` | Scheduled rates, propagation to lanes | 08, 18 |
| Audit logger | `services/api/src/lib/audit.ts` | Append-only `audit_events` | NFR-06 |
| Lane controller | `services/lane-controller` | Sensor ingest, gate commands, local fail-safe, offline buffer | 05, 06, 11, 14 |

```mermaid
flowchart TB
  subgraph Clients
    D[Driver app]:::c
    K[Lane kiosk]:::c
    AD[Admin console]:::c
  end
  subgraph API[services/api]
    GW[HTTP layer: auth, RBAC, Zod]
    ID[Identity & accounts]
    TE[Toll engine]
    PA[Payment adapter]
    EX[Exception manager]
    NO[Notifications]
    RE[Reporting]
    TA[Tariffs]
    AU[Audit logger]
  end
  LC[services/lane-controller]
  DB[(PostgreSQL)]
  PG[[Payment gateway]]
  EN[[Enforcement export]]
  D & K & AD -->|HTTPS REST| GW
  GW --> ID & TE & EX & RE & TA
  TE --> PA --> PG
  TE --> EX --> EN
  TE --> NO
  LC <-->|mTLS events + commands| TE
  ID & TE & EX & RE & TA & AU --> DB
  TA -->|rate push ≤ 5 min| LC
```

## 3. Main flow — automatic payment (UC-03)

```mermaid
sequenceDiagram
  participant V as Vehicle
  participant LC as Lane controller
  participant TE as Toll engine
  participant PA as Payment adapter
  participant G as Gateway
  V->>LC: enters gantry
  par RFID
    LC->>LC: read tag (UC-05)
  and ANPR
    LC->>LC: capture plate (UC-06)
  end
  LC->>TE: POST /lane-events {tagId, plate, imageRef, laneId, idempotencyKey}
  TE->>TE: identify → classify (UC-07) → fare from active rate (UC-08)
  TE->>PA: debit(transactionId, amount)
  PA->>G: authorise (Idempotency-Key = transactionId)
  alt approved
    G-->>PA: approved
    TE->>TE: receipt (UC-10), notify (UC-15)
    TE-->>LC: OPEN
    LC-->>TE: gate open → vehicle cleared → CLOSE
  else declined / timeout / unidentified
    TE->>TE: exception + evidence (UC-12/13)
    TE-->>LC: OPEN (no-block) + alert kiosk
  end
```

The other sequences (assisted payment, exception, top-up) are in Part 2 §3.2–3.4 and in `docs/BACKEND.md`.

## 4. Deployment and failure boundaries (Part 2 §2.2)

| Node | Runs | On failure |
|---|---|---|
| Lane controller (one per lane, on-site edge PC) | `services/lane-controller` | Gate goes manual/OPEN, kiosk alerted, events buffered locally and replayed with the same idempotency key |
| Application services (cloud or plaza server, ≥ 2 replicas) | `services/api` | Stateless; requests retried by clients; idempotency prevents duplicates |
| Database | PostgreSQL 16 primary + standby, PITR backups | No unconfirmed charge is treated as approved |
| Payment gateway (external) | MoMo / card provider | Timeout or decline → exception path; kiosk can take cash |
| Clients | Driver app, kiosk, admin | Show stale/offline state explicitly ("updated 2 s ago", "Offline") |

## 5. Gate safety

- Gate state machine: `CLOSED → OPENING → OPEN → CLOSING → CLOSED`, plus `FAULT` and `MANUAL`.
- CLOSE is only sent after the loop/presence sensor confirms the vehicle has cleared.
- A command with no position confirmation within 3 s → `FAULT` → force OPEN, alert attendant (WF-06) and admin (WF-07).
- Heartbeat loss between lane controller and API for > 5 s → lane runs in **offline mode**: locally cached tariffs and an allow-list of active tags; all events queued; gate fails OPEN on any doubt.
- Manual override requires: action, reason, lane-clear confirmation, 2-second hold, audit record with badge number.

## 6. Quality attributes → design (NFR allocation)

| NFR | Target (Part 1 v1.1) | Design answer | Verified by |
|---|---|---|---|
| 01 Performance | 95% RFID tag-read→gate signal < 500 ms | Tag allow-list cached at the lane; payment authorised async against prepaid balance (ledger debit, not a gateway round-trip) | k6 load test on `/lane-events` |
| 02 Availability | ≥ 99.9% monthly (lane-critical) | Lane offline mode, 2 API replicas, DB standby | Uptime monitoring |
| 03 Security | TLS 1.3, AES-256 at rest, PCI-DSS aligned | Card data never stored (gateway tokens only) | See `SECURITY.md` |
| 04 Scalability | 3× daily average load | Stateless API, per-lane processing, DB indexes | Load test 16 lanes |
| 05 Usability | Standard kiosk task ≤ 2 min, ≤ 3 interactions | WF-04 three-step flow | Timed usability test (D3) |
| 06 Auditability | 7-year immutable log | `audit_events` append-only + archival | DB permission test |
| 07 Reliability | Zero unsafe closures | §5 gate safety | Fault-injection tests |
| 08 Maintainability | Rate change at all lanes ≤ 5 min | Scheduled rates + push + lane poll every 60 s | Integration test |

**Open issue:** Part 2 used a provisional baseline of 2 s p95 and 99.5% availability because Part 1 had conflicting values. Part 1 v1.1 (Nov 2026) states 500 ms and 99.9%. This repo targets the Part 1 v1.1 values; confirm with the lecturer.

## 7. Architecture decisions

| # | Decision | Why |
|---|---|---|
| ADR-01 | Modular monolith API (one deployable, clear modules) instead of microservices for D3 | Student-scale team; modules can be split later along the same boundaries |
| ADR-02 | Separate lane-controller process at the edge | Gate safety and lane latency must not depend on the network |
| ADR-03 | Prepaid ledger debit for RFID tolls; gateway only for top-ups and lane card/MoMo | Meets < 500 ms; avoids a gateway call per crossing |
| ADR-04 | PostgreSQL + Prisma | Relational integrity for money, mature migrations |
| ADR-05 | Idempotency keys on every money operation | Part 2 §4.1: retries must not double-charge |
| ADR-06 | No-block exception policy | Part 1 UC-12 |
| ADR-07 | TypeScript across apps and services | One language, shared types in `packages/shared` |

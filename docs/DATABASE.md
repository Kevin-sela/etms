# DATABASE.md — physical schema

Engine: PostgreSQL 16. ORM/migrations: Prisma (`services/api/prisma/schema.prisma`). Source: Part 2 §6 (logical ERD + data dictionary), refined for implementation. Diagram: `docs/ERD.md`.

## 1. Conventions

- Tables `snake_case` plural; PK `id uuid default gen_random_uuid()`; FKs `<entity>_id`.
- Money: `numeric(12,2)`; never float. API transports integer **pesewas**.
- Time: `timestamptz`, stored UTC.
- Enums as PostgreSQL enums (listed below).
- Every table has `created_at`; mutable tables also `updated_at`.
- Soft delete is **not** used for financial records; they are immutable after completion (corrections are new rows).

## 2. Changes from the Part 2 data dictionary (and why)

| Part 2 | Here | Reason |
|---|---|---|
| `vehicles.rfid_tag_id UUID` | `rfid_tags` table, `tag_number varchar(20)` unique | Physical tags carry a printed 12-digit number, not a UUID; a tag can be replaced without losing the vehicle |
| `payments.gateway_ref UUID` | `varchar(64)` unique nullable | Provider references are not UUIDs |
| `drivers.contact` | `phone` (unique, E.164) + `email` | Login by phone OTP; email optional for receipts |
| `attendants`, `administrators` | `staff_users` + `role` enum | One auth table; roles drive RBAC (see ACCESS.md) |
| — | `top_ups` | UC-02 needs its own lifecycle (pending → succeeded/failed) |
| — | `idempotency_key` on `payments`, `top_ups`, `lane_events` | Part 2 §4.1 "retrying gateway calls must not double-charge" |
| — | `lane_events` | Raw RFID/ANPR events for replay, latency measurement and evidence |
| — | `alerts`, `outbox` | Lane monitor alerts; reliable notification delivery |
| — | `toll_booths` renamed `plazas` | Matches screens ("Accra–Tema Plaza") |

## 3. Tables

| Table | Key columns | Constraints |
|---|---|---|
| `drivers` | id, full_name, phone, email, created_at | phone unique |
| `accounts` | id, driver_id → drivers, balance numeric(12,2), status `account_status`, low_balance_threshold | 1:1 driver (unique driver_id); `balance >= 0` |
| `vehicles` | id, account_id → accounts **nullable**, plate_number, vehicle_class `vehicle_class`, make_model | plate_number unique; null account = unregistered (A2) |
| `rfid_tags` | id, vehicle_id → vehicles, tag_number, status `tag_status`, activated_at | tag_number unique; one ACTIVE tag per vehicle (partial unique index) |
| `plazas` | id, name, location | — |
| `lanes` | id, plaza_id → plazas, number, lane_type `lane_type`, status `lane_status` | unique (plaza_id, number) |
| `gates` | id, lane_id → lanes, state `gate_state`, last_change_at | lane_id unique (1:1) |
| `toll_rates` | id, vehicle_class, amount numeric(12,2), effective_from, created_by → staff_users | `amount > 0`; unique (vehicle_class, effective_from) |
| `lane_events` | id, lane_id, event_key, tag_number, plate, plate_confidence, image_ref, occurred_at | event_key unique (idempotency) |
| `transactions` | id, vehicle_id nullable, lane_id, rate_id, lane_event_id, amount, status `txn_status`, channel `txn_channel`, attendant_id nullable, occurred_at | `amount >= 0` |
| `payments` | id, transaction_id unique, method `payment_method`, status `payment_status`, amount, idempotency_key unique, gateway_ref unique nullable | 1:1 transaction |
| `receipts` | id, transaction_id unique, number unique (`RC-2026-118204`), issued_at, pdf_ref | — |
| `top_ups` | id, account_id, amount, method, status, idempotency_key unique, gateway_ref unique nullable, completed_at | `amount between 5 and 2000` |
| `exceptions` | id, transaction_id unique nullable, lane_event_id, type `exception_type`, status `exception_status`, case_number unique (`EX-2026-00931`), evidence_ref, grace_until, referred_at | — |
| `disputes` | id, receipt_id, driver_id, reason, status | — |
| `notifications` | id, driver_id, receipt_id nullable, channel `notif_channel`, kind, sent_at, status | — |
| `notification_prefs` | driver_id PK, receipts, low_balance, security, news (booleans) | UC-15 opt-out |
| `staff_users` | id, name, email unique nullable, badge_no unique nullable, role `staff_role`, password_hash, pin_hash, totp_secret_enc, status, assigned_lane_id | email or badge required |
| `sessions` | id, subject_type, subject_id, refresh_hash, device, ip, expires_at, revoked_at | — |
| `alerts` | id, lane_id, severity, message, raised_at, acknowledged_by, acknowledged_at | — |
| `audit_events` | id bigserial, actor_type, actor_id, action, entity_type, entity_id, data jsonb, ip, occurred_at | **append-only** (see §5) |
| `outbox` | id, topic, payload jsonb, available_at, sent_at, attempts | — |

### Enums
`account_status` ACTIVE, SUSPENDED, CLOSED · `vehicle_class` CLASS_1…CLASS_5 (Car/SUV, Minibus/Trotro, Bus/Coach, Light truck, Heavy truck) · `tag_status` PENDING, ACTIVE, BLOCKED, REPLACED · `lane_type` RFID_ONLY, MIXED, ASSISTED · `lane_status` OPEN, CLOSED, MAINTENANCE · `gate_state` CLOSED, OPENING, OPEN, CLOSING, FAULT, MANUAL · `txn_status` PENDING, COMPLETED, VOIDED, EXCEPTION · `txn_channel` AUTOMATIC, ASSISTED · `payment_method` RFID_BALANCE, CASH, CARD, MOMO · `payment_status` PENDING, APPROVED, DECLINED, FAILED · `exception_type` INSUFFICIENT_BALANCE, CARD_DECLINED, TAG_UNREADABLE, PLATE_UNREADABLE, UNREGISTERED_VEHICLE, GATEWAY_TIMEOUT · `exception_status` OPEN, NOTICE_SENT, REFERRED, RESOLVED · `staff_role` ATTENDANT, FINANCE, ADMIN.

## 4. Indexes

- `transactions (lane_id, occurred_at desc)` — lane detail, reports.
- `transactions (occurred_at)` BRIN — reporting by period.
- `exceptions (status, created_at)` — queue.
- `toll_rates (vehicle_class, effective_from desc)` — fare lookup.
- `audit_events (occurred_at)` BRIN, `(entity_type, entity_id)`.
- Partial unique `rfid_tags (vehicle_id) where status = 'ACTIVE'`.

## 5. Integrity and audit rules

- Balance changes only inside a DB transaction that also writes the `transactions`/`payments` or `top_ups` row and the `audit_events` row, with `SELECT … FOR UPDATE` on the account.
- `audit_events`: the app role has `INSERT, SELECT` only; a trigger raises on `UPDATE`/`DELETE`. Monthly partitions; partitions older than 12 months are archived (kept ≥ 7 years, NFR-06).
- Applied migrations are never edited; add a new one.

## 6. Retention

| Data | Kept | Then |
|---|---|---|
| Transactions, payments, receipts, exceptions, audit | 7 years | Archive, then delete per policy |
| Lane event images (evidence) | 90 days, or life of the case if an exception exists | Delete |
| Sessions | 30 days after expiry | Delete |
| Notifications | 1 year | Delete |

## 7. Seed data (`prisma/seed.ts`)

Accra–Tema Plaza with 8 lanes (types as on the lane monitor), tariff classes 1–5 (GH₵ 3.00, 6.00, 10.00, 13.00, 28.40), demo driver Ama Owusu (GR 4521-22, balance GH₵ 46.50), attendant B-1047, admin Esi Mensah. All seed data is fictional.

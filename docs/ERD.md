# ERD.md — entity-relationship diagram

Logical baseline: Part 1 Figure 1.1 (domain class diagram) and Part 2 Figure 6.1 (logical ERD). Physical details and the reasons for each change: `docs/DATABASE.md` §2.

## 1. Core diagram

```mermaid
erDiagram
  drivers ||--|| accounts : owns
  drivers ||--o| notification_prefs : sets
  accounts ||--o{ vehicles : registers
  accounts ||--o{ top_ups : funds
  vehicles ||--o{ rfid_tags : carries
  vehicles ||--o{ transactions : generates
  plazas ||--|{ lanes : contains
  lanes ||--|| gates : controls
  lanes ||--o{ lane_events : records
  lanes ||--o{ transactions : records
  lanes ||--o{ alerts : raises
  toll_rates ||--o{ transactions : prices
  lane_events ||--o| transactions : becomes
  transactions ||--|| payments : "settled by"
  transactions ||--o| receipts : produces
  transactions ||--o| exceptions : "may raise"
  lane_events ||--o| exceptions : evidences
  receipts ||--o{ notifications : triggers
  receipts ||--o{ disputes : "may get"
  staff_users ||--o{ transactions : "assists (assisted lane)"
  staff_users ||--o{ toll_rates : configures
  staff_users }o--o| lanes : "assigned to"

  drivers { uuid id PK
    text full_name
    text phone UK
    text email }
  accounts { uuid id PK
    uuid driver_id FK,UK
    numeric balance
    account_status status }
  vehicles { uuid id PK
    uuid account_id FK "nullable: A2 unregistered"
    text plate_number UK
    vehicle_class vehicle_class }
  rfid_tags { uuid id PK
    uuid vehicle_id FK
    text tag_number UK
    tag_status status }
  plazas { uuid id PK
    text name }
  lanes { uuid id PK
    uuid plaza_id FK
    int number
    lane_type lane_type
    lane_status status }
  gates { uuid id PK
    uuid lane_id FK,UK
    gate_state state }
  toll_rates { uuid id PK
    vehicle_class vehicle_class
    numeric amount
    timestamptz effective_from }
  lane_events { uuid id PK
    uuid lane_id FK
    text event_key UK
    text tag_number
    text plate
    text image_ref }
  transactions { uuid id PK
    uuid vehicle_id FK "nullable"
    uuid lane_id FK
    uuid rate_id FK
    numeric amount
    txn_status status
    timestamptz occurred_at }
  payments { uuid id PK
    uuid transaction_id FK,UK
    payment_method method
    payment_status status
    text idempotency_key UK
    text gateway_ref UK }
  receipts { uuid id PK
    uuid transaction_id FK,UK
    text number UK }
  exceptions { uuid id PK
    uuid transaction_id FK,UK
    text case_number UK
    exception_type type
    exception_status status
    text evidence_ref }
  top_ups { uuid id PK
    uuid account_id FK
    numeric amount
    text idempotency_key UK }
  notifications { uuid id PK
    uuid receipt_id FK
    notif_channel channel }
  staff_users { uuid id PK
    staff_role role
    text badge_no UK
    text email UK }
```

`audit_events`, `sessions` and `outbox` are infrastructure tables; they reference entities by `(entity_type, entity_id)` instead of foreign keys so audit rows survive any later change.

## 2. Cardinalities (from Part 2 §6.1, kept)

| Relationship | Cardinality | Note |
|---|---|---|
| Driver – Account | 1 – 1 | |
| Account – Vehicle | 1 – 0..* | Vehicle's account is **nullable** (A2) |
| Vehicle – Transaction | 1 – 0..* | Transaction's vehicle nullable when unidentified |
| Plaza – Lane | 1 – 1..* | Part 2 "TollBooth" |
| Lane – Gate | 1 – 1 | |
| Lane – Transaction | 1 – 0..* | |
| Transaction – Payment | 1 – 1 | Pending payment row is created before approval |
| Transaction – Receipt | 1 – 0..1 | Only after confirmed payment |
| Transaction – Exception | 1 – 0..1 | |
| TollRate – Transaction | 1 – 0..* | Rate in force at `occurred_at` |
| Receipt – Notification | 1 – 0..* | Opt-out respected |

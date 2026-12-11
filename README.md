# E-TMS — Electronic Toll Booth Management System

Digital toll collection for a Ghanaian toll plaza: RFID/ANPR vehicle identification, automatic billing from a prepaid account, assisted (attendant) lanes, gate control with a fail-safe, exception and violation handling, and an admin console for lanes, reports and tariffs.

CS456 Advanced Systems Analysis and Design · Kelvin Selassie Ofori · 2026/2027 Semester 1

**Live demo (mock data):** [Admin console](https://etms-admin.vercel.app) · [Lane kiosk](https://etms-kiosk.vercel.app) · [Driver web app](https://etms-driver.vercel.app). Admin sign-in uses the demo credentials shown on the sign-in screen.

## Screenshots

**Admin console**: live lane monitor, exceptions queue, scheduled tariffs.

![Lane monitor](docs/screenshots/admin-lane-monitor.png)
![Exceptions and violations](docs/screenshots/admin-exceptions.png)
![Tariffs](docs/screenshots/admin-tariffs.png)

**Lane kiosk**: assisted payment in three steps, and the fail-safe gate override (reason, lane-clear check and a 2-second hold).

![Lane kiosk](docs/screenshots/kiosk-lane.png)
![Gate override](docs/screenshots/kiosk-gate-override.png)

**Driver web app** (React + Vite, responsive: sidebar on desktop, bottom tabs on phones): phone sign-in, prepaid balance, top-up, receipts, paying a toll notice without an account. Screenshots below are from the earlier Expo version:

![Driver app: sign in, home, toll notice](docs/screenshots/driver-app-a.png)
![Driver app: crossings, top-up, account](docs/screenshots/driver-app-b.png)

All screens run on mock data today (see `docs/SCREENS.md`). Photo credits: `designs/IMAGE-CREDITS.md`.

| Deliverable                      | What it holds                                                                                                                | Where it lives in this repo                                                  |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Part 1 – Analysis                | Actors A1–A8, FR-ETMS-01…18, NFR-ETMS-01…08, UC-01…18, activity diagrams, wireframes WF-01…09, heuristic evaluation HE-01…20 | `docs/TRACEABILITY.md`, `docs/DESIGN.md`                                     |
| Part 2 – Architecture & Design   | Logical architecture, sequences, classes, components, ERD, data dictionary                                                   | `docs/ARCHITECTURE.md`, `docs/BACKEND.md`, `docs/DATABASE.md`, `docs/ERD.md` |
| Deliverable 3 – Build & Evaluate | Implemented screens, schema, tests                                                                                           | `apps/`, `services/`, `packages/`                                            |

## Repository layout

```
etms/
├── AGENTS.md                  Rules for AI coding agents (read first)
├── CLAUDE.md                  Claude Code instructions (imports AGENTS.md + MEMORY.md)
├── MEMORY.md                  Durable project memory: decisions, gotchas, open questions
├── SECURITY.md                Security policy, threat model, controls
├── .claude/
│   ├── settings.json          Hook wiring + permission allow/deny lists
│   ├── hooks/                 Guardrails: guard-bash, guard-files, scan-secrets,
│   │                          money-lint, session-start, stop-reminder (+ tests)
│   └── agents/                Subagents: router, planner, researcher, builder, reviewer
├── docs/
│   ├── ARCHITECTURE.md        System context, components, deployment, decisions
│   ├── BACKEND.md             API modules, endpoints, toll engine, idempotency
│   ├── DATABASE.md            Physical schema, constraints, migrations, retention
│   ├── ERD.md                 Entity-relationship diagram (Mermaid) + cardinalities
│   ├── DESIGN.md              UI/UX design system (tokens, patterns, v2.1 surfaces)
│   ├── SCREENS.md             Every screen: route, file, design PNG, states, API
│   ├── FRONTEND.md            How the apps are built; add / wire a screen
│   ├── ACCESS.md              Roles, permissions (RBAC) and authentication
│   └── TRACEABILITY.md        FR/NFR → UC → WF → component → table → test
├── apps/
│   ├── driver-app/            A1 Driver web app (React + Vite, responsive)
│   ├── kiosk/                 A3 Toll attendant lane kiosk (React + Vite)
│   └── admin/                 A4 System administrator console (React + Vite)
├── services/
│   ├── api/                   REST API (Fastify + Prisma + PostgreSQL)
│   └── lane-controller/       Lane hardware adapter + simulator (RFID, ANPR, gate)
├── packages/
│   ├── shared/                Shared types, enums, money/date/phone formatting, tokens
│   └── web-ui/                Kiosk + admin components and styles.css (tokens as CSS vars)
├── designs/                   PNG designs (v2) + image credits
├── docker-compose.yml         PostgreSQL + API + lane simulator for local dev
└── .github/workflows/ci.yml   Lint, typecheck, test
```

## Quick start

```bash
cp .env.example .env
docker compose up -d db            # PostgreSQL 16 on :5432
pnpm install
pnpm --filter @etms/api prisma:migrate
pnpm --filter @etms/api prisma:seed
pnpm dev                           # kiosk :5173 and admin :5174 (desktop web apps)
pnpm dev:api                       # API :4000 (requires .env and database)
pnpm --filter @etms/lane-controller sim   # simulated vehicles on Lane 4
```

Requirements: Node 20+, pnpm 9+, Docker.

## Status

Demo credentials for the Admin console and toll attendant are in [`docs/DEMO.md`](docs/DEMO.md).

**Screens: built on mock data** (kiosk, admin, driver app) — see `docs/SCREENS.md`. Endpoints and schema are stubbed to match the Part 1 and Part 2 designs; business logic marked `TODO(D3)` and screen wiring marked `TODO(api)` are to be built and verified in Deliverable 3.

Run the screens without the API:

```bash
pnpm --filter @etms/kiosk dev        # http://localhost:5173  (/, /lane, /lane/exception, /lane/override)
pnpm --filter @etms/admin dev        # http://localhost:5174  (/sign-in, /lanes, /exceptions, /reports, /accounts, /audit)
pnpm --filter @etms/driver-app dev   # http://localhost:5175
```

UI designs: `designs/v2/*.png` (exported from the "E-TMS UI Screens" canvas, page V2). Index: `designs/README.md`. Screen spec: `docs/SCREENS.md`. Frontend how-to: `docs/FRONTEND.md`.

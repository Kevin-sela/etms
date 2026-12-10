# AGENTS.md — rules for AI coding agents working on E-TMS

Read this file before changing anything. It applies to every agent (Claude, Copilot, Cursor, Codex…) and to humans who want to work the same way.

## 1. Read before you code

| If you touch… | Read first |
|---|---|
| Anything | `README.md`, this file |
| `services/api/**` | `docs/BACKEND.md`, `docs/DATABASE.md`, `docs/ACCESS.md` |
| `services/api/prisma/**` | `docs/DATABASE.md`, `docs/ERD.md` |
| `services/lane-controller/**` | `docs/ARCHITECTURE.md` §Gate safety, `SECURITY.md` |
| `apps/**`, `packages/web-ui/**` | `docs/DESIGN.md`, `docs/SCREENS.md`, `docs/FRONTEND.md`, the PNG in `designs/v2/` |
| Auth, roles, audit | `docs/ACCESS.md`, `SECURITY.md` |

## 2. Non-negotiable rules (these come from the requirements)

1. **Gate fail-safe (NFR-ETMS-07).** On any software, sensor or communication fault the gate goes to manual/OPEN. Never write code that closes a gate without a clearance confirmation from the lane hardware. Never remove the lane-clear check or hold-to-confirm from a gate override (HE-11, severity 4).
2. **No double charge.** Every payment call carries an idempotency key (`transactionId` for tolls, `topUpId` for top-ups). Retrying a gateway call must never create a second debit. An unconfirmed charge is never treated as approved.
3. **No-block policy (UC-12).** If payment fails or the vehicle cannot be identified, the gate opens, an exception with evidence is recorded, and the case follows the exception path. Do not block the lane in code.
4. **Money is decimal.** Use `Prisma.Decimal` / `numeric(12,2)` and integer pesewas in transit. Never use JS floats for amounts. Display as `GH₵ 0.00` via `packages/shared` `formatMoney`.
5. **Audit everything that matters (NFR-ETMS-06).** Every transaction, exception, gate override, tariff change and account/role change writes an `audit_events` row in the same DB transaction. Audit rows are append-only: no UPDATE, no DELETE.
6. **Least privilege.** Every route declares its permission (`requirePermission('tariff:write')`). A route without a permission check fails review. See `docs/ACCESS.md`.
7. **No secrets in the repo.** Use `.env` (git-ignored) and `.env.example` with placeholders only. Never log card numbers, full phone numbers, tokens or passwords; mask as `024 ••• 4521`.
8. **Tariff changes are scheduled, never instant** (`effective_from`), must be > 0.00, and must reach every lane within 5 minutes (NFR-ETMS-08).

## 3. Traceability

Every PR and commit references the IDs it implements, e.g. `feat(api): manual payment endpoint [FR-ETMS-04, UC-04, WF-04]`. When you add a screen, endpoint, table or test, add its row to `docs/TRACEABILITY.md`. Do not invent new FR/NFR IDs; propose them in the PR description.

## 4. Conventions

- TypeScript strict everywhere. ESM. Node 20.
- API: Fastify + Zod validation on every request body and query. Errors return `{ error: { code, message } }` with plain-language messages (HE-05: no raw codes shown to users).
- DB: Prisma migrations only (`pnpm --filter @etms/api prisma:migrate`). Never edit an applied migration. snake_case tables/columns, UUID primary keys.
- UI: follow `docs/DESIGN.md` tokens (web: CSS variables in `packages/web-ui/src/styles.css`; driver: `apps/driver-app/src/ui/theme.ts`). Screens run on `mocks.ts` until wired — never invent API shapes; mark gaps `TODO(api)`. One primary (blue) action per screen, labelled verb + result. Status never by colour alone: icon + word (OK, FAULT, WARNING, CLOSED). Touch targets ≥ 44 px, kiosk ≥ 56 px.
- Dates: store UTC `timestamptz`; display Africa/Accra as `14 Nov 2026, 07:42`.
- Tests: Vitest. New business rule → unit test. New endpoint → route test incl. a 403 case.

## 5. Definition of done

- [ ] `pnpm lint && pnpm typecheck && pnpm test` pass
- [ ] Permissions declared and tested (allowed + forbidden)
- [ ] Audit event written where rule 5 applies
- [ ] `docs/TRACEABILITY.md` updated
- [ ] Relevant doc in `docs/` updated if behaviour changed
- [ ] No secrets, no PII in logs

## 6. Commands

```bash
pnpm dev            # all apps + api
pnpm test           # all tests
pnpm typecheck
pnpm lint
pnpm --filter @etms/api prisma:migrate
pnpm --filter @etms/api prisma:seed
pnpm --filter @etms/lane-controller sim
```

## 7. Ask a human before you

- change a requirement, NFR target or tariff rule;
- touch gate-control logic or the fail-safe;
- add a dependency that handles payments, crypto or auth;
- delete data, migrations or audit records.

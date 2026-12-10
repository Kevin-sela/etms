# SECURITY.md — E-TMS security

## Reporting a vulnerability

Email the maintainer (Kelvin Selassie Ofori) with steps to reproduce. Do not open a public issue for security problems. This is a student project; there is no bug bounty.

## 1. Assets and threats

| Asset | Threat | Control |
|---|---|---|
| Account balances, payments | Double charge, replayed requests, tampered amounts | Idempotency keys; server-side fare calculation only; amounts never accepted from clients for tolls; DB transactions with row locks |
| Payment credentials | Card data theft | No card data stored or logged — gateway tokens only (PCI-DSS SAQ-A scope); MoMo approvals happen on the payer's phone |
| Gate control | Unsafe closure, malicious open/close | Lane mTLS; gate commands only from the toll engine or an authorised override; local fail-safe (NFR-07); override needs reason + lane-clear + hold + audit |
| Driver PII (name, phone, plate, location history) | Leak, profiling | Minimum data; masking in UI/logs; access by `driver_id` from token only; retention limits (DATABASE.md §6) |
| ANPR images | Misuse as surveillance | Kept 90 days unless evidence for a case; access logged |
| Audit log | Tampering to hide fraud | Append-only role + trigger; monthly archived partitions; 7-year retention |
| Staff accounts | Credential stuffing, insider fraud | TOTP for admins/finance, lockout, separation of duties, every action audited |
| Webhooks | Forged payment confirmations | HMAC signature + timestamp window + idempotent processing by `gateway_ref` |

Ghana context: handle personal data in line with the Data Protection Act, 2012 (Act 843); confirm hosting and data-residency choices with the course lead.

## 2. Controls checklist (NFR-ETMS-03)

- [ ] TLS 1.3 everywhere external; HSTS on web apps; mTLS lane ↔ API.
- [ ] AES-256 encryption at rest (managed disk/DB encryption); TOTP secrets encrypted with a KMS key.
- [ ] Passwords: Argon2id. PINs: Argon2id + per-device rate limit.
- [ ] Input validation with Zod on every route; reject unknown fields.
- [ ] Rate limiting: OTP send 3/10 min per phone; login 5/15 min per account; API 100 req/min per token (lane routes exempt but mTLS-bound).
- [ ] Security headers (CSP, frame-ancestors none, no-sniff).
- [ ] Secrets only in environment/secret manager; `.env` git-ignored; secret scanning in CI and in the Claude hook `scan-secrets`.
- [ ] Dependency audit (`pnpm audit`) and lockfile in CI.
- [ ] Logs: structured JSON, no tokens, no full phone numbers, no PINs, no card data.
- [ ] Backups encrypted, restore tested each term.

## 3. Secure development rules

See `AGENTS.md` §2. Hooks in `.claude/hooks/` block common mistakes by AI agents: destructive shell commands, edits to `.env` and applied migrations, gate-safety edits without approval, and committed secrets.

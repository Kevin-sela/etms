# CLAUDE.md — instructions for Claude Code in this repo

@AGENTS.md
@MEMORY.md

You are working on **E-TMS**, the Electronic Toll Booth Management System (CS456, Kelvin Selassie Ofori). `AGENTS.md` holds the rules every agent follows; this file adds what is specific to Claude Code.

## How to work here

1. **Route first.** For anything bigger than a one-file fix, use the `router` subagent (`.claude/agents/router.md`) to decide the path: `planner` → `researcher` (if facts are missing) → `builder` → `reviewer`.
2. **Plan before code** for new features: the planner writes a short plan with the FR/UC/WF IDs, files to touch and tests to add. Show it before building when the change touches money, auth, gates or the schema.
3. **Read the doc for the area** (table in AGENTS.md §1) before editing.
4. **Small diffs.** One concern per change. Keep the traceability row in `docs/TRACEABILITY.md` current.
5. **Finish with the reviewer** subagent on any change to `services/**` or `prisma/**`.
6. **Update MEMORY.md** when you learn a durable fact (a decision, a gotcha, a command that works). Do not store secrets or personal data there.

## Hooks (guardrails) — `.claude/hooks/`

Configured in `.claude/settings.json`. They run automatically; do not try to bypass them.

| Hook | Event | Does |
|---|---|---|
| `guard-bash.mjs` | PreToolUse · Bash | Blocks destructive or risky shell: `rm -rf` outside `node_modules`/`dist`, `git push --force`, `prisma migrate reset`, `DROP`/`TRUNCATE`/`DELETE` on `audit_events`, piping curl to a shell, printing `.env` |
| `guard-files.mjs` | PreToolUse · Edit/Write | Blocks edits to `.env*`, applied migration SQL, `.claude/hooks/**`; requires `ETMS_ALLOW_SAFETY_EDIT=1` for `services/lane-controller/src/safety.ts` |
| `scan-secrets.mjs` | PostToolUse · Edit/Write | Rejects files that look like they contain keys, tokens or passwords |
| `money-lint.mjs` | PostToolUse · Edit/Write | Flags `parseFloat`/`Number()`/float maths on amount fields in `services/**` |
| `session-start.mjs` | SessionStart | Prints the key rules and the latest MEMORY.md entries into context |
| `stop-reminder.mjs` | Stop | Reminds you to update TRACEABILITY.md and run tests if source changed |

If a hook blocks you, read its message, fix the cause, or ask the human. Never edit hook files to get past them.

## Commands

```bash
pnpm install
pnpm dev
pnpm test
pnpm typecheck
pnpm lint
pnpm --filter @etms/api prisma:migrate
pnpm --filter @etms/lane-controller sim
```

#!/usr/bin/env node
// SessionStart — put the key rules and recent memory into Claude's context.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const mem = join(root, 'MEMORY.md');
let recent = '';
if (existsSync(mem)) {
  const text = readFileSync(mem, 'utf8');
  const dated = text.split('\n').filter((l) => /^- \d{4}-\d{2}-\d{2}/.test(l));
  recent = dated.slice(0, 8).join('\n');
}

process.stdout.write(`E-TMS session rules (from AGENTS.md):
- Gate fails OPEN; never CLOSE without clearance (NFR-07).
- Idempotency key on every money operation; no double charge.
- Money = integer pesewas / numeric(12,2); never floats.
- Every route: Zod + requirePermission; audit_events for money, exceptions, overrides, tariffs, roles.
- Trace IDs (FR/UC/WF) in commits; update docs/TRACEABILITY.md.
- Route bigger tasks through the router subagent.

Recent MEMORY.md entries:
${recent || '(none)'}
`);
process.exit(0);

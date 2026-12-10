#!/usr/bin/env node
// PreToolUse · Edit|Write|MultiEdit — protect files agents must not change.
import { existsSync } from 'node:fs';
import { readInput, block, allow, relPath } from './lib.mjs';

const { tool_input: input = {}, cwd } = readInput();
const abs = input.file_path || input.path || '';
const p = relPath(abs, cwd);

if (/(^|\/)\.env(\.(?!example$)[^/]+)?$/.test(p)) {
  block(`${p} holds secrets and is git-ignored. Change .env.example (placeholders only) and tell the human what to set.`);
}

if (/^\.claude\/hooks\//.test(p) || p === '.claude/settings.json') {
  block(`${p} configures the guardrails. Only a human edits hooks and their settings.`);
}

// Applied migrations are immutable: block edits to an existing migration.sql.
if (/prisma\/migrations\/[^/]+\/migration\.sql$/.test(p) && existsSync(abs)) {
  block(`${p} is an applied migration. Create a new migration with \`pnpm --filter @etms/api prisma:migrate --name <change>\`.`);
}

// Gate fail-safe logic (NFR-ETMS-07) needs explicit human approval.
if (/services\/lane-controller\/src\/safety\.ts$/.test(p) && process.env.ETMS_ALLOW_SAFETY_EDIT !== '1') {
  block(`${p} holds the gate fail-safe (NFR-ETMS-07). Ask the human; they can allow it for one session with ETMS_ALLOW_SAFETY_EDIT=1.`);
}

allow();

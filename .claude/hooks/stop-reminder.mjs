#!/usr/bin/env node
// Stop — if source changed but TRACEABILITY.md did not, remind (once) before finishing.
import { execSync } from 'node:child_process';
import { readInput } from './lib.mjs';

const input = readInput();
if (input.stop_hook_active) process.exit(0); // never loop

let changed = [];
try {
  changed = execSync('git status --porcelain', { encoding: 'utf8' })
    .split('\n').map((l) => l.slice(3).trim()).filter(Boolean);
} catch {
  process.exit(0); // not a git repo yet
}

const src = changed.filter((f) => /^(services|apps|packages)\//.test(f) && !/\.test\./.test(f));
const traced = changed.includes('docs/TRACEABILITY.md');
if (src.length && !traced) {
  process.stderr.write(`[E-TMS] You changed ${src.length} source file(s) but not docs/TRACEABILITY.md. ` +
    `Update the matching row(s), run \`pnpm typecheck && pnpm test\`, then finish.\n`);
  process.exit(2);
}
process.exit(0);

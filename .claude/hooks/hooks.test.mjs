// Run: node .claude/hooks/hooks.test.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const dir = dirname(fileURLToPath(import.meta.url));
const run = (hook, payload, env = {}) =>
  spawnSync('node', [join(dir, hook)], { input: JSON.stringify(payload), env: { ...process.env, ...env, CLAUDE_PROJECT_DIR: '/repo' } }).status;

const cases = [
  ['guard-bash.mjs', { tool_input: { command: 'pnpm test' } }, 0],
  ['guard-bash.mjs', { tool_input: { command: 'rm -rf node_modules' } }, 0],
  ['guard-bash.mjs', { tool_input: { command: 'rm -rf services' } }, 2],
  ['guard-bash.mjs', { tool_input: { command: 'npx prisma migrate reset' } }, 2],
  ['guard-bash.mjs', { tool_input: { command: 'git push --force origin main' } }, 2],
  ['guard-bash.mjs', { tool_input: { command: 'psql -c "DELETE FROM audit_events"' } }, 2],
  ['guard-bash.mjs', { tool_input: { command: 'cat .env' } }, 2],
  ['guard-bash.mjs', { tool_input: { command: 'cat .env.example' } }, 0],
  ['guard-files.mjs', { tool_input: { file_path: '/repo/.env' } }, 2],
  ['guard-files.mjs', { tool_input: { file_path: '/repo/.env.example' } }, 0],
  ['guard-files.mjs', { tool_input: { file_path: '/repo/.claude/hooks/guard-bash.mjs' } }, 2],
  ['guard-files.mjs', { tool_input: { file_path: '/repo/services/lane-controller/src/safety.ts' } }, 2],
  ['guard-files.mjs', { tool_input: { file_path: '/repo/services/lane-controller/src/safety.ts' } }, 0, { ETMS_ALLOW_SAFETY_EDIT: '1' }],
  ['guard-files.mjs', { tool_input: { file_path: '/repo/services/api/src/server.ts' } }, 0],
  ['scan-secrets.mjs', { tool_input: { file_path: '/repo/services/api/src/x.ts', content: 'const apiKey = "sk_live_abcdefghijklmnop1234"' } }, 2],
  ['scan-secrets.mjs', { tool_input: { file_path: '/repo/services/api/src/x.ts', content: 'const key = process.env.PAYMENT_GATEWAY_KEY' } }, 0],
  ['money-lint.mjs', { tool_input: { file_path: '/repo/services/api/src/toll.ts', content: 'const amount = parseFloat(req.body.amount)' } }, 2],
  ['money-lint.mjs', { tool_input: { file_path: '/repo/services/api/src/toll.ts', content: 'const amount = toPesewas(input)' } }, 0]
];

let failed = 0;
for (const [hook, payload, expected, env] of cases) {
  const got = run(hook, payload, env);
  const ok = got === expected;
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${hook} ${JSON.stringify(payload.tool_input).slice(0, 70)} → ${got} (want ${expected})`);
}
console.log(failed ? `${failed} failed` : `all ${cases.length} passed`);
process.exit(failed ? 1 : 0);

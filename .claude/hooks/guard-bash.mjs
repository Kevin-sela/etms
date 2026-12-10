#!/usr/bin/env node
// PreToolUse · Bash — block destructive or risky shell commands.
import { readInput, block, allow } from './lib.mjs';

const { tool_input: input = {} } = readInput();
const cmd = String(input.command || '');

const rules = [
  { re: /\brm\s+(-[a-z]*r[a-z]*f|-[a-z]*f[a-z]*r)\b(?![^;&|]*\b(node_modules|dist|build|coverage|\.turbo|tmp)\b)/i,
    why: 'Recursive force delete outside node_modules/dist/build/coverage. Delete specific files, or ask the human.' },
  { re: /\bgit\s+push\b[^;&|]*(--force\b|-f\b|--force-with-lease\b)/i,
    why: 'Force push rewrites shared history. Open a PR instead.' },
  { re: /\bgit\s+(reset\s+--hard|clean\s+-[a-z]*f)/i,
    why: 'Discards work irreversibly. Ask the human first.' },
  { re: /\bprisma\s+migrate\s+reset\b|\bprisma\s+db\s+push\b[^;&|]*--accept-data-loss/i,
    why: 'Drops database data. Use `prisma migrate dev` with a new migration.' },
  { re: /\b(drop|truncate)\s+table\b|\bdrop\s+(database|schema)\b/i,
    why: 'DROP/TRUNCATE is not allowed from an agent. Write a reviewed migration.' },
  { re: /\b(update|delete\s+from)\s+"?audit_events"?/i,
    why: 'audit_events is append-only (NFR-ETMS-06).' },
  { re: /(curl|wget)[^|;&]*\|\s*(ba|z)?sh\b/i,
    why: 'Piping a download into a shell runs unreviewed code.' },
  { re: /\b(cat|less|more|head|tail|bat|type)\s+[^;&|]*\.env(?!\.example)(\.[a-z]+)?\b/i,
    why: 'Printing .env exposes secrets. Read .env.example instead.' },
  { re: /\b(printenv|env)\b\s*($|[;&|])/,
    why: 'Dumping the environment can leak secrets.' },
  { re: /\bnpm\s+publish\b|\bpnpm\s+publish\b/i,
    why: 'Publishing packages is not part of this project.' },
  { re: /\bchmod\s+-R\s+777\b/,
    why: 'World-writable permissions are unsafe.' }
];

for (const r of rules) {
  if (r.re.test(cmd)) block(`Blocked command: ${r.why}\nCommand: ${cmd}`);
}
allow();

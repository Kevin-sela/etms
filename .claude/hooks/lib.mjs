// Shared helpers for E-TMS Claude Code hooks.
// Hooks receive a JSON payload on stdin. Exit code 2 blocks (PreToolUse) or
// feeds the stderr message back to Claude (PostToolUse/Stop). Exit 0 = allow.
import { readFileSync } from 'node:fs';

export function readInput() {
  try {
    const raw = readFileSync(0, 'utf8');
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function block(message) {
  process.stderr.write(`[E-TMS guardrail] ${message}\n`);
  process.exit(2);
}

export function allow(message) {
  if (message) process.stdout.write(message + '\n');
  process.exit(0);
}

export function relPath(p, cwd = process.cwd()) {
  if (!p) return '';
  const norm = p.replace(/\\/g, '/');
  const base = (process.env.CLAUDE_PROJECT_DIR || cwd).replace(/\\/g, '/').replace(/\/$/, '');
  return norm.startsWith(base + '/') ? norm.slice(base.length + 1) : norm;
}

/** Text that a Write/Edit/MultiEdit call puts into the file. */
export function newText(toolInput = {}) {
  if (typeof toolInput.content === 'string') return toolInput.content;
  if (typeof toolInput.new_string === 'string') return toolInput.new_string;
  if (Array.isArray(toolInput.edits)) return toolInput.edits.map((e) => e.new_string || '').join('\n');
  return '';
}

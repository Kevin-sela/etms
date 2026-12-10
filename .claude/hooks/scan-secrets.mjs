#!/usr/bin/env node
// PostToolUse · Edit|Write|MultiEdit — reject content that looks like a secret.
import { readInput, block, allow, relPath, newText } from './lib.mjs';

const { tool_input: input = {}, cwd } = readInput();
const p = relPath(input.file_path || '', cwd);
if (/\.env\.example$|\.md$|\.claude\/hooks\//.test(p)) allow();

const text = newText(input);
const patterns = [
  [/-----BEGIN (RSA |EC |OPENSSH |)PRIVATE KEY-----/, 'private key'],
  [/\bAKIA[0-9A-Z]{16}\b/, 'AWS access key'],
  [/\bsk_(live|test)_[0-9a-zA-Z]{16,}\b/, 'payment secret key'],
  [/\bgh[pousr]_[0-9A-Za-z]{30,}\b/, 'GitHub token'],
  [/\bxox[baprs]-[0-9A-Za-z-]{10,}\b/, 'Slack token'],
  [/\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/, 'JWT'],
  [/postgres(ql)?:\/\/[^:\s'"]+:(?!password|postgres|etms|\$\{)[^@\s'"]{6,}@/i, 'database URL with a real password'],
  [/\b(api[_-]?key|secret|password|passwd|token)\b\s*[:=]\s*['"][^'"\s]{12,}['"]/i, 'hard-coded credential'],
  [/\b(4\d{3}|5[1-5]\d{2})[ -]?\d{4}[ -]?\d{4}[ -]?\d{4}\b/, 'card number']
];

for (const [re, what] of patterns) {
  if (re.test(text)) {
    block(`${p} looks like it contains a ${what}. Remove it, load it from config/.env, and rotate it if it was real.`);
  }
}
allow();

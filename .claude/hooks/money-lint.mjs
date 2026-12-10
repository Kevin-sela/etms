#!/usr/bin/env node
// PostToolUse · Edit|Write|MultiEdit — flag float maths on money in services/**.
import { readInput, block, allow, relPath, newText } from './lib.mjs';

const { tool_input: input = {}, cwd } = readInput();
const p = relPath(input.file_path || '', cwd);
if (!/^services\/.*\.(ts|tsx|js|mjs)$/.test(p) || /\.test\.|__tests__/.test(p)) allow();

const lines = newText(input).split('\n');
const money = /(amount|balance|fare|toll|price|rate|change|total|pesewas|cedi)/i;
const floaty = /(parseFloat\(|Number\(|toFixed\(|\*\s*0?\.\d|\/\s*100\b(?!n))/;
const hits = lines
  .map((l, i) => ({ l, i: i + 1 }))
  .filter(({ l }) => money.test(l) && floaty.test(l) && !/formatMoney|toPesewas|fromPesewas|money-lint:ignore/.test(l));

if (hits.length) {
  block(`${p}: possible float maths on money (AGENTS.md §2.4). Use integer pesewas and helpers from @etms/shared (toPesewas, formatMoney) or Prisma.Decimal.\n` +
    hits.slice(0, 5).map((h) => `  line ~${h.i}: ${h.l.trim()}`).join('\n') +
    `\nIf this line is intentional, add the comment "money-lint:ignore" with a reason.`);
}
allow();

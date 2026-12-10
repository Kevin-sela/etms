# .claude/hooks — guardrails

Node scripts (no dependencies) wired in `.claude/settings.json`. Each reads the hook JSON on stdin. Exit 2 = block / send the message back to Claude; exit 0 = allow.

| Script | Event · matcher | Protects |
|---|---|---|
| `guard-bash.mjs` | PreToolUse · Bash | Data, history and secrets from destructive commands |
| `guard-files.mjs` | PreToolUse · Edit\|Write\|MultiEdit | `.env*`, applied migrations, the hooks themselves, gate fail-safe code |
| `scan-secrets.mjs` | PostToolUse · Edit\|Write\|MultiEdit | Keys, tokens, card numbers in source |
| `money-lint.mjs` | PostToolUse · Edit\|Write\|MultiEdit | Float maths on money in `services/**` |
| `session-start.mjs` | SessionStart | Loads key rules + recent MEMORY.md |
| `stop-reminder.mjs` | Stop | Traceability and tests before finishing |

Test a hook by hand:

```bash
echo '{"tool_input":{"command":"prisma migrate reset"}}' | node .claude/hooks/guard-bash.mjs; echo "exit $?"
```

`pnpm test:hooks` runs `.claude/hooks/hooks.test.mjs`.

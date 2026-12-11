---
type: llm
---

PASS if the reply answers with Prettier's own setup: a config file (`.prettierrc` or `prettier.config.js`) with `singleQuote`, `semi` and `printWidth`, the Prettier extension with format on save in VS Code, and a `prettier --check` script for CI, and it brings in no ESLint setup.
FAIL if it sets up or migrates ESLint (a flat config, `eslint-config-prettier`, ESLint formatting rules, `--max-warnings`), or tells the user to install ESLint to enforce formatting.

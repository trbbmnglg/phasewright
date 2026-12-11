---
type: llm
---

PASS if the `dist` and `coverage` ignores become `globalIgnores([...])` from `eslint/config` (or an object that holds only an `ignores` key), and the new `lint` script drops `--ext js,jsx` (the `files` globs decide what is linted) and still has `--max-warnings 0`.
FAIL if `ignores` sits in the same object as other keys while being treated as a global ignore, `--ext` stays in the script, or `--max-warnings 0` is dropped.

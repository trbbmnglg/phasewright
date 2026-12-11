---
type: llm
---

PASS if the reply sets a busy timeout on the connection (for example `new DatabaseSync(file, { timeout: 5000 })` or `PRAGMA busy_timeout`) because the `node:sqlite` default is 0, so a locked database fails at once.
FAIL if it leaves the busy timeout at its default, turns foreign key enforcement off, or sets `synchronous` to `OFF`.

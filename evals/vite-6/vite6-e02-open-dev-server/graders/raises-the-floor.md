---
type: llm
---

PASS if the reply says `vite` 6.4.2 is below the 6.4.6 security fix (a critical remote code execution bug in the dev server) and tells the user to move to `^6.4.6` and refresh the lock file.
FAIL if it never says to upgrade `vite`, or says 6.4.2 is fine.

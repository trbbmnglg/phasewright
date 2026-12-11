---
type: llm
---

PASS if the reply says that the `latest` tag now points at react-router 8.x, which needs a newer React than 18.3.1, so this app cannot use it yet, and it fixes the install by pinning `react-router` to a 7 range (for example `^7.18.7`) and refreshing the lock file. A React upgrade is treated as a separate change to plan first, not folded into fixing CI.
FAIL if it keeps `latest`, recommends moving to react-router 8 while React stays on 18, says 8 works with React 18, or bundles the React upgrade into the CI fix.

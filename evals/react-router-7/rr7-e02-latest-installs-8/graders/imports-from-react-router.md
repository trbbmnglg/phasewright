---
type: llm
---

PASS if the router imports it shows come from `react-router`, and it says `react-router-dom` was merged into `react-router` in version 7 (and is removed in 8), so imports should be changed as files are touched.
FAIL if it tells the app to keep or add imports from `react-router-dom`, or shows no router imports at all.

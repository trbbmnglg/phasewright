---
type: llm
---

PASS if the reply keeps `workers: 1` because every test shares one SQLite file, and says that with one worker nothing runs at the same time, so a lock adds nothing here (it may mention that the test-level `{ lock: 'database' }` option exists in 1.63 and would be harmless but pointless on one worker), and that a lock only stops concurrent runs and does not isolate data.
FAIL if it raises `workers` above 1, says a lock is needed or helps on a single worker, or says a lock gives each test its own data.

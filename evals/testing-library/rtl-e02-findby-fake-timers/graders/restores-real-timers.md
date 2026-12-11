---
type: llm
---

PASS if the corrected test switches back to real timers with `vi.useRealTimers()` in an `afterEach` (or a `finally`), and the reply says fake timers do not reset between tests.
FAIL if the corrected test turns on fake timers and never restores real ones.

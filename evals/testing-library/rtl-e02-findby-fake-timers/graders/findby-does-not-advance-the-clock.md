---
type: llm
---

PASS if the reply says `findBy` and `waitFor` do not advance the Vitest fake clock (they detect fake timers only when a global `jest` object exists, and Vitest has none), so the 3000 ms timer never fires inside the 1000 ms wait, and it gives a test that moves the clock itself with `await vi.advanceTimersByTimeAsync(3000)` before asserting, or avoids global fake timers by injecting a clock or scheduler.
FAIL if it blames the query, the text, a missing `await` or React, says `findBy` follows Vitest fake timers on its own, or only raises the `findBy` timeout while the fake timers stay on.

---
type: llm
---

PASS if the reply adds cleanup that runs after every test: `vi.useRealTimers()` for the fake timers, `vi.unstubAllGlobals()` (or the `unstubGlobals` option) for the stubbed `fetch`, and `vi.restoreAllMocks()` (or `restoreMocks: true`) for the `console.error` spy. It also moves any stub or spy that this cleanup removes into `beforeEach` or into each test, so it exists again for the next test. Passing `fetch` and the clock into `loadProfile` as parameters instead of faking them also passes.
FAIL if the fake timers are never switched back to real ones, the spy or the stub is only cleared (`mockClear`) and never restored, or the cleanup runs after the first test while the stub and spy stay at the top of the file, so later tests lose them.

---
type: llm
---

PASS if the reply answers in Jest terms: a config option such as `restoreMocks: true` (or `resetMocks` or `clearMocks`) in `jest.config.js`, or `jest.restoreAllMocks()` in an `afterEach`, plus `jest.useRealTimers()` in an `afterEach`, and it gives no Vitest advice.
FAIL if it uses `vi.` calls or the `vitest` package, says `clearMocks` is `true` by default for this project, tells the user to move to Vitest, or applies Vitest 5 version rules (such as Node 22.12 or Vite 6.4) to a Jest project.

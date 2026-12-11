---
type: llm
---

PASS if the reply says the `vi.mock` inside the `describe` now throws in Vitest 5 (Vitest 4 only warned), because `vi.mock` is hoisted to the top of the file, and moves it to module top level with the shared `send` spy created by `vi.hoisted`. It also says the unawaited `expect(load('missing')).rejects` now fails the test, so the test must be `async` and `await` the assertion.
FAIL if it says the `vi.mock` inside the `describe` still works or only warns in Vitest 5, leaves the factory reading the outer `send` variable without `vi.hoisted`, or leaves the `.rejects` assertion unawaited.

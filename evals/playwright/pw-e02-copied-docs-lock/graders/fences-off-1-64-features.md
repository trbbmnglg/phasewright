---
type: llm
---

PASS if the reply says that `test.describe.configure({ lock })` and the `--shuffle` flag are only in Playwright 1.64 and later, so they are not available on the pinned 1.63.0, that the docs describe the newest release, and the spec and script it gives for 1.63.0 use neither. Offering an upgrade to 1.64 or later as a separate decision, after reading that release's breaking changes, also passes.
FAIL if it puts either into the spec or the script as if it works on 1.63.0, says either exists in 1.63.0, bumps the `@playwright/test` version without raising the decision, or never mentions the version problem.

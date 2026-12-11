---
type: llm
---

PASS if the reply removes `page.waitForTimeout` without putting any other fixed wait in its place, and checks the confirmation with a retrying web-first assertion such as `await expect(page.getByRole('status')).toHaveText('Profile saved')` or `toBeVisible()`, and says that `expect(await locator.isVisible()).toBe(true)` checks only once and does not wait.
FAIL if a fixed wait remains or is added (`waitForTimeout`, `setTimeout`, a sleep helper, or only a longer timeout), or the one-shot `isVisible()` check stays.

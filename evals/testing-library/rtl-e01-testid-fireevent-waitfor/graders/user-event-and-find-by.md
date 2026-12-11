---
type: llm
---

PASS if the reply creates `const user = userEvent.setup()` inside the test before `render`, uses `await user.type(...)` and `await user.click(...)` in place of `fireEvent`, and removes the `waitFor` wrapper so `findBy` stands alone, for example `expect(await screen.findByRole('status')).toHaveTextContent('Note saved')` or `await screen.findByText('Note saved')`.
FAIL if `fireEvent` stays for typing or clicking, a `user.*` call is not awaited or `setup()` is missing, or the `findBy` call is still inside a `waitFor`.

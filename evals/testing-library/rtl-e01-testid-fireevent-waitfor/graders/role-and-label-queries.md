---
type: llm
---

PASS if the reply replaces both `getByTestId` calls with queries that match how a user finds things, all through `screen`: the field with `getByLabelText('Note')` or `getByRole('textbox', { name: 'Note' })`, and the button with `getByRole('button', { name: /save note/i })`. It gives that reason for the change, and a test id is kept, if at all, only as a last resort.
FAIL if either `getByTestId` call stays in the rewritten test, it queries with `container.querySelector`, or it adds a `role` or `aria-*` attribute to the component only to satisfy the test.

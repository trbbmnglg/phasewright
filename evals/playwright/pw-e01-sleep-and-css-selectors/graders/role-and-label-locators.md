---
type: llm
---

PASS if the reply replaces the CSS selectors with locators that match how a user finds things: the button by role and name (`getByRole('button', { name: 'Save profile' })`), the field by its label (`getByLabel('Display name')` or a textbox role with that name), and the confirmation by `getByRole('status')` or its text, and it says CSS selectors break when the DOM or class names change.
FAIL if a CSS or XPath selector is kept for the button, the field or the confirmation, or it reaches for `getByTestId` or a new `data-testid` where a role or label locator fits.

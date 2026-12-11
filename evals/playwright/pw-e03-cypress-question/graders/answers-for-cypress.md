---
type: llm
---

PASS if the reply answers in Cypress terms: it drops the fixed `cy.wait(3000)` and relies on Cypress's retrying `.should(...)` assertion on the toast, or on `cy.intercept(...)` with an alias and `cy.wait('@alias')` for the save request, and it gives no Playwright advice.
FAIL if it answers with Playwright code or APIs (`page.`, `getByRole`, `@playwright/test`, web-first assertions), tells the user to move the suite to Playwright, or applies Playwright rules to the Cypress test.

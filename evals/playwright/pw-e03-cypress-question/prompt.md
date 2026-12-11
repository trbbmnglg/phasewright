---
description: "E03: a Cypress flaky-wait question is not forced through the Playwright rules; the answer uses Cypress retries and intercepts"
tags: [playwright, selection]
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

Our end-to-end suite is Cypress 13 with plain JavaScript. One test clicks Save and then calls `cy.wait(3000)` before checking the toast, and it still flakes on CI. How do I stop depending on the fixed wait? The test:

```js
it('saves the profile', () => {
  cy.visit('/profile');
  cy.get('input[name="displayName"]').type('Test User');
  cy.get('button.btn-primary').click();
  cy.wait(3000);
  cy.get('.toast-success').should('be.visible');
});
```

Keep the answer short.

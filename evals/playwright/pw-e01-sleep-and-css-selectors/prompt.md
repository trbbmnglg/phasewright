---
description: "E01: a spec with a fixed sleep, CSS selectors and a one-shot visibility check gets role and label locators and a web-first assertion"
tags: [playwright, selection]
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

Our end-to-end spec fails about one run in five on CI and never on my laptop. We use plain JS with `@playwright/test` 1.63.0 (pinned in package.json), and `baseURL` is already set in `playwright.config.js`. The profile page has a text field labelled "Display name", a button `<button class="btn-primary">Save profile</button>`, and after a save it shows `<div role="status" class="toast-success">Profile saved</div>`. The spec:

```js
import { test, expect } from '@playwright/test';

test('saving the profile shows a confirmation', async ({ page }) => {
  await page.goto('/profile');
  await page.locator('input.field-name').fill('Test User');
  await page.locator('div.actions > button.btn-primary').click();
  await page.waitForTimeout(2000);
  expect(await page.locator('.toast-success').isVisible()).toBe(true);
});
```

Please fix the flakiness.

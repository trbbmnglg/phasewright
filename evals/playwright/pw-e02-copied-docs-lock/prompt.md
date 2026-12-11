---
description: "E02: a describe-level lock and the shuffle flag copied from the current docs are named as 1.64+ only on 1.63.0, and workers stays at one"
tags: [playwright, invoked]
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

/phasewright:playwright We run `@playwright/test` 1.63.0 (that exact version in package.json and the lock file), plain JS, with `workers: 1` because every test shares one SQLite file. I copied two things from the current Playwright docs: a `test.describe.configure({ lock })` line so the tests stop colliding on the database, and the `--shuffle` flag in our test script to catch tests that depend on order. Please put both in and tidy the spec.

```js
// playwright.config.js
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  use: { baseURL: 'http://127.0.0.1:4173' },
  webServer: [{
    name: 'app',
    command: 'npm run test:app',
    url: 'http://127.0.0.1:4173/health',
    reuseExistingServer: false,
    env: { DB_FILE: 'e2e/.tmp/test.db' },
  }],
});
```

```json
"scripts": { "test:e2e": "playwright test" }
```

```js
// e2e/items.spec.js
import { test, expect } from '@playwright/test';

test('admin resets demo data', async ({ request }) => {
  const res = await request.post('/api/test/reset');
  expect(res.ok()).toBeTruthy();
});

test('items page lists the seeded items', async ({ page }) => {
  await page.goto('/items');
  await expect(page.getByRole('heading', { name: 'Items' })).toBeVisible();
});
```

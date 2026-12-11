---
name: playwright
description: "Playwright Test rules for plain JS end-to-end suites pinned to @playwright/test 1.63, with the 1.64 and 1.65 features fenced off: locators, web-first assertions, test isolation, workers and locks with one shared database, serial mode, webServer, saved login state, retries and traces, dialogs and downloads, clock, screenshots, accessibility scans, the Edge channel. Use when writing, reviewing, debugging or upgrading Playwright specs and config. Not for unit or component tests, other end-to-end tools, or browser automation outside the test runner."
license: MIT
metadata:
  title: "Playwright Test"
  tags: "playwright,e2e,testing,browser"
  featured: "false"
  order: "17"
  version: "1.0.0"
---

# Playwright Test

Rules for writing and reviewing end-to-end specs with `@playwright/test` pinned to 1.63, with the reason for each. Version gates are stated where they apply.

## Check the version first

Before you apply anything here, read `@playwright/test` in `package.json` and the lock file, and the `workers`, `projects`, `webServer` and `channel` settings in the Playwright config.

- **1.63.x (the pin):** follow this skill. 1.63.0 (2026-09-04) was tested on Chrome 153 and Edge 153 (bundled Chromium 153.0.8010.12). Its release notes list no breaking changes.
- **1.64 or 1.65:** the rules still hold, and the "only" items below become allowed. Read the breaking changes first. 1.64 (2026-10-07): device descriptors forward `screen`; JSX in tests follows the tsconfig; `--update-snapshots=missing` now passes the run; elements inside hidden iframes count as hidden. 1.65 (2026-11-05): actions wait for elements to be not `inert`; a sharded run with no tests fails unless `--pass-with-no-tests`; cookie matching follows RFC 6265; non-rendered text is left out of accessible names and aria snapshots; `params` is appended to an existing query; `.css`, `.less` and `.scss` imports load as empty modules; class fields follow `useDefineForClassFields` from the tsconfig; proxy credentials are no longer sent to websites (the full list has more); Node 20 is no longer tested; bundled browsers move to Chromium 158.
- **Older than 1.63:** the 1.63 items below do not exist, and `retryStrategy` needs 1.62.
- **Support:** 1.65.2 (2026-12-01) is `latest` on npm and declares `node >=20`. No support policy or end-of-life date for Playwright releases was found. The playwright.dev docs describe the newest release, so a copied example may not run on 1.63.

Version gates to check before you use a feature:

- In 1.63 (fine on the pin): the test-level `lock` option; selectorless `frameLocator()`; `locator.visible()`; the trace option `snapshots` with `dom`, `aria` and `screen`; `install --no-remove`; `codegen --http-credentials`. The experimental component-testing packages (React, React 17, Vue) are "no longer updated".
- 1.64+ only: `test.describe.configure({ lock })`, `--shuffle`, `Locator.within()`, `TestProject.default`.
- 1.65+ only: the built-in `'-exclusive-'` lock, the `failures` reporter and `onlyFailures`.
- Newer than 1.63, release not confirmed: `retryStrategy: 'deferred'`. It is in the current docs and not in the 1.63.0 config reference. `'immediate'` and `'isolated'` are fine.

## When to use and when not to

Use it when you write, review, debug or upgrade end-to-end specs, the Playwright config, a spec helper file or the CI step that runs browser tests.

Not for: unit and component tests, test data conventions, test plans and quality gates, the app under test, lint setup, or browser automation outside the test runner. See `vitest-5`, `testing-library`, `test-data`, `qa-engineer`, `react-18`, `vite-6`, `express-5`, `sqlite` and `eslint` if installed.

## Rules

Each rule has a reason. When a rule and the project's own conventions disagree, say so and follow the project.

### 1. Stay inside the pinned API

Use only features that the gate list marks 1.63 or older. Do not copy a playwright.dev example that uses a "1.64+ only", "1.65+ only" or unconfirmed item without checking the installed version.

Reason: the site documents the newest release, so an example can fail or be ignored on 1.63.

### 2. Locate the way a user finds things

Prefer `getByRole`, then `getByText`, `getByLabel`, `getByPlaceholder`, `getByAltText` and `getByTitle`. Use `getByTestId` (attribute `data-testid`, changed with `use.testIdAttribute`) as an explicit contract when nothing user-facing fits. Do not use CSS or XPath in behavior tests. On 1.63 use `locator.visible()`, not the `:visible` pseudo-class. A locator that matches several elements throws on an action.

Reason: role locators match how users and assistive technology see the page; CSS and XPath break when the DOM changes.

### 3. Assert with web-first assertions

Write `await expect(locator).toBeVisible()`, never `expect(await locator.isVisible()).toBe(true)`. For complex cases use `expect.poll` or `expect(...).toPass()`. The default expect timeout is 5 seconds, separate from the 30 second test timeout. Lint for a missing `await` on Playwright calls (see `eslint` if installed).

Reason: only web-first assertions retry; the manual form checks once and "won't wait a single second".

### 4. Never wait for a fixed time

Do not call `page.waitForTimeout()`. Use a locator action or a web-first assertion, which wait on their own.

Reason: the API reference says tests that wait for time are inherently flaky.

### 5. Every test passes alone and in any order

Create the data a test needs inside that test or its fixture (`test.extend`, with setup and teardown around `use()`), through the API when possible. Do not hand data from one test to the next, and do not share a page across tests through `beforeAll`. Each test already gets its own browser context (own cookies and storage).

Reason: isolated tests reproduce and do not cascade failures.

### 6. No serial mode in new tests

Do not use `test.describe.serial` for new tests, and do not add to an existing serial group. In serial mode one failure skips the rest and the whole group retries together. Leave an existing serial journey as it is while it passes, and split it only when you are already changing it. A new test sets up its own data through the app's API or a helper instead of reading what an earlier test left.

Reason: the docs say serial is "not recommended" and that isolated tests are usually better.

### 7. One shared database: one worker, or data per worker

With one shared SQLite file keep `workers: 1`. To run in parallel, isolate data with `testInfo.workerIndex` or `parallelIndex` and make unique ids with `testInfo.testId`. On 1.63 a `lock` (`{ lock: 'database' }`, or an array that needs all names free) makes a test wait for it. Use it only for the few tests that touch a shared resource, such as a data reset, so the rest stay parallel. With `workers: 1` a lock adds nothing, because nothing runs at the same time. A lock on any test is held for the whole file.

Reason: files run in parallel across workers, and a lock only prevents concurrent runs; it never isolates data.

### 8. Start servers with `url`, fixed ports and test-only data

In `webServer` use `url` (ready on a 2xx, a 3xx or a 400 to 403 response), not the deprecated `port`. Set `timeout` (default 60000 ms) for a cold start. Give each entry a `name` (it prefixes the logs) and an `env` that forces test settings, such as a test database file and mocks on. An array starts several servers. Set `reuseExistingServer` only for local runs (`!process.env.CI`), and only if the server you would reuse has the same test settings; with fixed ports and isolated data, `false` is the safe choice. `gracefulShutdown` is ignored on Windows.

Reason: a reused dev server may run on the real database without mocks. That risk is an inference from the option, not a documented warning.

### 9. Use `baseURL` and relative paths

Set `use.baseURL` and call `page.goto('/login')`. Relative paths also work in `route`, `waitForURL`, `waitForRequest` and `waitForResponse`.

Reason: one place to change the host and port.

### 10. Log in once, and keep state files out of git

If the app has a sign-in, log in once in a setup project, save `storageState` under `playwright/.auth`, and set `use.storageState` per project. An API login (`request.post(...)`, then `request.storageState({ path })`) is faster than a UI login. Add `playwright/.auth` to `.gitignore`. Share one account only when tests do not change server-side state; otherwise use one account per worker. `storageState` does not hold sessionStorage.

Reason: the state file may contain sensitive cookies and headers.

### 11. Retries and traces belong to CI

Use `retries: process.env.CI ? 2 : 0`, `trace: 'on-first-retry'` and `screenshot: 'only-on-failure'`. Read the trace before you change code. Avoid `--trace on` on CI. `maxFailures: process.env.CI ? 10 : undefined` ends a broken run early.

Reason: `on-first-retry` keeps traces cheap, while `--trace on` is "very performance heavy".

### 12. Flaky is a failure to fix

A test that passes only on retry is reported as flaky. Fix it; `--fail-on-flaky-tests` fails the run on any flaky test. Park a known bug with `test.fixme` (not run) or `test.fail` (must fail) and a written reason, not with retries.

Reason: retries hide the cause, and a `test.fail` left forever needs an owner or a ticket.

### 13. Setup projects, not globalSetup

For work you want in reports and traces (login, seeding), make a `setup` project and list it in `dependencies`. If a dependency fails, its dependents do not run; `teardown` runs after all dependents; `--no-deps` skips them.

Reason: a setup project shows in reports and traces, which globalSetup does not.

### 14. Mock what you do not control, and never run against production

Mock third-party calls with `page.route` (or HAR replay). Do not test third-party sites. Point specs only at local or test servers with test data.

Reason: "only test what you control" and "make sure you control the data". The production line is derived from that advice.

### 15. Register dialog and download listeners before the click

Use `page.once('dialog', (d) => d.accept())` before the click. A `dialog` listener must accept or dismiss, or the action stalls; with no listener dialogs are dismissed (beforeunload is accepted). For a download, start `page.waitForEvent('download')` before the click, then await it and call `saveAs`. Downloaded files are deleted when the context closes.

Reason: a dialog can open before a late listener exists.

### 16. Control the clock

For date-dependent UI use `page.clock.setFixedTime(...)`. For pause, fast-forward or run-for, call `clock.install()` before any other clock call.

Reason: the docs say `install` must occur before any other clock-related call.

### 17. Screenshots and accessibility scans have limits

Snapshot names include browser and platform (for example `chromium-darwin`), so baselines made on Windows do not match Linux CI: generate them where CI runs. An axe scan (`@axe-core/playwright`) supplements manual checks and cannot find every WCAG problem. Scope `exclude()` narrowly, because it drops all rules for the element and its descendants; `disableRules()` turns off one rule.

Reason: rendering varies with the OS, version and hardware, and scans miss what only manual testing finds.

### 18. The Edge channel and browser installs

`channel: 'msedge'` uses the installed Edge, not Playwright's tested Chromium, so results can differ by Edge version. Installing the `msedge` channel with Playwright's install command installs Edge system-wide and replaces an existing Edge install. Warn the reader and ask before you run it on a machine whose Edge must stay as is. Chrome cannot be installed that way. On CI install only the browser you use. Browser builds are tied to the Playwright version, so install them again after a bump. Unused builds are removed automatically; opt out with `--no-remove` (1.63) or `PLAYWRIGHT_SKIP_BROWSER_GC=1`.

Reason: branded browsers are not bundled, and the install replaces what is on the machine.

## Bad and good

```js
// BAD: CSS selector, fixed sleep, one-shot check
await page.locator('div.card > button.btn-primary').click();
await page.waitForTimeout(2000);
expect(await page.locator('.toast').isVisible()).toBe(true);
// GOOD
await page.getByRole('button', { name: 'Save' }).click();
await expect(page.getByRole('status')).toHaveText(/saved/i);
```

```js
// BAD: test 2 uses data created by test 1
test.describe.serial('orders', () => { /* ... */ });
// GOOD (1.63): independent tests; only the reset test takes a lock
// (with workers: 1 the lock is harmless but adds nothing)
test('admin resets demo data', { lock: 'database' }, async ({ request }) => {
  await request.post('/api/test/reset');
});
```

```js
// BAD: listener registered after the click
await page.getByRole('button', { name: 'Delete' }).click();
page.on('dialog', (d) => d.accept());
// GOOD
page.once('dialog', (d) => d.accept());
await page.getByRole('button', { name: 'Delete' }).click();
```

```js
// BAD: deprecated port, may reuse a dev server on the real database
webServer: [{ command: 'npm run dev', port: 4173, reuseExistingServer: true }],
// GOOD (1.63): url, test-only environment, no reuse (add a second entry per server)
webServer: [{ name: 'api', command: 'npm run test:api', url: 'http://127.0.0.1:4174/health',
  reuseExistingServer: false, env: { DB_FILE: 'e2e/.tmp/test.db', USE_MOCKS: '1' } }],
```

## Example

**Request:** "Add a spec for deleting an item. The docs example I copied uses `test.describe.configure({ lock })`, and the confirm dialog sometimes blocks the click."

**What the skill does:**
1. It reads the versions: `@playwright/test` 1.63.0, `workers: 1`, two `webServer` entries. `test.describe.configure({ lock })` is 1.64+ only, so it is out (rule 1).
2. A lock would add nothing on one worker (rule 7). The spec creates its own item through the API and uses nothing from another test (rule 5).
3. It registers `page.once('dialog', ...)` to accept before the click (rule 15).
4. It finds the button by role and name, asserts on the status message with a web-first assertion and adds no sleep (rules 2 to 4).
5. It uses relative paths with `baseURL` and leaves the `webServer` entries alone (rules 8 and 9).
6. It runs the spec alone, then the suite on one worker, and reads the trace on a failure (rule 11).
7. It reports what changed and one check by hand: run the new spec alone with every other spec skipped.

## Constraints

- Plain JavaScript and an ES module config. TypeScript projects can use the same rules.
- The rules favor the project's existing choices (one worker, serial projects, fixed-port servers with test data, the Edge fallback). They say how to stay safe within them, not to rewrite them.
- If the project's own instructions conflict with a rule, follow the project and note the difference.

## Limitations

- playwright.dev refused automated fetches from the research network. Every fact here was read from the project's published documentation source, which builds the site, not rendered on playwright.dev. That source is the current docs and may include unreleased edits; version-specific claims (locks, trace snapshots, `retryStrategy`) were checked against the 1.63.0 tag. On 2026-12-11 the rendered *Release notes*, *Parallelism* and *Web server* pages loaded and matched.
- Release dates come from the project's release listing, not the npm registry. No support policy or end-of-life date was found.
- Not confirmed: the syntax for a lock on a `test.describe` group in 1.63 (the docs say it is possible and give no example); which release added `retryStrategy: 'deferred'`; whether `reuseExistingServer` causes trouble with fixed-port isolated databases (rule 8 is an inference); State of JS 2025 per-tool Playwright satisfaction figures; any Stack Overflow 2025 Playwright figure.
- The code samples come from the docs and were not run against a project here.
- Version numbers, dates and download counts are as of the access date below and change.

## Sources

Accessed 2026-12-10 (a few checks 2026-12-11). Pages read from the documentation source, not rendered on the site (see Limitations).

- Playwright, *Release notes* (1.63 features, 1.64 and 1.65 additions and breaking changes): https://playwright.dev/docs/release-notes . npm registry, `@playwright/test` (`latest` 1.65.2, `engines` node >=20): https://registry.npmjs.org/@playwright/test/latest
- *Best practices* (user-visible behavior, isolation, control the data, web-first assertions, traces on CI): https://playwright.dev/docs/best-practices
- *Locators* (role first, test ids, CSS and XPath not recommended, strictness): https://playwright.dev/docs/locators . *Frames*: https://playwright.dev/docs/frames
- *Assertions* and *Timeouts* (retrying assertions, `expect.poll`, `expect.soft`, 5 s and 30 s): https://playwright.dev/docs/test-assertions and https://playwright.dev/docs/test-timeouts
- API reference (`page.waitForTimeout` is inherently flaky, `locator.visible()`, `frameLocator()`): https://playwright.dev/docs/api/class-page and https://playwright.dev/docs/api/class-locator
- *Browser contexts*, *Fixtures*, *Page object models*: https://playwright.dev/docs/browser-contexts , https://playwright.dev/docs/test-fixtures , https://playwright.dev/docs/pom
- *Authentication* (storageState, `.gitignore`, one account per worker): https://playwright.dev/docs/auth
- *Parallelism* (serial not recommended, `workers: 1`, worker index, locks, `maxFailures`): https://playwright.dev/docs/test-parallel
- *Projects* (setup, `dependencies`, `teardown`, `--no-deps`): https://playwright.dev/docs/test-projects
- *Web server* (`url`, `port` deprecated, `reuseExistingServer`, `env`, `gracefulShutdown`, `baseURL`): https://playwright.dev/docs/test-webserver
- *Retries*, *Trace viewer*, *Test use options*, *Annotations*, *Command line*: https://playwright.dev/docs/test-retries , https://playwright.dev/docs/trace-viewer-intro , https://playwright.dev/docs/test-use-options , https://playwright.dev/docs/test-annotations , https://playwright.dev/docs/test-cli
- *Mock APIs*, *Dialogs*, *Downloads*, *Clock*: https://playwright.dev/docs/mock , https://playwright.dev/docs/dialogs , https://playwright.dev/docs/downloads , https://playwright.dev/docs/clock
- *Visual comparisons* (per-platform baselines) and *Accessibility testing* (axe limits): https://playwright.dev/docs/test-snapshots and https://playwright.dev/docs/accessibility-testing
- *Browsers* (channels, Edge install, `--no-remove`, `PLAYWRIGHT_SKIP_BROWSER_GC`): https://playwright.dev/docs/browsers
- Adoption: `@playwright/test` had 147,360,983 npm downloads in the week 2026-12-03 to 2026-12-09, `playwright` 196,123,222 and `@axe-core/playwright` 30,832,594 (api.npmjs.org; counts include CI and transitive installs). State of JS 2025: Playwright +14 points of usage and runner-up for "Highest Interest" at 76%. https://2025.stateofjs.com/en-US/awards/ . Playwright is maintained by Microsoft.

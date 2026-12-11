---
name: vitest-5
description: "Vitest 5 rules for plain JS/JSX projects on Vite 6.4+ and Node 22.12+: the 4-to-5 changes (mock defaults, vi.mock placement, awaited assertions, report folder, coverage paths, fake timers), run commands, jsdom per test file, mocks and spies, fake timers, Express and node:sqlite tests, coverage, snapshots, flaky and order-dependent tests, each with its version gate. Use when writing, reviewing, configuring or upgrading Vitest 5 tests. Not for Vitest 4 or older, Jest, Browser Mode, Playwright end-to-end tests, or Testing Library queries."
license: MIT
metadata:
  title: "Vitest 5"
  tags: "vitest,testing,unit-tests,tooling"
  featured: "false"
  order: "16"
  version: "1.0.0"
---

# Vitest 5

Rules for writing, running and upgrading Vitest 5 tests in a plain JS/JSX project, with the reason for each. Version gates are stated where they apply.

## Check the version first

Before you apply anything here, read the installed versions (`vitest`, `vite`, `jsdom` and `@testing-library/jest-dom` in `package.json` or the lock file) and run `node --version`.

- **5.x:** follow this skill. 5.1.2 (2026-11-25) is `latest` on npm; prefer it or newer. 5.0.0 was released 2026-09-03. 5.2.0-beta.2 (2026-12-10) is the `beta` tag: do not pin a beta in shared code.
- **4.x and older:** not covered; the rules assume v5 defaults. 4.1.12 (2026-10-15) is the newest 4.x seen (the `V4` tag). Tutorials and AI answers written for 3 or 4 (`environmentMatchGlobs`, `workspace`, `poolOptions.threads.singleThread`, `coverage.all: true`) give config errors or silent no-ops on 5.

Pairing with the rest of the stack:

- **Node:** `engines.node` is `^22.12.0 || ^24.0.0 || >=26.0.0`. Node 23 and 25 are outside it, so treat them as unsupported and set `engines` and CI to match.
- **Vite:** `vite` is now a required peer (`^6.4.0 || ^7.0.0 || ^8.0.0`), not a direct dependency. Install it yourself (Yarn users must add it).
- **jsdom:** read the `engines` of your version. jsdom 31.1.0 (2026-12-10) needs Node `^22.22.2 || ^24.15.0 || >=26`, stricter than Vitest's floor. jsdom 26.1.0 declares Node `>=18`.
- **jest-dom:** 8.0.0 (2026-11-19) declares the peer `vitest >=5 <6`; its README says to stay on v7 with Vitest 4. That jest-dom 6 works at runtime on Vitest 5 is an inference, not a tested fact: the 8.0.0 change touched type declarations only, so a plain-JS suite should keep working. Check the matrix of the versions you installed (peer ranges, Node floor) and run the suite. See `testing-library` if installed.

Changes from 4 to 5 (official migration guide). Those without their own rule:

- Node `>= 22.12.0` and Vite `>= 6.4.0`; Vitest no longer searches parent folders for a config file (pass `--config`).
- `test.sequential`, `describe.sequential` and the `sequential` option are removed; use `concurrent: false`.
- `-t` and `testNamePattern` match the full name joined with `' > '` (it was a space). Update filters that use a space between suite and test names.
- In jsdom and happy-dom, assignments to `globalThis` or `window` properties now reach the DOM implementation.

The rest have their own rule: `clearMocks` defaults to `true` (2); `vi.mock`, `vi.unmock` and `vi.hoisted` inside a function, block or `describe` now throw (4); fake timers also mock `Temporal` (5); unawaited `resolves`, `rejects` and `toMatchFileSnapshot` fail, and `toThrow('')` matches any message (7); inline projects inherit the root config (8); worker IDs are 1-based (11); report files go under `.vitest`, `json` and `junit` write files, and `coverage.include` is relative to the project root (13).

## When to use and when not to

Use it when you write, review, configure or upgrade Vitest 5 tests: unit tests, Express API tests on an ephemeral port, component tests in jsdom, mocks, timers, coverage and CI scripts.

Not for: Vitest 4 or older, Jest, Browser Mode, Playwright end-to-end tests (see `playwright` if installed), Testing Library queries (see `testing-library` if installed), Vite build config (see `vite-6` if installed), Express routes (see `express-5` if installed), SQLite code (see `sqlite` if installed), or test data conventions (see `test-data` if installed).

## Rules

Each rule has a reason. When a rule and the project's own conventions disagree, say so and follow the project.

### 1. Run `vitest run` from scripts, CI and agents

Put `"test": "vitest run"` in `package.json` and call it with `npm test`. Bare `vitest` watches in an interactive terminal and runs once only in CI or without a terminal. For a subset use `vitest related` with the file paths and `--run`, `--changed` (not combinable with `related` since 5.1.2) or `--last-failed` (5.1+).

Reason: `vitest run` is the single-run command, so it always exits.

### 2. Do not rely on call history from an earlier test

`clearMocks` is `true` by default in 5, so `vi.clearAllMocks()` runs before every test. Call counts reset and implementations stay (a `mockReturnValue` set in `beforeAll` survives). Assert counts in the test that made the calls. Set `clearMocks: false` only to keep the v4 behavior on purpose; the docs warn it is unsafe with concurrent tests.

Reason: a test that reads a count left by another test passes or fails by order alone.

### 3. Restore spies yourself

Call `vi.restoreAllMocks()` in `afterEach`, or set `restoreMocks: true`. `clearMocks` clears history only, and `vi.spyOn` originals are not restored by default. `mockReset` also resets the implementation; `mockRestore` restores the original only for `vi.spyOn` (on `vi.fn()` it acts like `mockReset`).

Reason: a spy left on `console.error` or a method changes every later test.

### 4. Keep `vi.mock` at module top level

`vi.mock` is hoisted to the top of the file, so its factory cannot read outer variables unless they come from `vi.hoisted`, declared before the `vi.mock`. For a per-test module mock use `vi.doMock` and a dynamic `import()`. A module already imported in a setup file is cached, so a test file's `vi.mock` does not affect it. Calls inside the same module cannot be mocked from outside, so prefer passing the clock, database handle or `fetch` into the function as a parameter (an inference from these pitfalls, not a Vitest recommendation).

Reason: the call runs at the top whatever its position, so one written inside a block cannot work as written; v4 warned and v5 throws.

### 5. Undo fake timers every time

Pair `vi.useFakeTimers()` and `vi.setSystemTime()` with `vi.useRealTimers()` in `afterEach`; neither resets between tests. Fake timers fake `setTimeout`, `setInterval`, `setImmediate`, their clear functions and `Date`, and in 5 also `Temporal` (control it with `fakeTimers.toFake` and `toNotFake`); `process.nextTick` and `queueMicrotask` are not faked automatically. With fake timers `vi.setSystemTime()` moves the clock but fires no timers. An injected clock (rule 4) avoids all of this.

Reason: a leaked fake clock changes timing in every later test. For `waitFor` under fake timers, see `testing-library` if installed.

### 6. Stub env and globals with the stub helpers

Use `vi.stubEnv` and `vi.stubGlobal`, and undo them with `vi.unstubAllEnvs()` and `vi.unstubAllGlobals()` in `afterEach` (or the `unstubEnvs` and `unstubGlobals` options). A direct `process.env.X = ...` is not restored by `unstubAllEnvs`.

Reason: an assignment that is never undone leaks into later tests.

### 7. Await async assertions and write precise throw checks

Always `await` `expect(...).resolves`, `.rejects` and `toMatchFileSnapshot`; unawaited ones fail the test in 5 (they were awaited for you, with a warning). `toThrow('')` and `toThrowError('')` now match any message: assert a pattern, or use `/^$/` for an empty message. `expect.poll` rejects on timeout and its callback gets an `AbortSignal`.

Reason: a promise nobody awaits can settle after the test ends, and an empty string no longer means an empty message.

### 8. Node by default, jsdom per file, projects for folders

Keep the default `node` environment for server and unit tests. Put `// @vitest-environment jsdom` (or `/** @vitest-environment jsdom */`) at the top of each component test file. If a whole folder needs a DOM, use inline `test.projects` entries with a unique `name`, `include` and `environment`; `environmentMatchGlobs` and `workspace` were removed in 4. In 5 inline projects inherit root options by default (`extends: false` opts out). `globals` defaults to `false`, "for explicitness": with `globals: true` Testing Library's automatic cleanup runs; with it off, call `cleanup()` in a top-level `afterEach` and import `test`, `expect` and `vi` from `vitest`.

Reason: the per-file comment is lighter when only some files need a DOM, and projects are the supported way to split by folder.

### 9. Keep the default pool and measure before tuning

Keep `pool: 'forks'`: `threads` cannot call `process.chdir()`, timezone changes do not apply, and native modules may segfault. Run `vitest doctor` (new in the 5.x line) before setting `isolate: false`; it reruns your suite under alternative configurations, so run it on demand, not in every CI job. On a busy laptop cap `maxWorkers` (for example `'50%'`).

Reason: the docs say to use `forks` unless you have a specific reason, and `isolate: false` is safe only for code that does not rely on side effects.

### 10. Express tests: port 0, close the server

Start the app with `app.listen(0)`, read `server.address().port`, call it over HTTP, and close the server in `afterAll` or `afterEach`, awaiting the close. This is a common engineering pattern, not Vitest documentation.

Reason: the operating system picks a free port, so parallel files do not collide, and an unclosed server leaks into later tests. See `express-5` if installed.

### 11. node:sqlite: a fresh in-memory database per test

Open `':memory:'` for each test (or file) and close it once in `afterEach`; `db.close()` throws if the database is not open. A file database needs a unique name (`VITEST_WORKER_ID` is 1-based in 5) and deletion in `afterEach`. Version gates: `node:sqlite` needs no flag from Node 22.13.0 (still experimental there); the Node 26 docs make `DatabaseSync` a deprecated alias (DEP0210) of `Database`. See `sqlite` if installed.

Reason: a per-test database cannot leak rows into another test.

### 12. Mock outbound HTTP at the network

The Vitest docs recommend Mock Service Worker: `setupServer` from `msw/node` in a setup file, `listen({ onUnhandledRequest: 'error' })` in `beforeAll`, `resetHandlers()` in `afterEach`, `close()` in `afterAll`. For one `fetch` call, `vi.stubGlobal('fetch', vi.fn(...))` is lighter but skips the real fetch code path. If the suite also calls your own Express server over a real port, check how MSW's unhandled-request setting treats those calls before putting it in a shared setup file (advice, not documented).

Reason: failing on an unhandled request turns an unplanned network call into a failed test.

### 13. Coverage and report files

Install `@vitest/coverage-v8` (provider `v8` is the default). Set `coverage.include`, or only files that tests load are counted; in 5 it and `exclude` are relative to the project root, and a pattern without wildcards is a directory. Gate with `coverage.thresholds`. Report files go under `.vitest` in 5, and `json` and `junit` write files by default (use `stdout` to print). Add `.vitest` and `./coverage` to the ignore file.

Reason: untested files stay invisible without `include`, and generated reports are not source.

### 14. Snapshots: small, committed, reviewed

Prefer small inline snapshots. Vitest does not write snapshots when `process.env.CI` is truthy, so a missing, obsolete or mismatched snapshot fails CI. Commit `.snap` files and read the diff after `vitest run -u`.

Reason: an updated snapshot nobody reads is an unreviewed change to expected output.

### 15. Reproduce flaky and order-dependent tests

Use `--repeats` with a count (5.0) to rerun tests, and `--sequence.shuffle.tests` with `--sequence.seed` to replay an order bug. Treat `--retry.count` as a clue, not a fix. `--allowOnly` defaults to `!process.env.CI`, so a committed `.only` fails CI.

Reason: a fixed seed turns a random failure into one you can rerun; the cause is usually shared state, a real clock or the network.

## Bad and good

```js
// BAD (throws in 5): vi.mock inside describe, factory reads an outer variable
describe('mailer', () => {
  const send = vi.fn();
  vi.mock('./mailer.js', () => ({ send }));
});
// GOOD: top level, spy created with vi.hoisted
const { send } = vi.hoisted(() => ({ send: vi.fn() }));
vi.mock('./mailer.js', () => ({ send }));
```

```js
// BAD: the fake clock leaks into the next test
test('expires', () => { vi.useFakeTimers(); vi.setSystemTime(new Date('2026-01-01')); });
// GOOD: an injected clock needs no global fakes
test('expires', () => {
  const now = () => new Date('2026-01-01T00:00:00Z');
  expect(isExpired(token, now)).toBe(true);
});
// With fake timers: afterEach(() => { vi.useRealTimers(); });
```

```js
// BAD: unawaited (fails in 5) and an empty-string throw check
test('rejects', () => { expect(load()).rejects.toThrow(''); });
// GOOD
test('rejects', async () => { await expect(load()).rejects.toThrow(/not found/); });
```

## Example

**Request:** "I moved the project from Vitest 4 to 5.1. A mailer test throws, a rejection test fails, a spy leaks between tests, and CI runs on Node 25."

**What the skill does:**
1. It reads the versions and the CI Node version. Node 25 is outside the engines range, so it moves CI to 24 and sets `engines`.
2. It moves the `vi.mock` that sits inside a `describe` to module top level and creates the shared spy with `vi.hoisted` (rule 4).
3. It adds the missing `await` to `expect(load()).rejects.toThrow('')` and asserts a message pattern (rule 7).
4. It adds `vi.restoreAllMocks()` to `afterEach` for the `vi.spyOn(console, 'error')` that is never restored (rule 3).
5. It checks that `package.json` runs `vitest run` (rule 1) and that `.vitest` and `coverage` are ignored (rule 13).
6. It reports what changed and the one thing to check by hand: run the suite once with `--sequence.shuffle.tests` and a fixed seed, and confirm it passes (rule 15).

## Constraints

- Plain JavaScript. TypeScript projects can use the same rules; in 5 custom matcher types use `Assertion<R, T>` and `Matchers<R, T>`, and the global `jest.Matchers` is no longer read.
- The rules favor the project's existing choices (config in `vite.config.js`, `globals: true`, node by default with jsdom per file, a setup file that imports jest-dom). They do not tell you to migrate in the same change.
- Commands appear as `package.json` scripts or in prose. This skill ships no scripts.
- If the project's own instructions conflict with a rule, follow the project and note the difference.

## Limitations

- Facts come from the Vitest docs as served on 2026-12-10 (v5.1.2). The inline-projects detail was also read from the docs source for the `main` branch, which may describe 5.2 beta behavior.
- Vitest has no official guidance for Express or `node:sqlite`; rules 10 and 11 mix the Node docs with general practice. The pass-it-in advice in rule 4 and the `vitest doctor` cost advice are inferences.
- Unconfirmed: whether `clearAllMocks` (now the default) also drops `mockImplementationOnce` queues (the docs say only that `mockReset` does), and jest-dom 6 on Vitest 5.
- Browser Mode is out of scope; Vitest says simulated DOMs such as jsdom can give "false positives or negatives".
- Vite's own guide does not mention Vitest (checked 2026-12-10). State of JS 2025 percentages were not confirmed. No end-of-life date for Vitest 3 or 4 was checked.
- Where the research read a project's source repository (release dates, jest-dom's release notes), this skill gives the fact without a link or links the npm page. Version numbers and download counts change.

## Sources

Accessed 2026-12-10, except the Node page (2026-12-11).

- npm registry, `vitest`: `latest` 5.1.2, `beta` 5.2.0-beta.2 (re-read 2026-12-11), `V4` 4.1.12, `V3` 3.2.7; `engines.node`; peer `vite`. https://registry.npmjs.org/vitest
- Release dates (5.0.0 on 2026-09-03 to 5.1.2 on 2026-11-25) and the 5.1.2 fixes: read from the project's published release list (not linked; it is a source repository).
- Vitest, *Migration guide* (every 4-to-5 change here) and *Migration guide for v4* (options removed in 4; 4.0 was released 2025-10-22). https://vitest.dev/guide/migration.html and https://v4.vitest.dev/guide/migration.html
- Vitest, *Announcing Vitest 5.0* and *5.1* (`vitest doctor`, `--repeats`, `--last-failed`). https://vitest.dev/blog/vitest-5 and https://vitest.dev/blog/vitest-5-1
- Vitest config pages `globals`, `environment`, `pool`, `isolate`, `maxworkers`, `clearmocks`, `mockreset`, `restoremocks`, `coverage`, each at https://vitest.dev/config/ followed by the lowercase option name (for example https://vitest.dev/config/clearmocks).
- Vitest, *CLI* and *Improving performance* (run mode, `related`, `--changed`, `--allowOnly`, shuffle and seed, `vitest doctor`). https://vitest.dev/guide/cli and https://vitest.dev/guide/improving-performance
- Vitest, *Mock functions* and *vi* API (clear, reset and restore, hoisting, stubs, fake timers). https://vitest.dev/api/mock and https://vitest.dev/api/vi
- Vitest guides: *Mocking* (also *modules*, *requests*, *timers*), *Snapshot*, *Coverage*, *Why Browser Mode*. https://vitest.dev/guide/mocking , https://vitest.dev/guide/mocking/modules , https://vitest.dev/guide/mocking/requests , https://vitest.dev/guide/mocking/timers , https://vitest.dev/guide/snapshot , https://vitest.dev/guide/coverage , https://vitest.dev/guide/browser/why
- Node.js, *SQLite* (`:memory:`, flag history, `DatabaseSync` alias, DEP0210), read 2026-12-11. https://nodejs.org/api/sqlite.html
- npm registry: `jsdom` (`engines` of 31.1.0), `@testing-library/jest-dom` (8.0.0 peers), `msw` (3.0.10, Node 22.12+), `jest` (30.5.2, 2026-09-18). https://registry.npmjs.org/jsdom , https://registry.npmjs.org/@testing-library/jest-dom , https://registry.npmjs.org/msw , https://registry.npmjs.org/jest
- `@testing-library/jest-dom` package documentation ("Stay on v7 if you're on Vitest 4"). https://www.npmjs.com/package/@testing-library/jest-dom
- Vite, *Guide* (no mention of Vitest). https://vite.dev/guide/
- State of JS 2025, *Testing* (the editorial says Vitest is climbing fast and may overtake Jest next year). https://2025.stateofjs.com/en-US/libraries/testing/
- Adoption: npm downloads for 2026-12-03 to 2026-12-09 were `vitest` 205,754,283, `jest` 65,225,617, `@vitest/coverage-v8` 73,088,227, `jsdom` 175,727,117 (api.npmjs.org). https://api.npmjs.org/downloads/point/last-week/vitest

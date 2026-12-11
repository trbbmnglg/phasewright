---
name: testing-library
description: "Testing Library rules for React component tests in plain JS/JSX run by Vitest in jsdom: query priority (role, label, text, test id), screen, getBy/queryBy/findBy, waitFor, user-event 14 (setup, await), jest-dom matchers and their version pairing, wrappers for providers, renderHook, fake timers under Vitest, act, what jsdom cannot test, and the ESLint plugin. Use when writing, reviewing or debugging React component tests. Not for Vitest configuration, Playwright end-to-end tests, server or API tests, or class-component internals."
license: MIT
metadata:
  title: "Testing Library for React"
  tags: "testing-library,react,testing,accessibility"
  featured: "false"
  order: "18"
  version: "1.0.0"
---

# Testing Library for React

Rules for writing and reviewing React component tests with Testing Library, with the reason for each. They hold for plain JS/JSX tests run by Vitest in jsdom. Version gates are stated where they apply.

## Check the version first

Before you apply anything here, read the installed versions (`@testing-library/react`, `@testing-library/dom`, `@testing-library/user-event`, `@testing-library/jest-dom`, `react`, `vitest` and `jsdom` in `package.json` or the lock file).

- **`@testing-library/react` 16.x:** follow this skill. 16.3.3 (2026-08-27) is current. Its peers are `react` and `react-dom` `^18 || ^19` and `@testing-library/dom` `^10` (10.4.2, 2026-09-13), which you must install yourself. React 18.3.1 is inside the range. Version 15 and older are not covered.
- **`@testing-library/user-event` 14.x:** follow this skill. 14.6.15 (2026-12-10) is current, and its docs describe v14. Every method is async. v13-style code (a synchronous `userEvent.click` with no `setup()`) still appears in tutorials: do not copy it.
- **`@testing-library/jest-dom`:** 8.0.0 (2026-11-19) declares peers `vitest >=5 <6` and `@testing-library/dom >=10 <11` and needs Node 22 or newer. Its README says: "Version 8 supports Vitest 5 or later. Stay on v7 if you're on Vitest 4." 7.0.0 and 6.10.0 (both 2026-07-20; 6.10.0 is the last 6.x) already need Node 22 and declare the `@testing-library/dom` peer; 6.9.1 and older declare Node 14 and no peers.
- **jest-dom 6 on Vitest 5 is an inference, not a tested fact.** The 8.0.0 change concerns TypeScript declarations (per its pull request), so a plain-JS suite on jest-dom 6 with Vitest 5 should keep working at runtime, but nobody ran it for this skill. Check the matrix of the versions you installed (peer ranges, Node floor) and run the suite before you rely on it. Prefer jest-dom 8 on Vitest 5 when you can upgrade: it declares support.
- **jsdom:** 31.1.0 (2026-12-10) needs Node `^22.22.2 || ^24.15.0 || >=26`, stricter than Vitest 5's `^22.12.0 || ^24.0.0 || >=26.0.0`. jsdom 26.1.0 declares Node `>=18`; read the `engines` of yours.
- **Vitest 5 side effects:** `clearMocks` is `true` by default, so `vi.fn()` props lose their call history between tests; do not assert across tests. See `vitest-5` if installed.

## When to use and when not to

Use it when you write, review or debug React component tests: queries, user interactions, async UI, providers, hooks and accessibility assertions.

Not for: Vitest configuration, mocks and coverage (see `vitest-5` if installed), React rules themselves (see `react-18` if installed), routing code (see `react-router-7` if installed), Playwright end-to-end tests (see `playwright` if installed), server or API tests (see `express-5` if installed), lint setup (see `eslint` if installed), or test data (see `test-data` if installed).

## Rules

Each rule has a reason. When a rule and the project's own conventions disagree, say so and follow the project.

### 1. Query the way a user finds things

Use the first query that fits, in this order: `getByRole` (with `name`), `getByLabelText` (form fields), `getByPlaceholderText`, `getByText` (non-interactive content), `getByDisplayValue`, then `getByAltText` and `getByTitle`. Use `getByTestId` only when nothing else fits (for example dynamic text). Prefer `getByRole('button', { name: /save/i })` to `getByText('Save')`. A password input has no implicit role: use `getByLabelText`.

Reason: "The more your tests resemble the way your software is used, the more confidence they can give you." A placeholder is not a label, and `title` is not consistently read by screen readers.

### 2. Query through `screen`

Write `screen.getByRole(...)`. Do not use `container.querySelector` or queries destructured from `render`. If you keep the render result, name it `view`, not `wrapper`. Two checks have no role query: that a component renders nothing (`expect(container).toBeEmptyDOMElement()`) and that an image with an empty `alt` is absent (it has no accessible role). A `container` query is acceptable there, with a comment saying why.

Reason: `screen` binds to `document.body`, and the docs say "Avoid using `container` to query for elements!".

### 3. Pick the right query variant

`getBy` throws on zero or many matches. `queryBy` returns `null` on zero (it throws on many) and is only for asserting absence: `expect(screen.queryByRole('dialog')).not.toBeInTheDocument()`. `findBy` is async, retries and rejects after 1000 ms by default. `*AllBy` return arrays (`queryAllBy` returns `[]`).

Reason: `getBy` already fails the test when an element is missing, so `queryBy` is needed only when absence is the point.

### 4. Wait with `findBy`, and keep `waitFor` small

Write `expect(await screen.findByText('Saved')).toBeInTheDocument()`, not `waitFor` plus `getBy`. `waitFor` runs its callback at once, then every 50 ms and on DOM changes, for up to 1000 ms by default, and retries only when the callback throws (a falsy return does not retry). Use one assertion per callback, no side effects inside (no clicks, no `user.*` calls), no snapshot, and never an empty callback.

Reason: the callback runs many times, so a side effect repeats and an empty callback waits for nothing. The rules `prefer-find-by`, `no-wait-for-side-effects`, `no-wait-for-multiple-assertions` and `no-wait-for-snapshot` enforce this.

### 5. user-event: set up first, await everything

Inside the test, before `render`, write `const user = userEvent.setup()`. Then `await user.click(...)` and `await user.type(...)`. Do not create or use it in `before*` or `after*` hooks. Prefer user-event to `fireEvent`; keep `fireEvent` for events that user-event does not implement. Leave `delay` alone: `delay: null` is "not recommended". If the project does not have `@testing-library/user-event`, adding it is a new dependency: use it in new tests and ask before converting existing `fireEvent` tests.

Reason: `fireEvent` dispatches one DOM event, while user-event simulates the whole interaction (focus, keyboard, input, selection) and refuses what a user could not do, such as typing in a disabled input.

### 6. Let Testing Library clean up, and skip `act`

With Vitest `globals: true`, Testing Library registers `cleanup` itself after each test: do not call it. If `globals` is off, import `cleanup` and call it in one top-level `afterEach`. Its helpers are already wrapped in `act()`, and it sets `IS_REACT_ACT_ENVIRONMENT` for you, which removes the warning "The current testing environment is not configured to support act(...)". Do not add your own `act`; if you must, import it from `@testing-library/react`.

Reason: a tree left in `document.body` is seen by every later query, and the React docs say the sync form of `act` "will be deprecated".

### 7. Assert behavior with jest-dom matchers

Use `toBeInTheDocument` (for a detached element use `toContainElement`), `toBeVisible`, `toHaveAccessibleName`, `toHaveAccessibleErrorMessage` (it replaces the deprecated `toHaveErrorMessage`), `toBeDisabled` (it ignores `aria-disabled`), `toHaveValue` and `toHaveTextContent` (a string is a partial, case-sensitive match). Register them with `import '@testing-library/jest-dom/vitest'` in a file listed in `setupFiles`, and match the jest-dom version to your Vitest (see the version section).

Do not snapshot a whole component tree; assert what the user sees and does.

Reason: the failure messages say what was wrong with the element, and Testing Library's principles are to deal with DOM nodes, not component instances.

### 8. Fake timers under Vitest need a plan

`waitFor` and `findBy*` do not advance Vitest fake timers: their fake-timer check passes only when a global `jest` object exists, and Vitest has none. Pick one:

1. Avoid global fake timers: inject a clock or scheduler.
2. Advance by hand with `await vi.advanceTimersByTimeAsync(ms)`, then assert.
3. `vi.setTimerTickMode('interval')` makes fake time follow real time (it is in the Vitest API). Whether it fully fixes `findBy` is unconfirmed: it was not tested.

With fake timers on, user-event's docs require its `advanceTimers` option and show the Jest function; `userEvent.setup({ advanceTimers: vi.advanceTimersByTime })` is the Vitest equivalent that community reports say works (not in the official docs). Always call `vi.useRealTimers()` in `afterEach`.

Reason: without a plan the test waits on a clock that nothing moves.

### 9. Provide context with `wrapper`

Pass providers with `render(ui, { wrapper })`, or build a custom render in one test-utils module that re-exports everything from `@testing-library/react`. Create `user` there too, before `render`.

```jsx
function renderWithProviders(ui, { route = '/' } = {}) {
  const Wrapper = ({ children }) => (
    <MemoryRouter initialEntries={[route]}><AuthProvider>{children}</AuthProvider></MemoryRouter>
  );
  return { user: userEvent.setup(), ...render(ui, { wrapper: Wrapper }) };
}
```

A testing example in another library's documentation may call `userEvent.click` without `setup()` and `await`, or wrap `findBy*` in `waitFor`. That breaks rules 4 and 5: follow Testing Library's rules in your own tests. For router setup see `react-router-7` if installed.

To fake the network, stub `fetch` or use Mock Service Worker (see `vitest-5` if installed), not the component.

Reason: one place for providers keeps each test short.

### 10. Test hooks through a component

Prefer rendering a component that uses the hook. Use `renderHook(cb, { initialProps, wrapper })` only for a reusable hook. `result.current` is the most recently committed value, so read it after the update. `initialProps` are not passed to `wrapper`.

Reason: the docs prefer testing through a component for readability.

### 11. Do not bend the UI to fit a query

If `getByRole` finds nothing, the UI may be inaccessible. Fix the markup (a real `<button>`, a label); do not add a wrong `role` or `aria-*` attribute only for a test, and do not reach for `data-testid` first. To find the right query use `screen.debug()` and `logRoles(node)` from `@testing-library/dom` (it prints every implicit ARIA role with its nodes). On a very large DOM role queries can be slow: `{ hidden: true }` skips the visibility checks (and then matches inaccessible elements too); `getByLabelText` or `getByText` are faster but less robust. Measure first.

Reason: roles and names follow the W3C accessible-name and ARIA rules, so a passing role query is a small accessibility check.

### 12. Leave what jsdom cannot do to Playwright

jsdom does no layout (`getBoundingClientRect` and `offsetTop` return zeros) and no navigation. Vitest warns that simulated DOMs can give "false positives or negatives". Scrolling, visibility from real stylesheets, focus order across a page, drag-and-drop geometry, responsive breakpoints and full-page navigation belong in an end-to-end test (see `playwright` if installed). Component logic, accessible names and roles, form flows and conditional rendering belong here.

Reason: a passing jsdom test cannot prove how a page looks or moves.

### 13. Lint the tests

Enable `eslint-plugin-testing-library` (7.16.3; peer `eslint` 8.57, 9 or 10) with `testingLibrary.configs['flat/react']` (see `eslint` if installed). It includes `await-async-events`, `await-async-queries`, `await-async-utils`, `no-container`, `no-debugging-utils`, `no-manual-cleanup`, `no-node-access`, `no-unnecessary-act`, `prefer-screen-queries` and the rules named above. `prefer-user-event` and `no-test-id-queries` are opt-in.

Reason: the plugin catches a missing `await` and most of the rules above before review.

## Bad and good

```jsx
// BAD: container query, fireEvent, test id
const { container } = render(<Login />);
fireEvent.click(container.querySelector('.submit'));
expect(screen.getByTestId('error').textContent).toBe('Required');
// GOOD
const user = userEvent.setup();
render(<Login />);
await user.click(screen.getByRole('button', { name: /sign in/i }));
expect(await screen.findByRole('alert')).toHaveTextContent('Required');
```

```jsx
// BAD: a side effect, an empty callback and two assertions inside waitFor
await waitFor(() => { user.click(btn); });
await waitFor(() => {});
await waitFor(() => { expect(a).toBeInTheDocument(); expect(b).toBeVisible(); });
// GOOD
await user.click(btn);
expect(await screen.findByText('Saved')).toBeInTheDocument();
```

```jsx
// BAD: findBy does not move the Vitest fake clock
vi.useFakeTimers();
render(<Toast />);
expect(await screen.findByText('Saved')).toBeInTheDocument();
// GOOD: advance the clock yourself (and call vi.useRealTimers() in afterEach)
vi.useFakeTimers();
render(<Toast />);
await vi.advanceTimersByTimeAsync(2000);
expect(screen.getByText('Saved')).toBeInTheDocument();
```

## Example

**Request:** "The login form test is flaky. It uses a CSS class to find the button and sometimes fails on the error message."

**What the skill does:**
1. It reads the versions (React 18.3.1, Testing Library React 16, user-event 14, Vitest 5.1, the jest-dom major) and the `// @vitest-environment jsdom` comment.
2. It finds `container.querySelector('.submit')`, `fireEvent.click` and `getByTestId('error')` (rules 1, 2 and 5).
3. It rewrites the test as in the first pair above: `userEvent.setup()` before `render`, `await user.click(...)` on the role query, then `findByRole('alert')` (rules 4 and 5).
4. Where the test checks that an error is absent, it uses `queryByRole(...)` with `not.toBeInTheDocument()`, not `getByRole`, which throws (rule 3).
5. It adds no `act` and no `cleanup` call (rule 6), and finds no fake timers, so rule 8 does not apply.
6. It reports what changed and the one thing to check by hand: rename the button's accessible name in the component and confirm the test fails with a clear role-query error.

## Constraints

- Plain JavaScript and JSX. TypeScript projects can use the same rules.
- The rules favor the project's existing choices (`globals: true`, jsdom set per file, a setup file that imports jest-dom). They do not tell you to upgrade jest-dom in the same change as a test fix.
- If the project's own instructions conflict with a rule, follow the project and note the difference.

## Limitations

- Rules 3 and 4 also rest on a Testing Library maintainer's article, "Common mistakes with React Testing Library" (2020-05-04, no update note, not linked: it is not an official docs page). The ESLint plugin enforces the same rules, but some API details in the article may be dated.
- Some testing-library.com pages timed out; the `getByRole`, debugging, user-event intro and events pages were read from the docs source in the project's repository, which may run ahead of the published site. Where a source repository was read, this skill gives the fact without a link or links the npm page.
- The `waitFor` and fake-timers problem comes from `dom-testing-library`'s source and issue reports (read 2026-12-10, not linked), and the user-event `advanceTimers` form for Vitest from community reports; neither is in the official docs. `vi.setTimerTickMode('interval')` fixing `findBy` is unconfirmed. Whether state updates from a manually advanced timer need `act` was not checked; if React warns, read its `act` page.
- jest-dom 6 on Vitest 5 is an inference. So is the idea that `toBeVisible` misses rules from real stylesheets (from jsdom's lack of layout).
- The `MemoryRouter` wrapper in rule 9 is a common pattern; React Router's own guidance for it was not checked (see `react-router-7` if installed).
- jsdom's limits come from its README; quirks such as focus behavior and `scrollIntoView` were not checked. No support policy or end-of-life date was checked. State of JS 2025 shows Testing Library figures only in charts. Version numbers and download counts change.

## Sources

Accessed 2026-12-10.

- npm registry pages, each at https://registry.npmjs.org/ followed by the package name: `@testing-library/react` (16.3.3, peers), `@testing-library/dom`, `@testing-library/user-event` (14.6.15), `@testing-library/jest-dom` (8.0.0, 7.0.0, 6.10.0; peers and Node floors), `jsdom` (31.1.0, `engines`), `eslint-plugin-testing-library` (7.16.3).
- `@testing-library/jest-dom` package documentation (setup with `/vitest`, "Stay on v7 if you're on Vitest 4", matchers). https://www.npmjs.com/package/@testing-library/jest-dom The 8.0.0 release notes and pull request (only types and tests changed) were read in the source repository and are not linked.
- Testing Library docs: *Guiding principles*, *About queries*, *ByRole*, *Debugging*. https://testing-library.com/docs/guiding-principles , https://testing-library.com/docs/queries/about , https://testing-library.com/docs/queries/byrole , https://testing-library.com/docs/dom-testing-library/api-debugging
- Testing Library docs: *Async utilities*, *Firing events*, *user-event introduction*, *user-event options*. https://testing-library.com/docs/dom-testing-library/api-async , https://testing-library.com/docs/dom-testing-library/api-events , https://testing-library.com/docs/user-event/intro , https://testing-library.com/docs/user-event/options
- Testing Library docs: *React Testing Library API* and *Setup* (`render`, `renderHook`, `cleanup`, custom render). https://testing-library.com/docs/react-testing-library/api and https://testing-library.com/docs/react-testing-library/setup
- React, *act* (helpers already wrapped, `IS_REACT_ACT_ENVIRONMENT`, async form; recommends React Testing Library). https://react.dev/reference/react/act
- Vitest docs: *Mocking requests*, *Timers*, *Globals*, *Why Browser Mode*, *Migration guide*. https://vitest.dev/guide/mocking/requests , https://vitest.dev/guide/mocking/timers , https://vitest.dev/config/globals , https://vitest.dev/guide/browser/why , https://vitest.dev/guide/migration.html
- Package documentation on npm: `jsdom` (no layout, no navigation, 1024x768 virtual screen) and `eslint-plugin-testing-library` (`flat/react`, rule list). https://www.npmjs.com/package/jsdom and https://www.npmjs.com/package/eslint-plugin-testing-library
- W3C, *Accessible Name and Description Computation 1.1* and *WAI-ARIA 1.2* (tree exclusion). https://www.w3.org/TR/accname-1.1/ and https://www.w3.org/TR/wai-aria-1.2/#tree_exclusion
- Adoption: npm downloads for 2026-12-03 to 2026-12-09 were `@testing-library/react` 107,471,079, `@testing-library/user-event` 101,089,495, `@testing-library/jest-dom` 109,895,918 and `jsdom` 175,727,117 (api.npmjs.org). React's `act` page recommends React Testing Library. https://api.npmjs.org/downloads/point/last-week/@testing-library/react and https://2025.stateofjs.com/en-US/libraries/testing/

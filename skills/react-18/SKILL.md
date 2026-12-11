---
name: react-18
description: "React 18 rules for plain JS/JSX apps pinned to 18.x: Hooks, effects and when not to use one, cleanup and race conditions in hand-written data hooks, keys, state structure, controlled inputs, transitions, class error boundaries, StrictMode, code splitting, URL and HTML safety, accessibility. Fences off React 19-only APIs. Use when writing, reviewing or debugging React 18 components, hooks or effects. Not for React 19 projects, React Native, or framework-specific (Next.js) work."
license: MIT
metadata:
  title: "React 18"
  tags: "react,react-18,hooks,frontend"
  featured: "false"
  order: "10"
  version: "1.0.0"
---

# React 18

Rules for writing and reviewing React 18 code, with the reason for each. They hold for any React 18 app, with or without a bundler or router.

## Check the version first

Before you apply anything here, read the installed versions (`react` and `react-dom` in `package.json` or the lock file).

- **18.x:** follow this skill. 18.3.1 (2024-04-26) is the last 18.x release. No end-of-life date is published; the versioning policy promises backported fixes for security problems only.
- **19.x:** this skill is not the right guide. Its fence (rule 1) would stop you from using features that are fine there.
- The current React documentation describes 19.x. The 18 pages are archived at 18.react.dev, so check that site before you rely on an API you found on the main one.

## When to use and when not to

Use it when you write or review components, custom hooks, effects, lists, forms, error boundaries or lazy-loaded screens in a React 18 app.

Not for: React 19 apps, React Native, server components or framework data loaders, styling (see `tailwind-css-3` if installed), routing (see `react-router-7` if installed), or test code (see `testing-library` and `vitest-5` if installed).

## Rules

Each rule has a reason. When a rule and the project's own conventions disagree, say so and follow the project.

### 1. Stay inside the React 18 API

Do not use `use`, `useActionState`, `useOptimistic`, `useFormStatus`, `useEffectEvent`, ref as a plain prop, the context object as its own provider, async functions inside `startTransition`, or an `initialValue` argument to `useDeferredValue`. They exist only in newer versions. Keep `forwardRef` for passing refs to function components, and default parameters instead of `defaultProps` (18.3 warns about `defaultProps` on function components).

Reason: the code will fail or warn on 18, and the main React documentation does not say which version a page describes.

### 2. Hooks run at the top level

Call Hooks only at the top level of a component or custom Hook, before any early return. Never call them in conditions, loops, event handlers, class components, `try`/`catch`, or callbacks passed to `useMemo`, `useReducer` or `useEffect`.

Reason: React matches state to Hooks by call order. Run the official Hooks lint rules (see `eslint` if installed) and treat their errors as bugs.

### 3. Compute, do not sync

When a value can be calculated from props or state, calculate it during render. Do not copy it into state and update it in an effect. Do not mirror a prop into state; state is read only at first render (name such a prop `initialX` if that is truly wanted).

Reason: a sync effect adds a render with stale data and a second source of truth that can drift.

### 4. An effect is for syncing with something outside React

Code that runs because the component was shown (a subscription, a timer, a fetch for the current inputs) belongs in an effect. Code that runs because the user did something belongs in the event handler. Do not chain effects that set state to trigger each other. Notify a parent in the same handler that changed the state. To reset all state when an input changes, give the subtree a `key` (for example `key={userId}`) instead of an effect.

Reason: effects are an escape hatch. Each extra one is another render and another place for a stale value.

### 5. Every effect cleans up, and lists every input

An effect that fetches, subscribes or starts a timer returns a cleanup. For fetches, set an `ignore` flag (or abort the request) in the cleanup and skip `setState` when it is set. List every reactive value the effect reads as a dependency. Do not put an object or function created during render in the dependency list; move it into the effect or memoize it.

Reason: responses can arrive out of order, so without cleanup an old answer overwrites a newer one. StrictMode (rule 13) exists to expose exactly this.

### 6. Put fetching in a custom hook

Keep fetch logic in a custom hook that returns `{ data, error, loading }` (for example `useData(url)`), and keep components free of raw effects. Render all three states: loading, error and empty.

Reason: one place to fix races and error handling, and one place to swap in a cache library later. The React documentation prefers a framework or a client cache (such as TanStack Query) over raw fetch-in-effect; where the project keeps hand-written hooks, write the safe version, not the shortcut. See `error-handling` and `performance` if installed.

### 7. Keys come from data

Give list items a stable, unique key from the data (a database id, or an id created when the item was created). Never use the array index on a list that can reorder, insert or delete. Never generate a key during render (`Math.random()`, `crypto.randomUUID()`). Use `<Fragment key>` for items that render several nodes. `key` is not passed down as a prop. For an editable list of plain data that must not store ids (a form builder, for example), keep a parallel array of client-only ids that your add, move and remove code updates, and use it as the key.

Reason: a changing key remounts the item and loses its state and focus; an index key attaches the wrong state to the wrong item after a reorder.

### 8. One source of truth for state

Store the minimum. Use one `status` value instead of `isLoading` plus `isDone` plus `isError`. Store `selectedId`, not a copy of the selected object. Keep state local and lift it only as far as the nearest common parent. Avoid deep nesting.

Reason: duplicated or contradictory state gives impossible screens and updates that miss one copy.

### 9. Controlled inputs

A controlled input has a string `value` and an `onChange` that sets it synchronously. Never pass `null` or `undefined` as `value` (it flips the input from controlled to uncontrolled). Use `defaultValue` for an uncontrolled input and `readOnly` for a fixed one.

Reason: an async or missing update makes the caret jump or makes the field read-only.

### 10. Memoize after measuring

Use `useMemo`, `useCallback` and `memo` only when you measured a slow calculation or a re-render that matters, in a production build (a calculation under about a millisecond is not worth it). First try the cheaper fixes: pass children as JSX, move state down, keep rendering pure.

Reason: a memo that is invalidated every render costs more than it saves, and one unstable dependency defeats a whole chain. See `performance` if installed.

### 11. Transitions in 18

The function passed to `startTransition` must update state synchronously; updates after an `await` or `setTimeout` are not marked as transitions. Do not use a transition for the value of a text input. `useDeferredValue` takes only the value (no initial value) and works best with primitives or objects created outside render.

Reason: these are limits of React 18 that were lifted in 19; code written for 19 silently does nothing here.

### 12. Error boundaries are classes, and have limits

An error boundary needs a class with `static getDerivedStateFromError` (return the fallback state) and `componentDidCatch(error, info)` (log `info.componentStack`). It catches errors thrown while rendering, in lifecycle methods and in constructors of the tree below it. It does not catch event handlers, async code (timers, promise callbacks), server rendering, or errors in the boundary itself.

So an error from a data hook must be stored in state and rendered, or re-thrown during render, to reach the boundary:

```jsx
const [error, setError] = useState(null);
useEffect(() => { load().catch(setError); }, []);
if (error) return <ErrorMessage error={error} />;
```

Reason: a `throw` inside a promise callback never reaches the boundary, so the screen stays blank or stale.

### 13. StrictMode off means you compensate

StrictMode is development-only. It calls render functions twice and runs each effect through an extra setup, cleanup, setup cycle. Teams turn it off because the doubled effects show as duplicate fetches and logs. What that hides is missing cleanup, impure renders and deprecated-API use: bugs that already exist but are hard to reproduce in production.

If the project leaves it off, write every effect as if it could mount, unmount and mount again (rule 5), and consider wrapping one subtree in `<StrictMode>` now and then to audit it. Do not "fix" doubled effects by adding refs that skip the second run.

### 14. Lazy-load at module scope

Declare `lazy(() => import('./Screen'))` at the top level of a module, never inside a component, and wrap the result in `<Suspense fallback={...}>`. The imported module needs a default export.

Reason: a `lazy` created inside a component is a new component each render, so its state resets.

### 15. Never render untrusted HTML or untrusted URLs

React escapes text in JSX. The risk is in the raw-HTML prop (its name starts with `dangerously`: use it only on trusted, sanitized content) and in URLs. React 18 renders a script-running URL in `href` or `src` and only warns in development (React 19 throws). Check the scheme of any user-supplied link before you render it, and allow only `http:`, `https:` and `mailto:`:

```jsx
const safe = /^(https?:|mailto:)/i.test(profile.website) ? profile.website : undefined;
return <a href={safe} rel="noopener noreferrer">Website</a>;
```

For redirect targets built from user input (a `next` parameter), parse the value with `new URL(value, location.origin)` and require the same origin. Client-side checks are only for the user's experience: the server must enforce authorization.

### 16. Accessible by default

Use a `<button>` for actions and `<a href>` only for navigation. Label every form control (`htmlFor` in JSX). Use semantic elements instead of extra `div`s. After content changes (a modal closes, a route changes) move focus with a ref. Do not depend on mouse-only handlers: a click-outside listener on `window` breaks keyboard users, so handle focus and blur too. See `responsive-design` if installed, and check WCAG 2.2 for contrast and target size.

### 17. Test behavior, not internals

Test components through what the user sees and does. Import `act` from `react`, not from the test-utils package (18.3 warns about that import). See `testing-library` and `vitest-5` if installed.

## Bad and good

```jsx
// BAD: derived state through an effect (extra render, can drift)
const [full, setFull] = useState('');
useEffect(() => setFull(first + ' ' + last), [first, last]);
// GOOD
const full = first + ' ' + last;
```

```jsx
// BAD: no cleanup, so a slow old response can win
useEffect(() => { fetchUser(id).then(setUser); }, [id]);
// GOOD
useEffect(() => {
  let ignore = false;
  fetchUser(id).then((u) => { if (!ignore) setUser(u); });
  return () => { ignore = true; };
}, [id]);
```

```jsx
// BAD: index key on an editable list
{todos.map((t, i) => <Todo key={i} todo={t} />)}
// GOOD
{todos.map((t) => <Todo key={t.id} todo={t} />)}
```

## Example

**Request:** "The user profile screen sometimes shows the previous user's name after quick navigation."

**What the skill does:**
1. It reads the versions: React 18.3.1, so rule 1 applies.
2. It finds the effect `useEffect(() => { fetch(...).then(r => r.json()).then(setUser); }, [id])` with no cleanup (rule 5) in the component itself (rule 6).
3. It moves the fetch into `useData(url)`, which uses an `ignore` flag, returns `{ data, error, loading }` and also catches non-2xx responses.
4. The component renders the loading, error and empty states. An error is put in state, not thrown from the promise (rule 12).
5. It adds `key={id}` where the screen is used, so the form fields inside reset with the user (rule 4).
6. It reports what changed and the one behavior to check by hand: click through three users quickly and confirm the name always matches the id.

## Constraints

- Plain JavaScript and JSX. TypeScript projects can use the same rules; add types as the project does.
- The rules favor the project's existing choices (hand-written data hooks, class boundary, StrictMode off) and say how to stay safe within them. They do not tell you to rewrite them.
- If the project's own instructions conflict with a rule, follow the project and note the difference in your answer.

## Limitations

- The React documentation is written for 19.x. A few pages used here (StrictMode, `useMemo`, rendering lists, rules of Hooks, choosing state structure) were read in their 19.x form; their core guidance is the same in 18, but some examples mention 19 features.
- The accessibility and testing pages for React 18 are archived and no longer updated.
- The fetch-in-effect pattern is what the React team steers away from. This skill shows how to make it safe; it does not claim it is the best long-term design.
- The URL allow-list and `rel="noopener noreferrer"` are standard web-security practice, not text from the React documentation.
- No end-of-life date for React 18 is published, and I found no official statement about test runners such as Vitest.
- Version numbers and download counts are as of the access date below and change.

## Sources

Accessed 2026-12-10.

- React, *Versions*: latest is 19.3; 18.3.1 (2024-04-26) is the last 18.x release; 18 docs archived at 18.react.dev. https://react.dev/versions
- React, *Versioning policy*: security fixes are backported to affected majors; patch releases for critical bugs only. https://react.dev/community/versioning-policy
- React, *React 19 upgrade guide*: what 18.3 warns about, what 19 removes, the 19 URL error, test-renderer deprecation. https://react.dev/blog/2024/04/25/react-19-upgrade-guide
- React, *React 19*: the list of APIs new in 19. https://react.dev/blog/2024/12/05/react-19
- React, *Rules of Hooks*. https://react.dev/reference/rules/rules-of-hooks
- React, *You Might Not Need an Effect*. https://react.dev/learn/you-might-not-need-an-effect
- React, *useEffect* (cleanup and fetching, the limits of fetch-in-effect). https://react.dev/reference/react/useEffect
- React, *Rendering lists* (keys). https://react.dev/learn/rendering-lists
- React, *Choosing the state structure*. https://react.dev/learn/choosing-the-state-structure
- React 18 docs, *input* (controlled inputs). https://18.react.dev/reference/react-dom/components/input
- React 18 docs, *useTransition* and *useDeferredValue* (synchronous-only, no initial value). https://18.react.dev/reference/react/useTransition and https://18.react.dev/reference/react/useDeferredValue
- React, *React v18.0* (automatic batching, the StrictMode check, Suspense for data). https://react.dev/blog/2022/03/29/react-v18
- React, *useMemo* (when memoizing pays off, how to measure). https://react.dev/reference/react/useMemo
- React, *Component* (error boundaries are classes and what they do not catch). https://react.dev/reference/react/Component
- React, *StrictMode*. https://react.dev/reference/react/StrictMode
- React 18 docs, *lazy*. https://18.react.dev/reference/react/lazy
- React 18 docs, common DOM props (the raw-HTML prop caution). https://18.react.dev/reference/react-dom/components/common
- React blog, *v16.9.0* (the script-URL warning). https://legacy.reactjs.org/blog/2019/08/08/react-v16.9.0.html
- MDN, the JavaScript URL scheme (it runs code). https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Schemes/javascript
- OWASP, *Unvalidated Redirects and Forwards Cheat Sheet*. https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html
- React (legacy), *Accessibility* and *Testing Overview*. https://legacy.reactjs.org/docs/accessibility.html and https://legacy.reactjs.org/docs/testing.html
- Adoption: `react` had 290,415,869 npm downloads in the week 2026-12-03 to 2026-12-09, and 21.9% of them (68,987,638) were 18.x (api.npmjs.org). State of JS 2025: React used by 83.6% of respondents on that item. Stack Overflow Developer Survey 2025: React used by 44.7% of respondents (46.9% of professional developers). https://2025.stateofjs.com/en-US/libraries/ and https://survey.stackoverflow.co/2025/technology/

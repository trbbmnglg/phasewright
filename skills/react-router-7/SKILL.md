---
name: react-router-7
description: "React Router 7 rules for plain JS/JSX apps on React 18 that use declarative (component) mode: BrowserRouter, Routes and Route, nested and layout routes, Outlet, Link and NavLink, useNavigate and Navigate, URL and search params, route guards, safe redirects, 404 routes, error boundaries around routes, lazy routes, scroll handling, testing with MemoryRouter. Fences off data-router and framework-mode APIs and the v8 changes. Use when writing, reviewing or debugging routing code in an app on react-router 7.x. Not for react-router 6 or 8, data routers (createBrowserRouter, loaders, actions), framework mode, or server rendering."
license: MIT
metadata:
  title: "React Router 7"
  tags: "react-router,routing,react,frontend"
  featured: "false"
  order: "13"
  version: "1.0.0"
---

# React Router 7

Rules for writing and reviewing routing code in a React Router 7 app that uses declarative mode, with the reason for each. They hold for a plain JS/JSX app on React 18 built with a bundler such as Vite.

## Check the version first

Before you apply anything here, read the installed versions (`react-router`, `react-router-dom` if present, `react` and `react-dom` in `package.json` or the lock file). Then look at how the router is mounted.

- **7.x:** follow this skill. 7.18.7 is the newest 7.x (npm tag `version-7`). Use 7.9.6 or newer: earlier 7.x has an open-redirect bug (rule 10). 7 keeps receiving security updates; no end-of-life date is announced.
- **8.x:** this skill is not the right guide. 8.0.0 (2026-06-17) needs React 19.2.7 or newer, Node 22.22 or newer and Vite 7 or newer, is ESM-only, and removes `react-router-dom`. A React 18 app cannot move to 8; upgrade React first.
- **6.x:** end of life since 2026-06-17 (the 8.0.0 release date), so it gets no security fixes. The v6 to v7 guide says 7 has no breaking changes if all future flags are on. Two flags matter under `<BrowserRouter>`: `v7_relativeSplatPath` (rule 16) and `v7_startTransition` (rule 14).
- **Mode:** `<BrowserRouter>` with `<Routes>` is declarative mode, which this skill covers. `createBrowserRouter` with `RouterProvider` is data mode, and the Vite plugin is framework mode: use their docs instead.
- **Docs:** reactrouter.com now serves the v8 docs. The v7 docs are at versioned paths such as `reactrouter.com/7.18.7/...`, and the 7.18.7 package ships its own copy in `node_modules/react-router/docs/`. Many pages carry a `[MODES: ...]` marker; only `declarative` pages apply.

## When to use and when not to

Use it when you write or review routes, links, navigation, URL parameters, route guards, redirects, 404 pages, route-level error handling, lazy-loaded screens or routed-component tests in an app with `<BrowserRouter>`.

Not for: React Router 6 or 8, data routers or framework mode, server rendering, React itself (see `react-18` if installed), build configuration (see `vite-6` if installed), styling (see `tailwind-css-3` if installed), the API behind the routes (see `express-5` and `error-handling` if installed), or test tooling (see `testing-library`, `vitest-5` and `playwright` if installed).

## Rules

Each rule has a reason. When a rule and the project's own conventions disagree, say so and follow the project.

### 1. Stay on 7.x while the app is on React 18

Keep `react-router` on a `^7` range (for example `"^7.18.7"`) in `package.json`. Never install the `latest` tag.

Reason: `latest` is 8.x, which needs React 19.2.7 or newer, so the same install command gives a different major than `react-router-dom` (frozen at 7.18.7).

### 2. Import from `react-router`

Import `BrowserRouter`, `Routes`, `Route`, `Link`, hooks and the rest from `react-router`. Do not add `react-router-dom` imports; change them when you touch a file. List `react-router` in `dependencies` when you do (a project that lists only `react-router-dom` gets it indirectly). On 7.x the change is only the import path.

Reason: 7 merged the two packages, and 8 removes `react-router-dom`.

### 3. In declarative mode, use declarative APIs only

Do not use route `loader` or `action`, `useLoaderData`, `useFetcher`, `errorElement`, `useRouteError`, `useNavigation`, `useBlocker`, `<ScrollRestoration>`, route `lazy`, `RouterProvider` or `createRoutesStub`. Check the `[MODES]` marker on a docs page before you copy from it. For unsaved changes, `useBlocker` needs a data router: in declarative mode use a `beforeunload` listener for reload and close, and check before your own navigation calls. Back-button and link navigation cannot be blocked cleanly there.

Reason: these need a data router and are not available under `<BrowserRouter>`.

### 4. Read version-matched docs

Use `node_modules/react-router/docs/` or the `7.18.7` paths, not the default site. Re-check a v7 page before you rely on an option you only saw on a v8 page.

Reason: the default site describes v8, and the 7.18.7 Link page says `prefetch`, `discover` and `viewTransition` are not for declarative mode.

### 5. Share UI with nested routes and `<Outlet />`

Put shared UI in a parent route that renders `<Outlet />`. Use a route with no `path` as a layout for wrappers such as an app shell or an auth wrapper. Use an `index` route for the default child; it cannot have children.

Reason: a child path includes its parent's, and the layout route adds UI nesting without adding URL segments.

### 6. Name segments once, and add a 404 route

Read path params with `useParams` (`:id`; `:lang?` for optional; `files/*` gives `params["*"]`). Do not repeat a segment name in one path. End the route list with a catch-all `Route` whose `path` is `*` and whose `element` is your not-found page.

Reason: a later segment with the same name overrides the earlier value, and a splat route is how you match any URL no other route claims.

### 7. `Link` and `NavLink` for the user, `useNavigate` for the rest

Use `<Link>` for ordinary navigation and `<NavLink>` when you need active state (`isActive` in its `className`, `style` or `children` callbacks). Reserve `useNavigate` for navigation the user did not click: after a submit completes, an inactivity logout, a timed screen.

Reason: links give keyboard use, open in new tab, right-click menus and accessibility labels; a clickable `div` loses all of them. `NavLink` also tells assistive technology which link is the current page.

### 8. Never call `navigate()` during render

Call it in an event handler or an effect. To redirect while rendering, return a `Navigate` element with its `to` prop set and `replace` on.

Reason: 7.18.7 warns "You should call navigate() in a React.useEffect(), not when your component is first rendered". The docs prefer `useNavigate` over `<Navigate>`, but declarative mode has no loader to redirect from, so `<Navigate>` is the tool for guards and old-URL redirects.

### 9. Guard routes with a layout route

A guard is a layout route element that returns an `Outlet` when the user may enter, and otherwise a `Navigate` element to the login path with `replace` on and the current location passed in its `state` as `from`. After login, `navigate(from, { replace: true })` with a validated `from` (rule 10). A wrapper component around each page (a `RoleRoute` that takes the allowed roles and the page as children) does the same job when each route has its own roles, and an app with no login page redirects to a safe route with `replace` instead.

Reason: one guard covers every child route. It is only for user experience: the API must enforce authorization.

### 10. Keep user-supplied URLs out of navigation

Never pass a query value such as `next` or a `location.state.from` straight to `navigate()`, `<Link to>` or `<Navigate to>`. Parse it with `new URL(value, window.location.origin)`, check the origin matches, and navigate to its path, search and hash; otherwise go to `/`. For an external link use a plain `<a>` with a checked `http:` or `https:` URL, because `<Link>` is for in-app routes and React 18 renders a script-running URL scheme in `href` with only a warning (see `react-18` if installed).

Reason: an advisory (GHSA-9jcx-v3wj-wh4m, fixed in 7.9.6) covered external redirects when untrusted content reached navigation paths, and OWASP says to avoid user-controlled destinations. `location.state` is `history.state`, so the client controls it. A second advisory (GHSA-2w69-qvjg-hvjx, fixed in 7.12.0) does not affect declarative mode.

### 11. URL values are untrusted strings, updated once

Parse and validate `useParams` and `useSearchParams` values; they are strings or `undefined`. Change search params with one setter call per update and never mutate `searchParams` directly.

Reason: the functional form of `setSearchParams` does not queue like `setState`, so two calls in the same tick do not build on each other, and mutating without the setter leaves the URL out of date. The setter also causes a navigation.

### 12. Use `replace` for redirects; be careful with `navigate(-1)`

Pass `replace` for guard bounces and redirects so Back does not return to the redirecting URL. Do not make `navigate(-1)` the only way back; give a `Link` as the fallback.

Reason: with no previous entry, or an entry from another site, `navigate(number)` goes nowhere useful or leaves the app.

### 13. Wrap routes in a class error boundary

There is no `errorElement` in declarative mode, so put a class error boundary (see `react-18` if installed) around `<Routes>` or around route elements. Key it by the pathname so it clears after navigation:

```jsx
function RoutedBoundary({ children }) {
  const { pathname } = useLocation();
  return <ErrorBoundary key={pathname}>{children}</ErrorBoundary>;
}
```

Reason: declarative mode gives routes no error screen of their own, and a boundary keyed by pathname starts fresh on each page instead of keeping the old error. This pattern is built from documented parts; no routing page gives it.

### 14. Lazy-load with module-scope `React.lazy` and `<Suspense>`

Declare `lazy(() => import('./Screen'))` at the top of a module, never inside a component, and wrap `<Routes>` or the elements in `<Suspense fallback={...}>`.

Reason: a `lazy` created in a component is a new component each render, so its state resets. 7 wraps router state updates in `React.startTransition`, so the visible page stays while the next chunk loads. A router can opt out with its `useTransitions` prop.

### 15. Handle scroll yourself

Use `useLocation()` in an effect keyed on `location` (for example scroll to top when `pathname` changes).

Reason: `<ScrollRestoration>` is not available in declarative mode, and `useLocation` changes on every navigation.

### 16. Check relative links in splat and layout routes

A `to` without a leading `/` is relative. By default (`relative="route"`) it resolves against the route hierarchy, and index and layout routes have no path so they are not counted. Inside a `dashboard/*` route, v7 needs `../sibling`; split the route into a parent and a `path="*"` child.

Reason: old v6 tutorials show relative links that now resolve one level differently.

### 17. Test routed components in a `MemoryRouter`

Render the component inside a `MemoryRouter` whose `initialEntries` holds the path (for example `/items/3`), with a `Routes` and a `Route` whose `path` is `/items/:id` and whose `element` is the component, so it receives params. In test code outside the DOM, import from `react-router`, not `react-router/dom`. See `testing-library` and `vitest-5` if installed.

Reason: `createRoutesStub` is documented for data and framework modes only, and the 7.18.7 docs have no declarative testing page.

## Bad and good

```jsx
// BAD: navigate during render
function Guard({ user, children }) {
  const navigate = useNavigate();
  if (!user) navigate('/login');
  return children;
}
// GOOD: layout route guard
function RequireAuth({ user }) {
  const location = useLocation();
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />;
}
```

```jsx
// BAD: open redirect
navigate(new URLSearchParams(location.search).get('next'));
// GOOD: same origin only
const raw = new URLSearchParams(location.search).get('next') || '/';
const u = new URL(raw, window.location.origin);
navigate(u.origin === window.location.origin ? u.pathname + u.search + u.hash : '/', { replace: true });
```

```jsx
// BAD: a clickable div
<div onClick={() => navigate(`/items/${id}`)}>{name}</div>
// GOOD
<Link to={`/items/${id}`}>{name}</Link>
```

```jsx
// BAD: two setters in one tick; the second overwrites the first
setSearchParams((p) => { p.set('page', '1'); return p; });
setSearchParams((p) => { p.set('q', q); return p; });
// GOOD: one update
setSearchParams((p) => { p.set('page', '1'); p.set('q', q); return p; });
```

## Example

**Request:** "After login the app sends people to whatever the next parameter says, and Back keeps returning to the login page."

**What the skill does:**
1. It reads the versions: react-router 7.18.7 and React 18.3.1, mounted with `<BrowserRouter>`, so this is declarative mode and rules 1 and 3 apply.
2. It finds `navigate(params.get('next'))` after login (rule 10) and a `Guard` component that calls `navigate('/login')` while rendering (rule 8), neither with `replace` (rule 12).
3. It replaces the guard with a layout route that returns an `Outlet`, or a `Navigate` element to the login path with `replace` and the location in `state` (rule 9).
4. After login it builds a `URL` from `state.from` or `next`, requires the same origin, and calls `navigate(path, { replace: true })`; any other value goes to `/`.
5. It changes the imports from `react-router-dom` to `react-router` in the files it touched (rule 2).
6. It reports what changed and the behavior to check by hand: open the app signed out, sign in with an outside URL in `next` and confirm you land on `/`, then press Back and confirm you do not return to the login page.

## Constraints

- Plain JavaScript and JSX. TypeScript projects can use the same rules; add types as the project does.
- Declarative mode only. If the app uses a data router or framework mode, say so and use the docs for that mode.
- Client-side guards are for user experience. The server must check authorization on every request.
- If the project's own instructions conflict with a rule, follow the project and note the difference in your answer.

## Limitations

- The live docs are v8. Some pages read (Navigate, useNavigate, useSearchParams, ScrollRestoration) were the v8 versions, though the behavior cited here matches the 7.18.7 package. Re-check a v7 path before you quote an option that only the v8 page shows.
- The declarative docs are thin (three start pages: routing, navigating, URL values). Guards, scroll handling, error boundaries and testing are assembled from documented parts, not taken from a dedicated page. The pathname-keyed boundary and scroll-to-top recipes are derived patterns, not quotes.
- No end-of-support date for 7 was found, and no official v7 protected-route example. How `NavLink end` behaves is not explained on the page read. The 7.18.7 type docs mark `prefetch` and `discover` as framework-only; neither applies to declarative mode.
- The 7.18.7 release date (24 November) is shown on GitHub without a year; 2026 is inferred.
- No router-specific figures were found in the State of JS or Stack Overflow 2025 surveys.
- Version numbers and download counts are as of the access date below and change.

## Sources

Accessed 2026-12-10.

- npm, `react-router` versions: 8.5.4 latest, 7.x patches through 7.18.7. https://www.npmjs.com/package/react-router?activeTab=versions
- npm dist-tags: `latest` 8.5.4, `version-7` 7.18.7, `version-6` 6.30.6; `react-router-dom` `latest` 7.18.7. https://registry.npmjs.org/-/package/react-router/dist-tags and https://registry.npmjs.org/-/package/react-router-dom/dist-tags
- React Router, *Changelog* (v8.0.0 minimums and removals, v7.12.0 advisories). https://reactrouter.com/changelog
- Remix, *React Router v8* (v7 security updates, v6 end of life). https://remix.run/blog/react-router-v8.md
- React Router 7.18.7 npm package (package.json, CHANGELOG, `docs/` folder with the v6 to v7 guide, warning strings, type docs). https://registry.npmjs.org/react-router/-/react-router-7.18.7.tgz
- React Router, *Upgrading from v7* (the v7 to v8 steps). https://reactrouter.com/upgrading/v7
- React Router, *Modes* (declarative, data, framework). https://reactrouter.com/start/modes
- React Router, *Routing* (declarative). https://reactrouter.com/start/declarative/routing
- React Router, *URL values* (declarative). https://reactrouter.com/start/declarative/url-values
- React Router, *Navigating* (declarative). https://reactrouter.com/start/declarative/navigating
- React Router, *useSearchParams*, *useNavigate*, *Navigate* and *ScrollRestoration*. https://reactrouter.com/api/hooks/useSearchParams , https://reactrouter.com/api/hooks/useNavigate , https://reactrouter.com/api/components/Navigate and https://reactrouter.com/api/components/ScrollRestoration
- React Router 7.18.7, *Link* (versioned docs, relative links). https://reactrouter.com/7.18.7/api/components/Link
- GitHub advisory GHSA-9jcx-v3wj-wh4m, unexpected external redirect via untrusted paths (affects 7.0.0 to 7.9.5, fixed in 7.9.6). https://github.com/advisories/GHSA-9jcx-v3wj-wh4m
- GitHub advisory GHSA-2w69-qvjg-hvjx, XSS via open redirects (fixed in 7.12.0, not declarative mode). https://github.com/advisories/GHSA-2w69-qvjg-hvjx
- OWASP, *Unvalidated Redirects and Forwards Cheat Sheet*. https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html
- React 18 docs, *useTransition* (transitions keep the visible page) and *lazy*. https://18.react.dev/reference/react/useTransition and https://18.react.dev/reference/react/lazy
- React, *React 19 upgrade guide* and the React v16.9.0 post (script-running URLs in `href`). https://react.dev/blog/2024/04/25/react-19-upgrade-guide and https://legacy.reactjs.org/blog/2019/08/08/react-v16.9.0.html
- Adoption: `react-router` had 85,674,440 npm downloads and `react-router-dom` 61,781,677 in the week 2026-12-03 to 2026-12-09; by major, 7.x was 46.5% of `react-router` downloads, 6.x 29.3%, 8.x 14.0% and 5.x 9.2% (includes CI and transitive installs). State of React 2025: 72.2% of respondents on that item had used React Router. https://api.npmjs.org/downloads/point/last-week/react-router , https://api.npmjs.org/versions/react-router/last-week and https://2025.stateofreact.com/en-US/libraries/

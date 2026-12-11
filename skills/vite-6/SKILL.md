---
name: vite-6
description: "Vite 6 rules for plain JS/JSX single-page apps on Vite 6.4.x: the security floor and dev-server exposure, env variables and what reaches the browser bundle, server.proxy for a local API, public and imported assets, base path, code splitting, build target, sourcemaps, React Fast Refresh limits, inline Vitest config, and what changes at Vite 7 and 8. Use when writing, reviewing or debugging vite.config.js, env files, the dev server or the production build in a Vite 6 project. Not for Vite 7 or 8 projects (Rolldown), server rendering, library mode, framework-specific setups, or writing the tests themselves."
license: MIT
metadata:
  title: "Vite 6"
  tags: "vite,build,frontend,tooling"
  featured: "false"
  order: "11"
  version: "1.0.0"
---

# Vite 6

Rules for configuring and running Vite 6, with the reason for each. They hold for a plain JS/JSX single-page app with `@vitejs/plugin-react`, a dev proxy to a local API, and optional inline Vitest config.

## Check the version first

Before you apply anything here, read the installed versions (`vite`, `@vitejs/plugin-react` and `vitest` in `package.json` or the lock file) and the Node version the project runs on (`engines`, `.nvmrc`, CI).

- **6.4.x:** follow this skill, at 6.4.6 or newer (2026-11-09, the npm `previous` tag). Earlier 6.4.x has a critical dev-server remote code execution bug (rule 1). The releases page lists "vite@6.4: Security patches only".
- **7.x or 8.x:** this skill is not the right guide. 8 replaces esbuild and Rollup with Rolldown and Oxc and renames options. The latest is 8.4.2 (npm `latest`). Support: 8.4 gets regular patches, 7.3 and 8.3 important fixes and security, 8.2 security only.
- **5.x or older:** no longer supported by the releases page. Plan an upgrade.
- **Node:** Vite 6 runs on Node 18, 20 and 22 or newer. Node 18 reached end of life on 2025-04-30 and Node 20 on 2026-04-30. Node 22.12 or newer is the safe floor (rule 3).
- **Other tools:** `@vitejs/plugin-react` 4.x supports Vite up to 7; Vite 8 needs plugin 5.2 or newer. Vitest 5 needs Vite 6.4.0 or newer and Node 22.12 or newer; Vitest 4 needs Node 20 or newer.
- **Docs:** the Vite 6 docs are at v6.vite.dev. The default vite.dev site describes Vite 8.

## When to use and when not to

Use it when you write or review `vite.config.js`, `.env` files, the dev server and its proxy, asset handling, code splitting or the production build of a Vite 6 app.

Not for: Vite 7 or 8, server rendering, library mode, the Environment API (experimental in 6 and not needed for a plain SPA), React code (see `react-18` if installed), routing (see `react-router-7` if installed), the API behind the proxy (see `express-5` if installed), styling (see `tailwind-css-3` if installed), writing tests (see `vitest-5` and `playwright` if installed), or runtime speed (see `performance` if installed).

## Rules

Each rule has a reason. When a rule and the project's own conventions disagree, say so and follow the project.

### 1. Pin `vite` to 6.4.6 or newer

Use `"vite": "^6.4.6"` in `package.json` and refresh the lock file. Do not leave a lock file on 6.4.0 to 6.4.5. What runs is the version in the lock file (check with `npm ls vite`); raising the range to `^6.4.6` makes a later install refuse an older resolution and records the floor.

Reason: 6.4.6 fixes a critical remote code execution through a virtual module (advisory GHSA-p4f5-76q4-ffq7). That advisory and the high 2026 WebSocket file-read advisory apply to apps that expose the dev server through `--host` or `server.host`; a high 2026 launch-editor advisory (fixed in 6.4.4) affects Windows without that condition. No workaround is listed except upgrading.

### 2. Treat 6.4 as security-only and plan the move

Keep new work off options that Vite 7 or 8 changes. Plan 6 to 7 to 8 before Vite 9, which is expected to end support for 6.x. From 6 to 7: Node 20.19 or 22.12 or newer, a higher default `build.target` (Chrome 87 to 107, Safari 14 to 16), no Sass legacy API, no `splitVendorChunkPlugin`. From 7 to 8: Rolldown and Oxc, `rollupOptions` becomes `rolldownOptions`, the object form of `manualChunks` is removed, and `@vitejs/plugin-react` must be 5.2 or newer.

Reason: no official source says to stay on 6. 6.4 is the second-to-last major and gets security patches only; that it ends when Vite 9 ships is an inference, and no date for Vite 9 has been published.

### 3. Run on Node 22.12 or newer

Reason: Node 18 and 20 are end of life, Vite 7 and 8 need 20.19 or 22.12 or newer, and Vitest 5 needs 22.12 or newer. Moving now removes one blocker from every later upgrade.

### 4. Write Vite 6 option names

Use `build.rollupOptions` and the Vite 6 defaults. Do not write `rolldownOptions`, `oxc` or the `baseline-widely-available` target.

Reason: those are Vite 7 and 8 names, and the current docs and many search results describe them.

### 5. Never put a secret in a `VITE_` variable

Only `VITE_`-prefixed variables reach client code, and they are inlined into the bundle at build time. Keep secrets in the API server and let the browser call `/api/...`. Keep `*.local` env files in `.gitignore`.

Reason: the docs say `VITE_*` variables should not contain sensitive information, and anyone can read the built JavaScript.

### 6. Never set `envPrefix: ''` or define all of `process.env`

Do not write `define: { 'process.env': process.env }`.

Reason: the docs warn that an empty prefix exposes all your env variables. `define` is static replacement (strings are inserted as raw expressions), so defining the whole object copies the build machine's environment into the bundle. That second effect follows from the documented mechanism; no doc example shows it.

### 7. `loadEnv` is for node-side config only

When `vite.config.js` needs a value from `.env` (a proxy target, a port), use the function form of `defineConfig` and `loadEnv(mode, process.cwd(), '')`. Never pass its result into `define`. Restart the dev server after you edit an env file.

Reason: Vite does not load `.env` files into the config by default, and the empty prefix in `loadEnv` also returns variables without `VITE_`. Env files are read at startup.

### 8. Keep the dev server on localhost

Leave `server.host` at its default. Never set `server.allowedHosts: true` or `server.cors: true`; list each host explicitly. For a phone or tunnel test, on 6.4.6 or newer, set `server.host` only for the test (never on shared or public Wi-Fi) and list the hostname.

Reason: `true` or `0.0.0.0` listens on LAN and public addresses, and `allowedHosts: true` lets any website send requests to the dev server (DNS rebinding). Defaults already allow localhost, `.localhost` and IP addresses.

### 9. Leave `server.fs.strict` on

Extend `server.fs.allow` with `searchForWorkspaceRoot` instead of loosening it. If you override `server.fs.deny`, copy the default list and add to it: setting it replaces the defaults (Vite 6 defaults: `.env`, `.env.*`, `*.{crt,pem}`, `**/.git/**`; newer docs add more key and config files).

Reason: this setting limits which files the dev server may serve, and many Vite 6 advisories were bypasses of the deny list. The `public` directory is not covered by the deny list.

### 10. `server.proxy` is a dev tool

Proxy the local API with a key per path prefix (`'/api'`), `changeOrigin: true` when the target serves by host name or checks the `Host` header (a local API that ignores it works with the string shorthand) and, if needed, `ws: true`. Production routing belongs to the real server or a reverse proxy. Avoid `rewriteWsOrigin`. A `bypass` function also runs for WebSocket upgrades since Vite 6, where `res` is `undefined`.

Reason: the proxy exists only in `vite` and `vite preview`, so it does nothing in a deployed build. Vite does not check the origin of WebSocket requests before proxying, and `rewriteWsOrigin` can leave the proxying open to CSRF attacks.

### 11. `vite preview` is not a production server

Use it to look at a build locally (port 4173). Serve `dist/` from a real static host or server.

Reason: the docs say it is not meant as a production server.

### 12. Import assets that code uses; put fixed-name files in `public/`

Import an image or font from code to get a hashed URL that is safe to cache for long. Put files that need a fixed name in `public/`, and refer to them with root-absolute paths (`/fonts/brand.woff2`), never relative paths and never imports from `public/`. If the app is served from a sub-path, set `base` and use `import.meta.env.BASE_URL` in code.

Reason: public files are served at `/` and copied as they are, without hashing. Root-absolute references assume `base: '/'`.

### 13. Split by route first, then by measurement

Use `React.lazy(() => import(...))` declared at module top level, with `<Suspense>`. Use `build.rollupOptions.output.manualChunks` (function form) only for a measured problem. Do not raise `chunkSizeWarningLimit` (500 kB, before compression) to silence the warning. Add a listener for the `vite:preloadError` event that reloads the page, so a tab opened before a deploy recovers when a chunk is gone.

Reason: lazy components declared inside other components reset on each render. The object form of `manualChunks` is removed in Vite 8.

### 14. Keep the default `build.target` unless you have browser data

In Vite 6 the default `'modules'` means es2020, edge88, firefox78, chrome87 and safari14. Vite only lowers syntax; it does not add polyfills. Browsers older than that need `@vitejs/plugin-legacy`.

Reason: the target only lowers syntax, and Vite adds no polyfills.

### 15. Production sourcemaps stay off or hidden

`build.sourcemap` is `false` by default. Use `'hidden'` (no sourcemap comment in the output) if you upload maps to an error tracker, and keep the `.map` files off the public site.

Reason: public `.map` files expose the original source.

### 16. Component files export only components

Move hooks, constants and helpers that change into separate modules. Lint with the Fast Refresh rule (see `eslint` if installed).

Reason: when a non-component export in a component file changes, Fast Refresh invalidates the module instead of updating it in place, so state is lost. Constants beside a component are fine.

### 17. One test config

Put Vitest options in a `test` key in `vite.config.js`, or in a `vitest.config.js` that uses `mergeConfig` with the Vite config; never both unmerged. See `vitest-5` if installed.

Reason: if a `vitest.config.*` file exists it wins and the `test` block in `vite.config.js` is ignored.

### 18. Restart with `--force` after editing a linked or patched dependency

List imports the scanner cannot see (for example plugin-generated ones) in `optimizeDeps.include`. A linked monorepo package must be ESM or be included.

Reason: pre-bundling is dev-only and cached in `node_modules/.vite`. The browser caches those files as immutable, so a stale copy can hide your edit; turn the cache off in devtools when you debug.

## Bad and good

```js
// BAD: a secret in the client bundle
// .env  ->  VITE_PAYMENT_SECRET=<secret value>
fetch(url, { headers: { Authorization: import.meta.env.VITE_PAYMENT_SECRET } });
// GOOD: the secret stays in the API server; the browser calls /api/*
fetch('/api/charge', { method: 'POST', body });
```

```js
// BAD: the whole environment in the bundle, dev server open to the network
export default defineConfig({
  define: { 'process.env': process.env },
  server: { host: true, allowedHosts: true },
});
// GOOD: node-side env only, localhost, a proxy for the API
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react()],
    server: { port: 5173, proxy: { '/api': { target: env.API_URL ?? 'http://localhost:3001', changeOrigin: true } } },
    test: { environment: 'jsdom', setupFiles: './src/test/setup.js' },
  };
});
```

```jsx
// BAD: lazy inside a component (state resets every render)
function App() { const Admin = lazy(() => import('./Admin')); /* ... */ }
// GOOD
const Admin = lazy(() => import('./Admin'));
```

```jsx
// BAD: Button.jsx also exports a hook, so Fast Refresh cannot keep state
export function Button() {}
export function useButtonTheme() {}
// GOOD: Button.jsx exports only Button; useButtonTheme.js holds the hook
```

## Example

**Request:** "I want to open the dev server on my phone over Wi-Fi. A teammate said to set host and allowedHosts to true."

**What the skill does:**
1. It reads the versions: vite 6.4.3, `@vitejs/plugin-react` 4, Node 20. Vite is below the floor (rule 1) and Node 20 is end of life (rule 3).
2. It raises `vite` to `^6.4.6`, refreshes the lock file, and moves the project to Node 22.12 or newer.
3. It declines `allowedHosts: true` and `cors: true` and explains why (rule 8). For the phone test it sets `server.host` only for the test, not on shared Wi-Fi, and lists the exact hostname in `allowedHosts`.
4. It checks that `/api` still goes through `server.proxy` and that no secret sits in a `VITE_` variable (rules 5 and 10).
5. It reports what changed and the behavior to check by hand: load the app on the phone, call an API route, then remove `host` and confirm only localhost works.

## Constraints

- Plain JavaScript and JSX. TypeScript projects can use the same rules; add types as the project does.
- Vite 6 only. Proxy, HMR, `fs` limits and `allowedHosts` are dev-server features; they do nothing for the deployed site.
- Use the project's existing choices (inline Vitest config, esbuild defaults) and say how to stay safe within them. Do not tell the project to migrate in the same change.
- If the project's own instructions conflict with a rule, follow the project and note the difference in your answer.

## Limitations

- The Vite 6 docs live at v6.vite.dev; vite.dev describes Vite 8. Always check the page for your version.
- No date for Vite 9 was found, so the end of 6.x support has no date.
- That a built `dist/` is unaffected by the 2026 dev-server advisories is my reading of their text (they describe dev-server request handlers), not an official statement. Advisory ids were read from GitHub's advisory data; only the critical advisory's CVE number was cross-checked (on OSV, which mirrors the CVE list).
- The warning about `define` with `process.env` follows from how `define` is documented; no official example shows it.
- State of JS 2025 percentages for Vite could not be read as text on the official page (the charts load in the browser), so none are quoted here.
- Version numbers and download counts are as of the access date below and change.

## Sources

Accessed 2026-12-10.

- Vite, *Releases* (support levels). https://vite.dev/releases
- npm registry, `vite`: dist-tags (`latest` 8.4.2, `previous` 6.4.6), publish dates, engines. https://registry.npmjs.org/vite
- Vite, *Announcing Vite 6* and *Announcing Vite 8*. https://vite.dev/blog/announcing-vite6 and https://vite.dev/blog/announcing-vite8
- Vite 6 docs, *Migration from v5*. https://v6.vite.dev/guide/migration
- Vite 7 docs, *Migration from v6*. https://v7.vite.dev/guide/migration
- Vite, *Migration from v7* (Vite 8). https://vite.dev/guide/migration
- Vite 6 docs, *Configuring Vite*, *Shared options*, *Server options* and *Build options*. https://v6.vite.dev/config/ , https://v6.vite.dev/config/shared-options , https://v6.vite.dev/config/server-options and https://v6.vite.dev/config/build-options
- Vite, *Server options* (current default lists). https://vite.dev/config/server-options
- Vite 6 docs, *Env variables and modes*, *Static asset handling*, *Building for production*, *Deploying a static site*, *Using plugins* and *Dependency pre-bundling*. https://v6.vite.dev/guide/env-and-mode , https://v6.vite.dev/guide/assets , https://v6.vite.dev/guide/build , https://v6.vite.dev/guide/static-deploy , https://v6.vite.dev/guide/using-plugins and https://v6.vite.dev/guide/dep-pre-bundling
- Vite security advisories, including GHSA-p4f5-76q4-ffq7 (critical, dev-server remote code execution, fixed in 6.4.6; listed as CVE-2026-140097, not in GitHub's global advisory list at review time). https://osv.dev/vulnerability/CVE-2026-140097
- Node.js, *Release schedule* (end-of-life dates for Node 18, 20, 22). https://nodejs.org/en/about/previous-releases
- npm registry, `@vitejs/plugin-react` and `vitest` (peer ranges and engines). https://registry.npmjs.org/@vitejs/plugin-react and https://registry.npmjs.org/vitest
- npm, `@vitejs/plugin-react` package page (its README lists the Fast Refresh limits). https://www.npmjs.com/package/@vitejs/plugin-react
- Vitest, *Configuring Vitest* (inline `test` key, `mergeConfig`). https://vitest.dev/config/
- React, *lazy* (declare at module top level). https://react.dev/reference/react/lazy
- React, *Build a React app from scratch* (Vite listed first among build tools). https://react.dev/learn/build-a-react-app-from-scratch
- State of JS 2025, *Build tools* (10,661 respondents; "configuration and setup remain the most pressing issue"). https://2025.stateofjs.com/en-US/libraries/build-tools/
- Adoption: `vite` had 311,913,774 npm downloads in the week 2026-12-03 to 2026-12-09 (`@vitejs/plugin-react` 154,565,668; `vitest` 205,754,283), from api.npmjs.org. https://api.npmjs.org/downloads/point/last-week/vite

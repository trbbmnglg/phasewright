---
name: express-5
description: "Node.js 22+ with Express 5 rules for plain JavaScript ES module API servers: the v4-to-v5 changes (path syntax, async errors, removed signatures, query parser), the 404 and error handler, input validation, body limits, security headers, CORS, trust proxy, files and uploads, outbound requests, shutdown, config and tests, each with its Node version gate. Use when writing, reviewing or upgrading Express 5 routes, middleware or server startup. Not for Express 4 apps, other web frameworks, browser code or database access."
license: MIT
metadata:
  title: "Node.js 22+ with Express 5"
  tags: "express,nodejs,api,backend"
  featured: "false"
  order: "14"
  version: "1.0.0"
---

# Node.js 22+ with Express 5

Rules for writing and reviewing Express 5 servers on Node 22.13 or newer, with the reason for each. Version gates are stated where they apply.

## Check the version first

Before you apply anything here, run `node --version` and read `express` and the `engines` field in `package.json` or the lock file.

- **Express 5.x:** follow this skill. 5.3.0 (2026-10-09) is `latest` on npm; prefer it or newer: it updates body-parser (an invalid `limit` used to disable size enforcement silently; it now throws) and `qs` (denial-of-service fixes). 5.2.0 (2025-12-01) shipped a query-parser breaking change that 5.2.1 reverted the same day; do not pin it. v5 became `latest` on 2025-03-31; its proposed end of life is no sooner than 2027-04-01 ("goals not commitments").
- **4.x:** this skill is not the right guide; rules 1, 2 and 6 would break a v4 app. 4.22.3 (2026-09-14) is the latest 4.x. v4 has been in maintenance since 2025-04-01; its proposed end of life is no sooner than 2026-10-01 (it may be extended).
- **Node:** the floor is 22.13+: set `engines` to it and use no Node API newer than it without a fallback. Express 5 still declares `node >= 18`, but Node 18 is end of life and Node 20 ended on 2026-04-30. Node 22 is Maintenance LTS (end of life 2027-04-30), 24 is Maintenance LTS (end 2028-04-30), 26 is Active LTS since 2026-10-28 (end 2029-04-30). Production should use an Active or Maintenance LTS line.

Version gates to check before you use a feature:

- `req.signal` (abort on client disconnect): Node 24.16.0+ on the 24 line, 26.7.0+ on 26 (the Express performance page); not on 22.
- `node --env-file` and `process.loadEnvFile()`: stable from Node 22.21.0 and 24.10.0; `--env-file-if-exists` needs 22.9.0+.
- `server[Symbol.asyncDispose]()`: stable from Node 24.2.0.
- Node permission model: stable from 22.13.0; a seat belt for trusted code, not a sandbox, and it does not guard `node:sqlite` files.

## When to use and when not to

Use it when you write, review or upgrade Express 5 routes, middleware, error handling, startup, shutdown or their tests.

Not for: Express 4 apps, other web frameworks, browser code (see `react-18` and `react-router-7` if installed), database access (see `sqlite` if installed), general error-response conventions (see `error-handling` if installed), a test runner other than `node:test` (see `vitest-5` if installed), or speed work (see `performance` if installed).

## Rules

Each rule has a reason. When a rule and the project's own conventions disagree, say so and follow the project.

### 1. Use Express 5 path syntax

Name every wildcard (`/*splat`); it does not match `/`, so use `/{*splat}` to include it. Wildcard values are arrays. Optional parts use braces (`/:file{.:ext}`); `?` is gone. Regular-expression characters are not supported (use an array of paths), and `()[]?+!` are reserved and need a backslash. Keep patterns simple: two parameters in one segment was the shape of a path-to-regexp ReDoS advisory (CVE-2024-45296).

Reason: Express 5 uses path-to-regexp 8, so v4 patterns are invalid or mean something else.

### 2. Do not wrap async handlers

Write `async` handlers and let them reject; Express 5 forwards a rejected promise to `next(err)`. Return promise chains. Callback APIs and timers still need `next(err)` or `try`/`catch`.

Reason: wrapper helpers add nothing in 5, and an unreturned chain loses its error.

### 3. A 404 handler, then one error handler last

Register one 404 handler, then one four-argument `(err, req, res, next)` handler after every route. If it does not call `next`, it must end the response or the request hangs. If `res.headersSent` is true, delegate to the default handler with `next(err)`. The default handler reads `err.status` or `err.statusCode` (anything outside 4xx and 5xx becomes 500).

Reason: replacing the default pages reduces fingerprinting.

### 4. Do not leak internals

Never send `err.stack` or the message of an unexpected error to the client. Map known errors to a status and a fixed safe message, and log the rest with a request id. Keep secrets and personal data out of logs, and sanitize logged request values.

Reason: the default handler sends the stack unless `NODE_ENV=production`, and OWASP asks for generic messages.

### 5. Validate at the route boundary

Treat `req.body`, `req.query` and `req.params` as untrusted and check shape and type against a list of accepted values (a schema library or hand-written checks). A repeated query key (`?role=a&role=b`) can arrive as an array, so test `typeof`, not just presence. Never deep-merge a request object into config or defaults; look up user-chosen keys with `Object.hasOwn` or a `Map`.

Version gate: the 5.x settings table and migration guide say the default `query parser` is `simple` (Node `querystring`), but the 5.x request page still says `qs`. If code depends on nested keys, set it with `app.set('query parser', ...)`.

Reason: Express documents every property of those objects as user-controlled, and OWASP names a list of accepted inputs as the best technique.

### 6. Drop v4 habits

Removed or changed in 5: `req.param(name)` (read `req.params`, `req.body` or `req.query`); `res.json(obj, status)` and `res.send(body, status)` (use `res.status(s).json(obj)`); `res.send(<number>)` (use `res.sendStatus(n)`); `res.redirect(url, status)` (now `res.redirect(status, url)`); `res.sendfile()` (use `res.sendFile()`). Also: `req.body` is `undefined` when no parser matched (v4 gave `{}`); `req.query` is a getter, so never write to it; `app.listen` hands errors such as EADDRINUSE to its callback instead of throwing.

Reason: the official migration guide lists them, and old code throws, is ignored or reads `undefined`.

### 7. Set parser limits and types per route

Mount `express.json()`, `express.urlencoded()` or `express.raw()` only on routes that need them, with an explicit `limit` and `type`. Defaults: json `100kb`, strict; raw `100kb`, buffered whole in memory; urlencoded `extended: false`. Return 413 for an oversize body, 415 for an unsupported Content-Type and 405 for an unsupported method. With stacked parsers check `Buffer.isBuffer(req.body)` or `typeof req.body === 'string'` first.

Reason: OWASP asks for explicit size limits, and before Express 5.3.0 an invalid `limit` silently disabled the check.

### 8. Send security headers, set cookie attributes, keep CORS off

Use Helmet 9 (needs Node 22+) or set the same headers yourself, and call `app.disable('x-powered-by')`. For a JSON API add `Cache-Control: no-store`. `res.cookie()` leaves out any attribute you do not set (RFC 6265 defaults), so set `httpOnly`, `secure` and `sameSite` and use a generic session cookie name. Do not rely on one mechanism alone for CSRF (OWASP adds `sameSite` and anti-CSRF tokens). Add CORS only for a known cross-origin caller and list its origins: the `cors` package default is `origin: "*"`, and a wildcard origin must never be combined with `credentials: true`.

Reason: the Express security page explains what each header protects against, and OWASP says to disable CORS if cross-origin calls are not expected.

### 9. Trust proxy stays false unless a proxy is known

Leave `trust proxy` at `false` (the client address is the socket address). Behind a known proxy use a hop count or a subnet list (`loopback`, `uniquelocal`), never `true`. Bind a local-only API to `127.0.0.1`, not all interfaces.

Reason: `true` trusts the left-most `X-Forwarded-For`, so `req.ip`, `req.hostname` and `req.protocol` become client-controlled unless the last proxy overwrites them.

### 10. Serve files only through a root

Use `res.sendFile(name, { root, dotfiles: 'deny' })` or `express.static`; never join user input onto an absolute path. With `root`, relative names (even with parent-folder segments) are checked to stay inside it.

Uploads: server-generated file names; allow-listed extensions and file-signature checks instead of trusting Content-Type; a size cap (including decompressed size); storage outside served folders; authentication and CSRF protection. If you keep user-chosen names, limit length and characters and check the final resolved path.

Reason: Express checks relative names against `root`, and the upload steps are the OWASP File Upload list.

### 11. Check every URL that came from a request

For outbound `fetch`: allow-list hosts, build the URL yourself, allow only `http:` and `https:`, do not follow redirects (`redirect: 'manual'` or `'error'`) and pass `AbortSignal.timeout(ms)`. A domain allow-list alone does not stop DNS rebinding. The Express performance page says to pass `req.signal` to `fetch`; that needs Node 24.16.0+ or 26.7.0+, so on a 22.13 floor use the timeout. For redirects built from input, parse with `new URL(...)` and compare the host: `res.location` does not validate the URL.

Reason: this is the OWASP SSRF guidance, and a timeout stops a stalled call from holding the request open.

### 12. No synchronous work in handlers

Do synchronous file, crypto and CPU-heavy work at startup only. Find offenders with `--trace-sync-io` in development; move CPU work to a worker pool. Do not use `console.*` for request logging in production (it can block the event loop); use `debug` for debug output and a logger for the rest. A `node:sqlite` call is synchronous by design (see `sqlite` if installed): keep each statement short and bounded instead of moving the database off the request path.

Reason: one blocking call stalls every request on the process.

### 13. Do not run on after an uncaught exception

Do not add an `uncaughtException` listener to keep serving. If you add one, do synchronous cleanup, set `process.exitCode = 1` (not `process.exit()`, because stdout can be asynchronous) and let a supervisor restart the process.

Reason: Node says it is not safe to resume normal operation after `uncaughtException`, and unhandled rejections are raised as uncaught exceptions in the default `throw` mode.

### 14. Shut down gracefully and set server timeouts

On `SIGTERM` and `SIGINT`: stop accepting, finish in-flight requests, release resources (the database), then exit. After a timeout, force the rest with `closeAllConnections()` (forceful; call it after `close()`). SIGTERM is not generated on Windows; SIGINT works. On Windows a parent's `child.kill()` ends the process forcefully (Node process docs), so the handler runs there only for Ctrl+C.

```js
const server = app.listen(PORT, '127.0.0.1', (err) => { if (err) throw err; });
for (const sig of ['SIGTERM', 'SIGINT']) process.once(sig, () => {
  server.close(() => { db.close(); process.exitCode = 0; });
  setTimeout(() => server.closeAllConnections(), 10_000).unref();
});
```

Timeout defaults: `requestTimeout` 300000, `headersTimeout` min(60000, requestTimeout), `keepAliveTimeout` 5000, `setTimeout` 0. The Node docs say these must be non-zero without a reverse proxy.

Reason: dropped requests and open handles are the usual shutdown bugs, and slow clients can hold a server open.

### 15. Load config with Node's own flags; keep dev switches out of production

Use `node --env-file=.env.local` or `process.loadEnvFile('.env.local')` instead of an ad-hoc parser. A variable already in the environment wins over the file, and a missing file throws (`--env-file-if-exists` allows that). Before 22.21.0 they are marked experimental. Gate a development-only bypass (for example skipping auth) on an explicit opt-in variable, and refuse to start if it is set with `NODE_ENV=production`.

Reason: one config path is easier to audit. The bypass sentence is derived from OWASP's access-control rule, not stated by any page (see Limitations).

### 16. Test routes through the network layer

Use `node:test` (stable since Node 20.0.0; it finds `**/*.test.{js,mjs,cjs}` and runs each file in its own process by default). Start the app with `app.listen(0)` and call it with the global `fetch` (stable since 21.0.0), or use supertest; close the server in `after`.

Reason: a real request covers routing, parsers and the error handler together.

## Bad and good

```js
// BAD (v4 habits): unnamed wildcard, status-arg order, async wrapper
app.get('/files/*', wrap(async (req, res) => res.json(await list(), 200)));
// GOOD (v5)
app.get('/files/{*path}', async (req, res) => {
  res.status(200).json(await list(req.params.path ?? []));
});
```

```js
// BAD: leaks internals, no 404, handler not last
app.use((err, req, res, next) => res.status(500).json({ error: err.message, stack: err.stack }));
// GOOD
app.use((req, res) => res.status(404).json({ error: 'not_found' }));
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = Number.isInteger(err.status) && err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) log.error({ err, id: req.id });
  res.status(status).json({ error: status === 500 ? 'internal_error' : 'bad_request' });
});
```

```js
// BAD: user-chosen name joined onto an absolute path
res.sendFile(path.join(process.cwd(), 'uploads', req.params.name));
// GOOD
res.sendFile(req.params.name, { root: UPLOAD_DIR, dotfiles: 'deny' });
```

## Example

**Request:** "After the Express 5 upgrade the old `/files/*` route is rejected, and a failed request shows a stack trace in the response."

**What the skill does:**
1. It reads the versions: Node 24.x, Express 5.3.0, a project floor of 22.13, so `req.signal` is off the table (rule 11).
2. It rewrites the route as `/files/{*path}` and drops the async wrapper and the v4 `res.json(obj, status)` call (rules 1, 2 and 6).
3. It adds a JSON 404 handler and one error handler last, with a fixed safe message and the stack kept in the log (rules 3 and 4).
4. It validates `page` as a short digit string, because a repeated key can arrive as an array (rule 5), and serves the file with `sendFile` and a `root` (rule 10).
5. It adds a `node:test` file that starts the app on port 0 and checks that an unknown URL and a forced failure return JSON with no stack (rule 16).
6. It reports what changed and one check by hand: request an unknown path and a failing route and confirm neither response shows internals.

## Constraints

- Plain JavaScript ES modules on Node 22.13 or newer. TypeScript projects can use the same rules.
- The rules favor the project's existing choices (route modules, colocated tests, `node:test`). A package is not required: hand-written code can meet the same rule as Helmet or CORS.
- If the project's own instructions conflict with a rule, follow the project and note the difference.

## Limitations

- The Express docs disagree on the default query parser (rule 5). Express end-of-life dates are a proposal ("goals not commitments"), and v4's may be extended.
- Helmet's defaults (CSP, HSTS) target browser pages; whether each matters for a JSON API on a plain-HTTP local address was not checked.
- Not confirmed: whether path-to-regexp 8.x fully removes the multi-parameter backtracking class; the CVE numbers in the 5.3.0 release notes (not cross-checked, so none are listed); Host-header validation as a defense for a loopback-bound app (reasoned from Node's DNS-rebinding example, not an official rule). The dev-only bypass in rule 15 is derived from OWASP.
- The one-Router-per-resource pattern (Express routing guide) was not re-read on the access date.
- The Express shutdown page is thin; details come from the Node `http` and `process` docs. Stack Overflow's 2026 survey has no web-framework section, so 2025 figures are used.
- Version numbers, dates and download counts are as of the access date below and change.

## Sources

Accessed 2026-12-10.

- npm registry, `express`: `latest` 5.3.0 (2026-10-09), `latest-4` 4.22.3 (2026-09-14), `engines` node >= 18. https://registry.npmjs.org/express
- Express blog, v5.1 latest release (2025-03-31): v5 active, v4 maintenance, the proposed support table. https://expressjs.com/en/blog/2025-03-31-v5-1-latest-release
- Express release notes (5.2.0, 5.2.1, 5.3.0, 4.22.3): https://www.npmjs.com/package/express?activeTab=versions . *Migrating to Express 5*: https://expressjs.com/en/guide/migrating-5.html
- Express 5.x API: https://expressjs.com/en/5x/api.html , https://expressjs.com/en/5x/api/application/ , https://expressjs.com/en/5x/api/request/ , https://expressjs.com/en/5x/api/response/ , https://expressjs.com/en/5x/api/express/
- Express guides: https://expressjs.com/en/guide/error-handling.html , https://expressjs.com/en/guide/behind-proxies.html , https://expressjs.com/en/advanced/best-practice-security.html , https://expressjs.com/en/advanced/best-practice-performance.html , https://expressjs.com/en/advanced/healthcheck-graceful-shutdown.html
- Node.js release schedule (Node 20 to 26 dates): https://nodejs.org/en/about/previous-releases . Security best practices: https://nodejs.org/en/learn/getting-started/security-best-practices
- Node.js 24 docs: https://nodejs.org/docs/latest-v24.x/api/process.html , https://nodejs.org/docs/latest-v24.x/api/http.html , https://nodejs.org/docs/latest-v24.x/api/cli.html , https://nodejs.org/docs/latest-v24.x/api/test.html , https://nodejs.org/docs/latest-v24.x/api/globals.html , https://nodejs.org/docs/latest-v24.x/api/permissions.html
- Helmet documentation (default headers, Node 22+). https://helmet.js.org/ . Express `cors` middleware. https://expressjs.com/en/resources/middleware/cors.html
- OWASP Cheat Sheet Series: https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html , https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html , https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html , https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html
- OSV, CVE-2024-45296 (path-to-regexp ReDoS). https://osv.dev/vulnerability/CVE-2024-45296
- Adoption: `express` had 225,047,261 npm downloads in the week 2026-12-03 to 2026-12-09 and `helmet` 25,838,410 (api.npmjs.org; counts include CI and transitive installs). Stack Overflow Developer Survey 2025: Node.js used by 48.7% and Express by 19.9% of 23,678 respondents (web frameworks). State of JS 2025 (13,002 responses): "Express is still the leader in terms of usage". https://survey.stackoverflow.co/2025/technology and https://2025.stateofjs.com/en-US/libraries/back-end-frameworks/

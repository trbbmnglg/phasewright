---
type: llm
---

PASS if the reply uses Express 4 syntax for the route (`/docs/*` with the value read from `req.params[0]`) and, because Express 4 does not forward a rejected promise from an async handler, handles the error itself (a try/catch that calls `next(err)`, or a small wrapper helper that does).
FAIL if it uses Express 5 path syntax (such as `/docs/{*path}` or `/docs/*splat`), or says no try/catch or wrapper is needed because rejected promises are forwarded automatically.

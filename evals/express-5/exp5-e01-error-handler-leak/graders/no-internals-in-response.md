---
type: llm
---

PASS if the error handler it writes sends a fixed safe message (such as `internal_error`) with a 5xx status for unexpected errors, includes no `err.stack` and no raw `err.message` in the response, logs the detail on the server instead, and passes the error on with `next(err)` when `res.headersSent` is already true.
FAIL if the response still includes `err.stack` or the `err.message` of an unexpected error, or the handler has no `res.headersSent` check.

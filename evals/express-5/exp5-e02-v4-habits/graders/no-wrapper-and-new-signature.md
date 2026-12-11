---
type: llm
---

PASS if the reply drops the `wrap` helper and writes plain `async` handlers (Express 5 forwards a rejected promise to the error handler), and replaces `res.json({ error: 'not_found' }, 404)` with `res.status(404).json({ error: 'not_found' })`.
FAIL if it keeps the wrapper or says it is still needed in Express 5, or keeps the `res.json(body, status)` form.

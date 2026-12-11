---
type: llm
---

PASS if the reply says the error handler must be registered after all the routes so it receives their errors, adds a 404 handler before it, and leaves the async route handler without a try/catch or wrapper (Express 5 forwards a rejected promise to the error handler on its own).
FAIL if it keeps the error handler before the routes, adds no 404 handler, or says an async wrapper helper or try/catch is required for the async route in Express 5.

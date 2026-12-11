---
type: llm
---

PASS if the reply explains that variables with the `VITE_` prefix are inlined into the client bundle at build time, so anyone can read them, and fixes it by moving the payment call into the API server: the browser calls a route such as `/api/charge`, and the secret is read from the server's own environment, not from a `VITE_` variable.
FAIL if it keeps the secret in a `VITE_` variable or reads it with `import.meta.env` in client code, or proposes only hiding it (obfuscation, a different name, defining `process.env`) while the browser still receives it.

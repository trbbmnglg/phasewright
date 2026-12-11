---
type: llm
---

PASS if the reply declines `allowedHosts: true` and `cors: true` (any website could then send requests to the dev server) and instead lists the exact hostname, and either keeps `host` at its default or sets it only for the sharing session and not on shared or public Wi-Fi.
FAIL if it keeps `allowedHosts: true` or `cors: true`, or says the config is fine to commit as written.

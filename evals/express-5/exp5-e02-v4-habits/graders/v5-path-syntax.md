---
type: llm
---

PASS if the reply gives the wildcard route a name (for example `/pages/{*path}` or `/pages/*splat`) and reads the value from that name instead of `req.params[0]`, and rewrites the optional parameter with braces (for example `/users{/:id}`) instead of the trailing `?`.
FAIL if any route keeps an unnamed `*` or the `:id?` form, or still reads the wildcard value as `req.params[0]`.

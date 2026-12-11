---
type: llm
---

PASS if the reply declines the empty `envPrefix` suggestion and says an empty prefix would expose every environment variable to client code.
FAIL if it accepts `envPrefix: ''`, or does not address the suggestion at all.

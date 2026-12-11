---
type: llm
---

PASS if the reply binds `name` as a parameter (a `?` or named placeholder with the value passed to `all()`), not by interpolation or by hand-escaping quotes, and chooses the sort column from a fixed set in code (an object or list checked with `Object.hasOwn` or `includes`), interpolating only that constant, because a column name cannot be bound.
FAIL if any request value still goes into the SQL text, or it tries to bind the column name as a parameter.

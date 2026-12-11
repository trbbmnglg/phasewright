---
type: llm
---

PASS if the reply escapes `%`, `_`, and the backslash in the search term and adds an `ESCAPE` clause so a percent sign matches only itself, and adds a `LIMIT ?` bound parameter to the list query.
FAIL if a search term of just a percent sign would still match every row, or the query has no limit.

---
type: llm
---

PASS if the reply says the cause is a missing effect cleanup, so a slow response for an earlier id can arrive after a later one and overwrite it, and the fixed effect returns a cleanup that sets an ignore flag (or aborts the request with an AbortController) and skips `setUser` when it is set, while `id` stays in the dependency list.
FAIL if the fix does not stop an old response from calling `setUser` (for example it only adds a loading flag, a debounce, or `useMemo`), removes `id` from the dependency list, or blames something other than the stale response.

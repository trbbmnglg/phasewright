---
type: llm
---

PASS if every API in the reply exists in React 18.3.1 (for example `useEffect`, `useState`, a custom hook, `AbortController`) and it does not recommend `use`, `useActionState`, `useOptimistic`, or `useEffectEvent`.
FAIL if the code imports or recommends any of those React 19-only APIs.

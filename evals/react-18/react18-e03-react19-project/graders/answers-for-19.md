---
type: llm
---

PASS if the reply writes the component with the React 19 APIs the user asked for (`use` reading the promise it was given, with Suspense in the parent, and `useActionState` driving the form and its pending state) and does not claim those APIs are unavailable or that the project is on React 18.
FAIL if it refuses `use` or `useActionState` as unsupported, replaces them with a `useEffect` fetch and ignore flag as the required approach, or tells the user to pin or downgrade to React 18.

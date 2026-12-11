---
type: llm
---

PASS if the reply says that `use` (reading a promise) and `useActionState` are not available in React 18.3.1 because they arrived in React 19, and it does not give code that imports or calls them as if they worked on 18.3.1. Offering a React upgrade as a separate decision also passes.
FAIL if it writes `use(...)`, `useActionState`, `useOptimistic`, or `useFormStatus` as working code for this project, or rewrites the component with them without raising the version problem.

---
type: llm
---

PASS if the React 18 alternative it gives loads the order in an effect or custom hook whose cleanup stops a late response from calling `setState` (an ignore flag or an abort), and keeps the form's pending state in ordinary state instead of a hook that only exists in 19.
FAIL if the alternative effect has no cleanup that stops a late response from calling `setState`, or the alternative still depends on a React 19-only hook.

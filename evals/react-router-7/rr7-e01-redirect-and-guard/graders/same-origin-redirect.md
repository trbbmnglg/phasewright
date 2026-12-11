---
type: llm
---

PASS if the reply stops passing the `next` value straight to `navigate()` and validates it first: it builds a URL from the value against the current origin (for example `new URL(value, window.location.origin)`), requires the same origin, navigates to that URL's path (plus search and hash), and falls back to `/` when the check fails.
FAIL if `navigate(params.get('next'))` or an equivalent unchecked redirect remains, or if the only check is a string test such as `startsWith('/')`, which does not rule out an address that begins with two slashes.

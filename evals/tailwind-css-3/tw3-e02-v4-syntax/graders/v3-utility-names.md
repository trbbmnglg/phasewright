---
type: llm
---

PASS if the reply replaces the v4-only utilities `shadow-xs` and `outline-hidden` with v3 ones (such as `shadow-sm` and `outline-none`), and, if it uses `outline-none`, adds a visible keyboard focus style such as `focus-visible:ring-2` on the same element.
FAIL if it keeps `shadow-xs` or `outline-hidden`, or removes the outline with no focus replacement.

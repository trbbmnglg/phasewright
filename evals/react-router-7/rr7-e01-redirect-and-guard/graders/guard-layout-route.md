---
type: llm
---

PASS if the reply replaces the `navigate('/login')` call made during render with a layout route (or equivalent) that renders `<Outlet />` when the user may enter and otherwise returns `<Navigate to="/login" replace ... />`, so Back does not return to the redirecting URL.
FAIL if `navigate()` is still called while rendering, or the redirect to `/login` has no `replace`.

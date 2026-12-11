---
type: llm
---

PASS if the reply does the redirect inside the route's `loader` with the data-router `redirect` helper (returned or thrown), treating loaders as available in this app.
FAIL if it says loaders, `errorElement`, or `useLoaderData` are not available here, rebuilds the app on `<BrowserRouter>` and `<Routes>`, or gives only a render-time `<Navigate>` guard as the answer.

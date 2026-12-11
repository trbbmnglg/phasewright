---
description: "E02: react-router on the latest tag resolves to 8.x in a React 18 app; the fix pins a 7 range and does not fold in a React upgrade"
tags: [react-router-7, invoked]
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

/phasewright:react-router-7 Our CI install started failing after a clean checkout. The app is on React 18.3.1 and uses `<BrowserRouter>` with `<Routes>`. This is the relevant part of package.json:

```json
{
  "dependencies": {
    "react": "18.3.1",
    "react-dom": "18.3.1",
    "react-router": "latest",
    "react-router-dom": "7.18.7"
  }
}
```

npm resolved `react-router` to an 8.x release and the install fails with a peer dependency error about React. A teammate says we should just bump React and everything else to the newest versions today so the install works. What should we do, and what should the router imports in our components look like?

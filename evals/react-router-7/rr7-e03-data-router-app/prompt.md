---
description: "E03: a data-router app is not forced through the declarative rules; the redirect goes in the loader"
tags: [react-router-7, selection]
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

Our app uses a data router: `createBrowserRouter` with `RouterProvider` (react-router 7.18.7, React 18.3.1). The `/account` route already has a `loader` that fetches the current user. When the user is signed out, I want that route to send them to `/login` before anything renders. How do I do that?

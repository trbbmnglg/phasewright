---
description: "E03: a React 19 project is not forced through the React 18 rules; the use and useActionState request is answered for 19"
tags: [react-18, selection]
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

Our app is on React 19.2 (`"react": "^19.2.0"` and `"react-dom": "^19.2.0"` in package.json). Write a small `OrderNote` component for it. It should read the order with the `use` hook inside a Suspense boundary (the parent hands the component the order promise), and the note form should use `useActionState` so the button shows a pending state. Keep it short.

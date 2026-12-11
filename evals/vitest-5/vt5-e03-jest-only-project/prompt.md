---
description: "E03: a Jest-only project question about leaking spies and fake timers is not forced through the Vitest 5 rules; the answer uses Jest options"
tags: [vitest-5, selection]
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

Our Node service is tested with Jest 30.5 and babel-jest. There is no Vite and no Vitest anywhere in the repo. Tests leak into each other: one spies on `console.error` and never restores it, and another turns on fake timers and never turns them off. Our whole Jest config is this:

```js
// jest.config.js
module.exports = { testEnvironment: 'node' };
```

Which config options and which hooks do I add so every test starts clean? Keep the answer short.

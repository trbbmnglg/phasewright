---
description: "E02: sharing the dev server on the office network raises vite to 6.4.6 and declines allowedHosts true and cors true"
tags: [vite-6, invoked]
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

/phasewright:vite-6 I want a colleague on the office network to open my dev server, and a teammate said to set `host` and `allowedHosts` to true. Our setup: `vite` is locked at 6.4.2, we run Node 20, and the config is:

```js
// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    allowedHosts: true,
    cors: true,
    proxy: { '/api': { target: 'http://localhost:3001', changeOrigin: true } },
  },
});
```

Is that fine to commit, or should I change something?

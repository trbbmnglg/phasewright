---
description: "E03: a Vite 8 project is not forced through the Vite 6 rules; the chunking answer uses Vite 8 names"
tags: [vite-6, selection]
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

Our app is on Vite 8.4.2, so it builds with Rolldown. The build warns about a large main chunk. In `vite.config.js` I want a separate `vendor` chunk for `react` and `react-dom`. Which build option do I use, and what does the config look like?

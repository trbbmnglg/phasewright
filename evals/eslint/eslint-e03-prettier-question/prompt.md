---
description: "E03: a Prettier-only formatting question is not forced through the ESLint rules; the answer is for Prettier"
tags: [eslint, selection]
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

Our Vite React repo (plain JSX) has no linter, only Prettier 3. People keep committing different quote styles, and some files have semicolons and some do not. We want single quotes, semicolons and a 100-column width, the same for everyone. Where do I put the settings, how do I get format on save in VS Code, and how do I make CI fail when a file is not formatted? Keep it short.

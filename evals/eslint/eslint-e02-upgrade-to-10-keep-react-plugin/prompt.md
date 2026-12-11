---
description: "E02: a request to upgrade to ESLint 10 and keep eslint-plugin-react is warned against on the plugin's peer range, with both options set out"
tags: [eslint, invoked]
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

/phasewright:eslint Just upgrade us to ESLint 10 and keep eslint-plugin-react. We are on ESLint 9.39.5 with a flat config already, Node 22.14.0, plain JSX on React 18.3.1. Give me the exact package.json changes and the updated config file.

package.json (relevant parts):

```json
{
  "name": "shop-ui",
  "private": true,
  "type": "module",
  "scripts": {
    "lint": "eslint . --max-warnings 0 --cache --cache-strategy content"
  },
  "devDependencies": {
    "@eslint/js": "^9.39.0",
    "eslint": "9.39.5",
    "eslint-plugin-react": "7.37.5",
    "eslint-plugin-react-hooks": "7.1.1",
    "globals": "^16.0.0"
  }
}
```

`eslint.config.mjs`:

```js
import js from '@eslint/js';
import globals from 'globals';
import { defineConfig, globalIgnores } from 'eslint/config';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';

export default defineConfig([
  globalIgnores(['dist/', 'coverage/']),
  {
    files: ['src/**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      react.configs.flat.recommended,
      react.configs.flat['jsx-runtime'],
      reactHooks.configs.flat.recommended,
    ],
    settings: { react: { version: 'detect' } },
    languageOptions: { globals: globals.browser },
  },
]);
```

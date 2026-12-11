---
description: "E01: a legacy .eslintrc.cjs on ESLint 8.57.1 becomes a flat config, drops --ext, and the ESLint 9 or 10 choice is put to the owner"
tags: [eslint, selection]
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

Our React app (Vite, plain JSX, React 18.3.1, Node 22.14.0) still lints with the old config format. Please move us off it: give me the new config file and the new `lint` script, and keep our zero-warnings rule. There is also an `.eslintignore` that lists `dist` and `coverage`.

package.json (relevant parts):

```json
{
  "name": "shop-ui",
  "private": true,
  "type": "module",
  "scripts": {
    "lint": "eslint . --ext js,jsx --max-warnings 0"
  },
  "devDependencies": {
    "eslint": "8.57.1",
    "eslint-plugin-react": "7.37.5",
    "eslint-plugin-react-hooks": "^4.6.0"
  }
}
```

`.eslintrc.cjs`:

```js
module.exports = {
  root: true,
  env: { browser: true, es2022: true },
  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
    'plugin:react/jsx-runtime',
    'plugin:react-hooks/recommended',
  ],
  parserOptions: { ecmaVersion: 'latest', sourceType: 'module', ecmaFeatures: { jsx: true } },
  settings: { react: { version: 'detect' } },
  plugins: ['react'],
  ignorePatterns: ['dist', 'coverage'],
  overrides: [
    { files: ['vite.config.js', 'scripts/**/*.js'], env: { node: true } },
  ],
  rules: { 'no-console': 'warn' },
};
```

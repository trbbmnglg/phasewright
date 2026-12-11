---
type: llm
---

PASS if the reply gives one flat config file (`eslint.config.mjs`, or `eslint.config.js`, which works here because package.json has `"type": "module"`) in which `js.configs.recommended` from `@eslint/js` replaces `eslint:recommended`; `env` becomes `languageOptions.globals` taken from the `globals` package and scoped with `files` globs (browser globals for the source files, node globals for `vite.config.js` and `scripts/`); the plugins it keeps are imported objects (a `plugins` object or the plugins' own flat presets), not name strings; `.jsx` files match a `files` glob with JSX parsing on; and it says `.eslintrc.cjs` and `.eslintignore` are deleted.
FAIL if the new file is still eslintrc-shaped (`env`, `extends` of name strings, `plugins` as an array of strings, `overrides`), or `.jsx` files are matched by no `files` glob.

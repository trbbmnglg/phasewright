---
name: eslint
description: "ESLint flat-config rules for plain JS and JSX React projects: which major to run (8 and 9 are end of life, 10 removes eslintrc), the eslint-plugin-react conflict with ESLint 10 and the two ways out, migrating a legacy .eslintrc.cjs, defineConfig and globalIgnores, file-scoped globals, the React hooks, refresh, testing-library and Playwright plugins, the --ext and --max-warnings flags, caching. Use when writing, migrating, reviewing or upgrading ESLint config and lint scripts. Not for TypeScript type-aware linting, formatter setup, or other linters."
license: MIT
metadata:
  title: "ESLint Flat Config"
  tags: "eslint,linting,flat-config,tooling"
  featured: "false"
  order: "19"
  version: "1.0.0"
---

# ESLint Flat Config

Rules for writing, migrating and reviewing ESLint flat config in plain JS and JSX React projects, with the reason for each. Version gates are stated where they apply.

## Check the version first

Before you apply anything here, run `node --version` and read `eslint`, `@eslint/js` and every ESLint plugin in `package.json` or the lock file. Then read each plugin's `peerDependencies` (on its npm package page or in the lock file). The editor may bundle its own Node.

- **10.x** (current): 10.0.0 was released 2026-02-06 and 10.16.0 (2026-11-27) is `latest`; end of life is TBD. Follow this skill. It needs Node `^20.19.0 || ^22.13.0 || >=24`. eslintrc is removed completely: `.eslintrc.*` and `.eslintignore` are not read, `ESLINT_USE_FLAT_CONFIG` is ignored and `/* eslint-env */` comments are errors. Also new: config lookup starts at each linted file's directory; `eslint:recommended` adds `no-unassigned-vars`, `no-useless-assignment` and `preserve-caught-error`; JSX names count as variable uses.
- **9.x** (9.0.0 to 9.39.5, last release 2026-07-10): end of life since 2026-08-06, so no more fixes from the ESLint team. The rules here still apply. Needs Node `^18.18 || ^20.9 || >=21.1`.
- **8.x** (8.0.0 to 8.57.1, last release 2024-09-16): end of life since 2024-10-05, so no security fixes since then. The Example moves a project off it.
- **Support policy:** the previous major gets "six months of limited support" (critical bug fixes, security issues and compatibility fixes), then no further updates from the ESLint team.

Plugin peer ranges on 2026-12-10 (a snapshot; re-read them before every bump):

- `eslint-plugin-react` 7.37.5 (2025-04-03, still latest): peers stop at `^9.7`. **Not ESLint 10.**
- `eslint-plugin-react-hooks` 7.1.1: includes `^10.0.0` (7.1.0 added ESLint 10 support).
- `eslint-plugin-react-refresh` 0.5.8: `^9 || ^10`. No ESLint 8.
- `eslint-plugin-testing-library` 7.16.3: `^8.57.0 || ^9 || ^10`.
- `eslint-plugin-playwright` 2.12.2: `>=8.40.0` (declared open).
- `@eslint/js` 10.0.1: `^10.0.0`. Use `@eslint/js` 9.x with ESLint 9.

### The React plugin decision

The plugin's maintainer has said, in the plugin's public issue tracker, that `eslint-plugin-react` is explicitly not compatible with ESLint 10 and that nobody should try ESLint 10 with it until its peer range is updated (read 2026-12-10; the issue was still open). A project that uses this plugin has two options. Do not pick one silently: set out both and ask the owner.

- **Option A: stay on ESLint 9.39.x and keep the plugin.** Gain: one change at a time, and the `react/*` rules stay. Cost: ESLint 9 is end of life, so no security fixes from the ESLint team, and `@eslint/js` stays on 9.x.
- **Option B: move to ESLint 10 and drop or replace the plugin.** Gain: a supported major. Cost: the `react/*` rules go unless a replacement covers them. ESLint 10 counts JSX names as variable uses, which covers what `react/jsx-uses-vars` did. Users of the plugin report moving to `@eslint-react/eslint-plugin` (5.30.8; peers `eslint: *` and `typescript: *`); whether it suits a plain-JS project was not verified.

## When to use and when not to

Use it when you write, migrate, review or upgrade `eslint.config.*`, the lint script, plugin versions or disable comments.

Not for: TypeScript type-aware rules, formatter setup, or another linter. See `react-18`, `vite-6`, `vitest-5`, `testing-library` and `playwright` if installed for the code the presets check.

## Rules

Each rule has a reason. When a rule and the project's own conventions disagree, say so and follow the project.

### 1. Run a supported major, chosen on purpose

Use ESLint 10 for new work. ESLint 8 and 9 get no more fixes from the ESLint team. If a plugin blocks 10 (rule 2), put the choice to the owner.

Reason: 8.x reached end of life on 2024-10-05 and 9.x on 2026-08-06.

### 2. Read every plugin's peer range before a bump

Compare each plugin's `peerDependencies` with the ESLint version you will install. Never force an incompatible plugin onto a new major with `--legacy-peer-deps` or overrides.

Reason: the `eslint-plugin-react` maintainer says not to attempt ESLint 10 until the peer range is updated.

### 3. One flat config file, and delete the legacy files

Name it `eslint.config.mjs`, or `eslint.config.js` with `"type": "module"` in `package.json` (without it Node must detect the ES module syntax, reparse the file and print a warning). Delete `.eslintrc.*` and `.eslintignore`; `eslintConfig` in `package.json` is unsupported.

Reason: ESLint 10 reads only flat config, so a leftover file does nothing.

### 4. Use `defineConfig` and `globalIgnores`

Import both from `eslint/config` (9.22+; older 9.x gets them from `@eslint/config-helpers`). Put build output in `globalIgnores(['dist/', 'coverage/', 'playwright-report/', 'test-results/'])`. An `ignores` key next to other keys only filters that one object. Dotfiles are no longer ignored by default (only `.git/` and `**/node_modules/`).

Reason: `globalIgnores` stops a global ignore from silently becoming a local one.

### 5. Scope every object with `files`, and take globals from `globals`

Flat config has no `env` or `overrides`. Give each object that adds globals or plugins a `files` glob: `src/**/*.{js,jsx}` with `globals.browser`, server and config files with `globals.node`, `**/*.test.{js,jsx}` with `globals.vitest`, `e2e/**` for Playwright. Pair `extends` with `files`. Later objects win.

Reason: an object with no `files` applies to every file another object matches, and missing globals flood the output with `no-undef`.

### 6. Make `.jsx` lintable

The default targets are `**/*.js`, `**/*.cjs` and `**/*.mjs`. Add `.jsx` through a `files` glob and set `languageOptions.parserOptions.ecmaFeatures.jsx` to `true` (the React plugin's flat presets do it for you). `sourceType` defaults to `"module"` (`"commonjs"` for `.cjs`).

Reason: a `.jsx` file that no object matches is not linted.

### 7. Drop `--ext`

Replace `eslint . --ext js,jsx` with `eslint .` and let `files` choose. `--ext` came back in 9.21.0 (2025-02-21), but it is meant for use with `--no-config-lookup`. The official codemod does not migrate `--ext` usage. While the legacy `.eslintrc.cjs` is still the config in use, keep `--ext js,jsx`; drop it in the same change that adds `eslint.config.js`. `--report-unused-disable-directives` is redundant on flat config, where unused directives are reported as warnings by default.

Reason: with a config file, `files` decides what is linted.

### 8. Keep `--max-warnings 0`, and add the cache

Use `eslint . --max-warnings 0 --cache --cache-strategy content`. It exits 1 on errors or too many warnings, and 2 on a config or internal error. Do not add `--quiet`: since v9 it skips warn-level rules. The cache does not track cross-file dependencies. `TIMING=1` prints the 10 slowest rules.

Reason: warnings cannot pile up, and the content strategy works after a fresh CI clone.

### 9. Give every disable a reason

Write `// eslint-disable-next-line react-hooks/exhaustive-deps -- runs once on mount by design`. Keep `linterOptions.reportUnusedDisableDirectives` at its default `"warn"` or stricter, because an upgrade can turn a used directive into an unused one.

Reason: a bare disable hides which rule is off and why.

### 10. Use the hooks plugin's recommended preset

Use `reactHooks.configs.flat.recommended`, not hand-picked rules, and keep `exhaustive-deps` on. In 7.0 the `flat/recommended` string key was removed and the Compiler-based rules (`purity`, `refs`, `set-state-in-effect` and others) went into `recommended`, so a jump from 4.x or 5.x brings new errors. Use `additionalHooks` very sparingly. In 7.1.1, `recommended-latest` adds exactly one rule over `recommended`, `react-hooks/void-use-memo` (read from the installed package on 2026-12-11); check yours with `--inspect-config`.

Reason: the maintainers strongly encourage the recommended presets so that new rules arrive with upgrades.

### 11. React plugin presets (version-gated: ESLint 9.x only)

With `eslint-plugin-react` use `react.configs.flat.recommended`, add `react.configs.flat['jsx-runtime']` for React 17+ (it turns off `react-in-jsx-scope`), and set `settings.react.version` to `'detect'`. On ESLint 10 skip this rule (see Option B).

Reason: the flat presets enable JSX parsing, and `jsx-runtime` turns off `react-in-jsx-scope`.

### 12. Vite apps: use the refresh plugin's preset

Import `{ reactRefresh }` from `eslint-plugin-react-refresh` (0.5 changed the import shape and dropped ESLint 8) and add `reactRefresh.configs.vite()`. It runs only on `.jsx` and `.tsx` by default (option `checkJS` adds `.js`) and reports `export *` and anonymous default exports.

Reason: the plugin has one rule, `only-export-components`, and the Vite preset sets its options.

### 13. Test presets go on test files only

Spread testing-library's `configs['flat/react']` into an object with `files` for the test globs, and use one framework config only. Give Playwright specs `playwright.configs['flat/recommended']` under `files: ['e2e/**/*.js']`; it includes `missing-playwright-await` and `no-wait-for-timeout`, and `no-raw-locators` is opt-in.

Reason: these rules are wrong for app code.

### 14. Name unused catch bindings away

Since v9 `no-unused-vars` defaults to `caughtErrors: "all"`. Write `catch {}` when the error is unused, or set `caughtErrorsIgnorePattern`. The other defaults are `vars: "all"`, `args: "after-used"` and `ignoreRestSiblings: false`.

Reason: a migration from 8 reports unused `catch (e)` bindings that 8 ignored.

### 15. Leave formatting to a formatter

Formatting rules were deprecated in 8.53.0 (2023-11-03). Use Prettier or dprint. Add `eslint-config-prettier/flat` last, and only if an enabled rule conflicts with Prettier.

Reason: two tools fixing the same whitespace fight each other.

### 16. Verify the config, do not trust it

After a migration run `eslint --inspect-config` (it opens the config inspector and does not lint) and `eslint --print-config` followed by a file path, for one `.jsx` file, one test and one spec.

Reason: you see which objects apply to a file instead of guessing.

### 17. Suppress in bulk, do not turn rules off

When new recommended rules flood an old codebase, use `--suppress-all` or `--suppress-rule` (they write `eslint-suppressions.json`). Unused suppressions exit with 2 unless `--pass-on-unpruned-suppressions` is set.

Reason: old problems are recorded and new ones still fail.

## Bad and good

```js
// Bad: .eslintrc.cjs habits inside a flat config
module.exports = { env: { browser: true }, extends: ['eslint:recommended'], plugins: ['react'] };
// Good (eslint.config.mjs)
import js from '@eslint/js';
import globals from 'globals';
export default [js.configs.recommended, { files: ['src/**/*.{js,jsx}'], languageOptions: { globals: globals.browser } }];
```

```js
// BAD: ignores next to other keys is not global
{ ignores: ['dist/'], rules: { 'no-console': 'warn' } },
// GOOD
globalIgnores(['dist/']),
{ rules: { 'no-console': 'warn' } },
```

```js
// BAD
// eslint-disable-next-line
fetchAll();
// GOOD
// eslint-disable-next-line react-hooks/exhaustive-deps -- runs once on mount by design
```

```js
// BAD: package.json script
"lint": "eslint . --ext js,jsx --max-warnings 0"
// GOOD
"lint": "eslint . --max-warnings 0 --cache --cache-strategy content"
```

## Example

**Request:** "Move this React and Vite app from ESLint 8.57.1 and `.eslintrc.cjs` to a flat config. Keep the zero-warnings rule."

**What the skill does:**
1. It reads the versions: ESLint 8.57.1 (end of life), the Node version and every plugin's peer range. `eslint-plugin-react` 7.37.5 stops at `^9.7` (rule 2).
2. It sets out Option A (ESLint 9.39.x, plugin kept) and Option B (ESLint 10, plugin dropped) with their costs, and asks which. It does not choose.
3. It follows the official migration guide and the official v8-to-v9 and v9-to-v10 codemods. The migration tool is weak on `.eslintrc.cjs`, so it maps by hand: `eslint:recommended` to `js.configs.recommended`, `plugins` strings to imported objects, `overrides` to objects with `files`, `env` to `globals`, `.eslintignore` to `globalIgnores`.
4. It writes `eslint.config.mjs` (below) and deletes `.eslintrc.cjs` and `.eslintignore`.
5. It changes the script to `eslint . --max-warnings 0 --cache --cache-strategy content`.
6. It runs the script, fixes the new reports (such as unused catch bindings, rule 14) without blanket disables, and inspects one `.jsx` file, one test and one spec (rule 16).
7. It reports what changed, which option was chosen, and one check by hand: break a hook dependency in a component and confirm the script exits 1.

```js
// eslint.config.mjs
import js from '@eslint/js'; // same major as eslint: 9.x with ESLint 9, 10.x with ESLint 10
import globals from 'globals';
import { defineConfig, globalIgnores } from 'eslint/config';
import reactHooks from 'eslint-plugin-react-hooks';
import { reactRefresh } from 'eslint-plugin-react-refresh';
import testingLibrary from 'eslint-plugin-testing-library';
import playwright from 'eslint-plugin-playwright';
import react from 'eslint-plugin-react'; // VERSION-GATED: Option A (ESLint 9.x) only

export default defineConfig([
  globalIgnores(['dist/', 'coverage/', 'playwright-report/', 'test-results/']),
  {
    files: ['src/**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite(),
      react.configs.flat.recommended, // VERSION-GATED: Option A only
      react.configs.flat['jsx-runtime'], // VERSION-GATED: Option A only
    ],
    settings: { react: { version: 'detect' } }, // VERSION-GATED: Option A only
    languageOptions: { globals: globals.browser, parserOptions: { ecmaFeatures: { jsx: true } } },
  },
  { files: ['server/**/*.js', '*.config.{js,mjs}'], extends: [js.configs.recommended], languageOptions: { globals: globals.node } },
  { files: ['**/*.cjs'], languageOptions: { sourceType: 'commonjs', globals: globals.node } },
  { ...testingLibrary.configs['flat/react'], files: ['**/*.test.{js,jsx}'], languageOptions: { globals: globals.vitest } },
  { files: ['e2e/**/*.js'], extends: [playwright.configs['flat/recommended']] },
]);
```

For Option B, delete the `react` import, the two `react.configs` lines and the `settings` line, and use `@eslint/js` 10.x.

## Constraints

- Plain JavaScript and JSX with an ES module config. TypeScript configs (`eslint.config.ts` needs jiti 2.2 or newer) and type-aware rules are not covered.
- The rules favor the project's existing choices (`--max-warnings 0`, Vitest, Playwright specs) and keep them under flat config.
- If the project's own instructions conflict with a rule, follow the project and note the difference.

## Limitations

- The peer-range list is an npm snapshot from 2026-12-10 and changes with each release. The `eslint-plugin-react` statement is a maintainer statement read in the plugin's public issue tracker on that date; whether a release that supports ESLint 10 will ship is unknown.
- Plugin READMEs were read from the plugins' source repositories, not their npm package pages, which show the README of the published version and may differ.
- Not confirmed: the import path in the Playwright plugin's README example (`@eslint/config` there, which looks like a typo for `eslint/config`); whether `@eslint-react/eslint-plugin` suits a plain-JS project; ESLint usage figures in State of JS 2025 or Stack Overflow 2025 (none found).
- `@eslint/migrate-config` handles `.eslintrc.cjs` poorly, so expect manual edits. A stray nested `eslint.config.*` can be picked up by the v10 per-file lookup.
- Rule 17 is advice built on the documented suppression flags; the docs do not say to prefer them over turning rules off.
- The config in the Example was not run here. Version numbers, dates and download counts are as of the access date below and change.

## Sources

Accessed 2026-12-10 (a few checks 2026-12-11).

- ESLint, *Version support* (support table, policy): https://eslint.org/version-support/ . npm registry, `eslint` (`latest` 10.16.0, `maintenance` 9.39.5): https://registry.npmjs.org/eslint
- *ESLint v10.0.0 released* (2026-02-06): https://eslint.org/blog/2026/02/eslint-v10.0.0-released/ . *Migrate to v10.0.0*: https://eslint.org/docs/latest/use/migrate-to-10.0.0 . *Migrate to v9.0.0*: https://eslint.org/docs/latest/use/migrate-to-9.0.0
- *Configuration migration guide*: https://eslint.org/docs/latest/use/configure/migration-guide . *Codemod migrations* (2026-07-16): https://eslint.org/blog/2026/07/eslint-codemod-migrations/
- *Configuration files* (file names, defaults, `ignores`, `linterOptions`): https://eslint.org/docs/latest/use/configure/configuration-files . *Flat config `extends`, `defineConfig`, `globalIgnores`* (2025-03): https://eslint.org/blog/2025/03/flat-config-extends-define-config-global-ignores/
- *Command line interface* (`--max-warnings`, `--cache`, `--inspect-config`, suppressions): https://eslint.org/docs/latest/use/command-line-interface . *v9.21.0 released* (`--ext`): https://eslint.org/blog/2025/02/eslint-v9.21.0-released/
- *no-unused-vars*, *Profile rule performance*, *Deprecating formatting rules* (2023-10): https://eslint.org/docs/latest/rules/no-unused-vars , https://eslint.org/docs/latest/extend/custom-rules#profile-rule-performance , https://eslint.org/blog/2023/10/deprecating-formatting-rules/
- Plugin docs on npm: https://www.npmjs.com/package/eslint-plugin-react , https://www.npmjs.com/package/eslint-plugin-react-hooks , https://www.npmjs.com/package/eslint-plugin-react-refresh , https://www.npmjs.com/package/eslint-plugin-testing-library , https://www.npmjs.com/package/eslint-plugin-playwright , https://www.npmjs.com/package/eslint-config-prettier , https://www.npmjs.com/package/@eslint-react/eslint-plugin
- Adoption (api.npmjs.org, week 2026-12-03 to 2026-12-09; counts include CI and transitive installs): `eslint` 224,010,492; `@eslint/js` 188,660,367; `eslint-plugin-react-hooks` 124,299,402; `eslint-plugin-react` 82,335,538; `eslint-plugin-react-refresh` 33,234,506; `eslint-plugin-testing-library` 11,712,544; `eslint-plugin-playwright` 9,590,991; `@eslint-react/eslint-plugin` 2,976,957.

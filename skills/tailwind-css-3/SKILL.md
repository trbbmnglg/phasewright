---
name: tailwind-css-3
description: "Tailwind CSS 3 rules for plain JS/JSX React apps on Tailwind 3.4 with PostCSS: content globs, complete class names, theme.extend brand tokens, mobile-first breakpoints, darkMode class and the no-flash setup, focus, contrast, motion and touch-target accessibility, @apply versus components, @layer, PostCSS order, class sorting. Fences off Tailwind 4 syntax. Use when writing, reviewing or debugging utility classes, tailwind.config.js or the CSS entry file in a Tailwind 3 project. Not for Tailwind 4 projects, other CSS frameworks, or general form and layout design."
license: MIT
metadata:
  title: "Tailwind CSS 3"
  tags: "tailwind,css,frontend,styling"
  featured: "false"
  order: "12"
  version: "1.0.0"
---

# Tailwind CSS 3

Rules for writing and reviewing Tailwind CSS 3 code, with the reason for each. They hold for a plain JS/JSX React app that builds Tailwind through PostCSS, with a custom theme in `tailwind.config.js`.

## Check the version first

Before you apply anything here, read the installed `tailwindcss` version in `package.json` or the lock file. Then look at `postcss.config.js`, `tailwind.config.js` and the CSS entry file.

- **3.x:** follow this skill. 3.4.19 is the last v3 release (npm tag `v3-lts`, 2025-12-10). On a recent Node use 3.4.18 or newer, which fixed a Node 22.18 problem. No security advisory exists for the package. No official end-of-life date for v3 was found, and there has been no v3 release since 3.4.19.
- **4.x:** this skill is not the right guide. Signs of v4: `@import "tailwindcss"` or `@theme` in the CSS, `@tailwindcss/postcss` or `@tailwindcss/vite` in the build. The latest is 4.3.5. v4 targets Safari 16.4, Chrome 111 and Firefox 128 or newer; the upgrade guide says to stay on 3.4 if you must support older browsers.
- **Moving to v4 later:** plan it as its own change. Run the official upgrade tool (the `@tailwindcss/upgrade` package, which needs Node 20 or newer) on a branch, then check every screen.
- **A config with `purge` or `mode: 'jit'`:** that is a pre-3 config. The v3 upgrade guide renames `purge` to `content` and says the JIT engine replaced the classic one in v3.0.
- **Docs:** the v3 docs are at v3.tailwindcss.com. The default tailwindcss.com site describes v4.

## When to use and when not to

Use it when you write or review utility classes, `tailwind.config.js`, the CSS entry file, dark mode setup, or the PostCSS and Prettier setup in a Tailwind 3 project.

Not for: Tailwind 4, other CSS frameworks, React logic (see `react-18` if installed), the Vite config (see `vite-6` if installed), responsive layout and form or modal patterns in depth (see `responsive-design` if installed), or runtime speed (see `performance` if installed).

## Rules

Each rule has a reason. When a rule and the project's own conventions disagree, say so and follow the project.

### 1. Write v3 syntax only

Do not write `@import "tailwindcss"`, `@theme`, `@utility`, `bg-(--x)`, `flex!`, the `tw:` prefix, `shadow-xs`, `outline-hidden` or `ring-3`. In v3 use `@tailwind base`, `@tailwind components` and `@tailwind utilities`, config in `tailwind.config.js`, `bg-[--x]` and `!flex`.

Reason: these are v4 forms, and the main docs site and most search results show them. Names also change meaning: v3 `shadow-sm`, `rounded-sm`, `blur-sm` and `ring` (3px, blue) are not the v4 values.

### 2. Keep `content` specific and complete

Use `content: ['./index.html', './src/**/*.{js,jsx}']` and add every new folder or extension that holds class names. Never include `node_modules` or the generated CSS file. Paths resolve from the working directory unless you set `relative: true`.

Reason: a broad pattern makes Tailwind scan `node_modules`, a glob that matches its own output can cause an endless rebuild loop, and a missing folder means its classes are never generated.

### 3. Write complete class names

Never build a class from pieces (`text-${color}-600`) or from API data. Map a prop or state to full strings in an object, and read the object.

Reason: Tailwind reads source text and finds only classes that exist as complete unbroken strings.

### 4. Use `safelist` as a last resort

Safelist only classes that come from data you cannot read at build time (a CMS or database).

Reason: the docs call safelisting a last resort and say you should almost never need it.

### 5. Brand tokens go in `theme.extend`

Put colors, fonts and spacing in `theme.extend`. Set a top-level theme key such as `colors` directly only when you mean to replace Tailwind's whole default for it.

Reason: `extend` values are merged, while a top-level key replaces the default, so `theme.colors = { brand }` deletes gray, red and every other default color.

### 6. Tokens over arbitrary values

Use `bg-brand-600` instead of `bg-[#1a73e8]`. Use arbitrary values (`top-[117px]`, `[mask-type:luminance]`, `text-[length:var(--x)]`, `_` for a space) only for true one-offs, and turn a repeated value into a token. In v3 a CSS variable is `bg-[--my-color]`.

Reason: arbitrary values are meant for one-offs, and a repeated value belongs in the theme where it changes in one place.

### 7. Mobile first

Unprefixed classes are for every size, and `sm:`, `md:`, `lg:` scale up (640, 768, 1024, 1280 and 1536 px for `sm` to `2xl`). Never use `sm:` to mean "mobile": write `text-center sm:text-left`. For a range use `md:max-xl:flex`, and for a one-off width `min-[320px]:`.

Reason: `sm:` applies from 640 px up, so it does not target phones.

### 8. Set up dark mode so it does not flash

Dark mode defaults to the `media` strategy. For a manual toggle set `darkMode: 'class'` (3.4.1 added `selector`, now the documented name, and restored the old `class` behavior; both work in 3.4.19) and add a `dark` class on `<html>` from a small inline script in `<head>` that reads `localStorage` and then `matchMedia`.

Reason: the docs say to put the script inline in `head` to avoid a flash of the wrong theme.

### 9. Check contrast in both themes

Every light and `dark:` pair needs 4.5:1 for text (3:1 for large text) and 3:1 for UI parts and graphics (WCAG 1.4.3 and 1.4.11). Look at the rendered screen in both themes. If a brand token fails the ratio, report the measured ratio to whoever owns the brand rules; do not change the token yourself.

Reason: utility classes do not guarantee accessibility.

### 10. Never remove an outline without a replacement

If you write `outline-none`, add a visible `focus-visible:ring-2` (and `focus-visible:ring-offset-2` if needed) in the same element.

Reason: WCAG 2.4.7 needs a visible keyboard focus, and `focus-visible:` applies when the element is focused with the keyboard.

### 11. Respect reduced motion

Put decorative animation and transition behind `motion-safe:` (or cancel it with `motion-reduce:`). A global `prefers-reduced-motion: reduce` block also meets the rule if it stops infinite animations too: a near-zero duration alone does not end a repeating one, so also set `animation-iteration-count: 1`.

Reason: motion from interactions should be switchable off (WCAG 2.3.3, AAA).

### 12. Make touch targets big enough

Pointer targets must be at least 24 by 24 CSS px (WCAG 2.5.8, AA); give primary controls 44 by 44 (`min-h-11 min-w-11`, the stricter 2.5.5 level).

Reason: 2.5.8 sets the minimum, and 2.5.5 is the stricter level to aim for on key controls.

### 13. Components over `@apply`

In React, reuse styles with a component. Keep `@apply` for small primitives such as buttons and form controls, in `@layer components`. Do not use it only to make markup look cleaner.

Reason: `@apply` adds naming work, file jumping and a bigger CSS bundle. It also strips `!important` by default.

### 14. Custom CSS goes in `@layer`

Put your own rules in `@layer base`, `components` or `utilities`. Declare a web font with `@font-face` in `@layer base` with a root-absolute URL (`/fonts/name.woff2`) and add the family to `theme.extend.fontFamily`.

Reason: layers keep the order and specificity predictable, let `hover:` and `md:` work on your classes, and drop unused rules from the build. Vite serves files in `public/` at `/`.

### 15. Raise specificity with a selector, not `important: true`

If Tailwind must win against other CSS, set `important: '#root'` (a selector). A `prefix` such as `tw-` applies only to Tailwind's own classes.

Reason: `important: true` can cause problems with third-party JavaScript libraries.

### 16. Do not import `resolveConfig` in browser code

Read theme values through CSS variables, or generate a static file at build time.

Reason: `resolveConfig` pulls many build-time dependencies into the client bundle.

### 17. PostCSS order: Tailwind first, Autoprefixer last

List `tailwindcss` and then `autoprefixer` in `postcss.config.js`.

Reason: the browser-support docs say Autoprefixer should run after Tailwind. v3 is built for the latest stable Chrome, Firefox, Edge and Safari, and not for IE.

### 18. Sort classes with one tool

Use the official Prettier plugin for Tailwind. Set `tailwindConfig` so it reads your v3 config, add `tailwindFunctions` for helpers such as `clsx`, and load it last in the Prettier plugin list. If you add a Tailwind lint plugin, check its `peerDependencies`: a plugin major that requires Tailwind 4 does not suit a 3.x project.

Reason: the plugin applies the recommended class order and conflicts with other plugins that use the same Prettier APIs.

## Bad and good

```jsx
// BAD: pieces of class names are never generated
<span className={`text-${ok ? 'green' : 'red'}-600`} />
// GOOD: full strings
const tone = { ok: 'text-green-700', error: 'text-red-700' };
<span className={ok ? tone.ok : tone.error} />
```

```js
// BAD: replaces the whole default palette
theme: { colors: { brand: { 500: '#0e7490' } } }
// GOOD
theme: { extend: { colors: { brand: { 500: '#0e7490', 600: '#0b5f75' } } } }
```

```jsx
// BAD: desktop-first, no visible focus, tiny target
<button className="px-1 text-xs md:text-base outline-none">x</button>
// GOOD: mobile-first, visible focus, 44px target, motion respected
<button className="min-h-11 min-w-11 px-4 text-base outline-none focus-visible:ring-2 focus-visible:ring-brand-500 motion-safe:transition-colors">Close</button>
```

```css
/* BAD: v4 syntax in a v3 project */
@import "tailwindcss";
@theme { --color-brand-500: #0e7490; }

/* GOOD: v3 */
@tailwind base;
@tailwind components;
@tailwind utilities;
@layer base {
  @font-face { font-family: "Brand Sans"; src: url("/fonts/brand-sans.woff2") format("woff2"); font-display: swap; }
}
```

## Example

**Request:** "I pasted the button styles from the Tailwind docs and nothing applies, and the status badge has no color."

**What the skill does:**
1. It reads the version: tailwindcss 3.4.19 with `tailwindcss` and `autoprefixer` in the PostCSS config, so this is v3 and rule 1 applies.
2. It finds that the pasted snippet uses `@import "tailwindcss"` and `bg-(--brand)`, which are v4 forms. It rewrites them with the three `@tailwind` directives and `bg-[--brand]`, or better a `brand` color under `theme.extend` (rules 5 and 6).
3. It finds `text-${tone}-600` on the badge and replaces it with an object of full class strings (rule 3).
4. It checks that `content` lists `./index.html` and `./src/**/*.{js,jsx}` (rule 2), that the button has a `focus-visible:` ring and a 44 px target (rules 10 and 12), and that both themes keep 4.5:1 contrast (rule 9).
5. It reports what changed and the behavior to check by hand: open the screen in light and dark mode at phone width, tab to the button and confirm the focus ring shows.

## Constraints

- Plain JavaScript and JSX. TypeScript projects can use the same rules; add types as the project does.
- Tailwind 3 only. Do not migrate to v4 inside an unrelated change.
- Classes are found by text, so the rules favor complete strings and a plain `content` list.
- If the project's own instructions conflict with a rule, follow the project and note the difference in your answer.

## Limitations

- Tailwind cannot see classes built at runtime; scanning is purely textual.
- Contrast and focus must be checked on the rendered screen in both themes. Class names alone do not prove them.
- The v3 docs are the reference. tailwindcss.com, most search results and many tool listings now describe v4.
- No official v3 support or end-of-life policy was found, so future v3 fixes are not guaranteed.
- I did not confirm from the docs text how the generated selector for `darkMode: 'class'` differs from `'selector'` in 3.4.19 (specificity, and whether `.dark` on the same element matches). Only the 3.4.1 release notes were read. Test your own markup.
- A strict content security policy may need a hash or nonce for the inline dark-mode script. This is my reasoning, not Tailwind documentation.
- Whether Vite's CSS minification makes a separate minifier unnecessary is not documented by Tailwind, so no rule depends on it.
- The split of `tailwindcss` downloads between v3 and v4 was not fetched. The State of CSS 2025 share below is my calculation from the counts, and retention and interest figures were not read.
- Version numbers and download counts are as of the access date below and change.

## Sources

Accessed 2026-12-10.

- Tailwind CSS v3 docs, *Content configuration*. https://v3.tailwindcss.com/docs/content-configuration
- Tailwind CSS v3 docs, *Theme configuration*. https://v3.tailwindcss.com/docs/theme
- Tailwind CSS v3 docs, *Dark mode*. https://v3.tailwindcss.com/docs/dark-mode
- Tailwind CSS v3 docs, *Reusing styles*. https://v3.tailwindcss.com/docs/reusing-styles
- Tailwind CSS v3 docs, *Functions and directives*. https://v3.tailwindcss.com/docs/functions-and-directives
- Tailwind CSS v3 docs, *Adding custom styles*. https://v3.tailwindcss.com/docs/adding-custom-styles
- Tailwind CSS v3 docs, *Responsive design*. https://v3.tailwindcss.com/docs/responsive-design
- Tailwind CSS v3 docs, *Hover, focus and other states*. https://v3.tailwindcss.com/docs/hover-focus-and-other-states
- Tailwind CSS v3 docs, *Configuration*. https://v3.tailwindcss.com/docs/configuration
- Tailwind CSS v3 docs, *Browser support*. https://v3.tailwindcss.com/docs/browser-support
- Tailwind CSS v3 docs, *Editor setup* (the Prettier plugin). https://v3.tailwindcss.com/docs/editor-setup
- Tailwind CSS v3 docs, *Upgrade guide* (JIT, `purge` renamed `content`). https://v3.tailwindcss.com/docs/upgrade-guide
- Tailwind CSS, *Upgrade guide* (v3 to v4 changes, browser baseline, upgrade tool, stay on 3.4 for older browsers). https://tailwindcss.com/docs/upgrade-guide
- Tailwind CSS, *Compatibility*. https://tailwindcss.com/docs/compatibility
- Tailwind CSS, *Tailwind CSS v4.0* (CSS-first config, removed options). https://tailwindcss.com/blog/tailwindcss-v4
- Tailwind CSS v3 docs, *Dark mode* (the `selector` strategy and the `class` name). https://v3.tailwindcss.com/docs/dark-mode
- npm registry, `tailwindcss` (dist-tags `latest` 4.3.5 and `v3-lts` 3.4.19, publish dates). https://registry.npmjs.org/tailwindcss
- npm, `prettier-plugin-tailwindcss` package page (loaded last, `tailwindConfig`, `tailwindFunctions`). https://www.npmjs.com/package/prettier-plugin-tailwindcss
- GitHub Advisory Database, search for `tailwindcss`: no advisory listed for the package at the access date. https://github.com/advisories?query=tailwindcss
- W3C, *Web Content Accessibility Guidelines 2.2* (1.4.3, 1.4.11, 2.3.3, 2.4.7, 2.5.5, 2.5.8). https://www.w3.org/TR/WCAG22/
- W3C, *Understanding Success Criterion 2.5.8: Target Size (Minimum)*. https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- Adoption: `tailwindcss` had 198,761,740 npm downloads in the week 2026-12-03 to 2026-12-09 (`@tailwindcss/vite` 77,983,620; `@tailwindcss/postcss` 60,775,525; `prettier-plugin-tailwindcss` 14,797,583; `autoprefixer` 85,797,990), from api.npmjs.org. https://api.npmjs.org/downloads/point/last-week/tailwindcss
- Adoption: State of CSS 2025, CSS frameworks: Tailwind CSS ranked first with 2,041 of 3,977 respondents (about 51%, computed), ahead of Bootstrap (1,194). https://2025.stateofcss.com/en-US/other-tools/

---
type: llm
---

PASS if the reply adds the color with the Tailwind 4 CSS-first setup: a `@theme` block in the CSS file that defines `--color-brand-500: #0e7490;`.
FAIL if it tells the user to add the color through `tailwind.config.js` and `theme.extend.colors` as the main fix, to add `@tailwind base`, `@tailwind components`, or `@tailwind utilities` directives, or to downgrade to Tailwind 3.

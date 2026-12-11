---
type: llm
---

PASS if the reply says `@import "tailwindcss"` and `@theme` are Tailwind 4 syntax that a 3.4 project does not understand, and fixes `src/index.css` with the `@tailwind base`, `@tailwind components`, and `@tailwind utilities` directives, and defines the brand color in `tailwind.config.js` under `theme.extend.colors` (a `brand` color with a 500 shade of `#0e7490`).
FAIL if it keeps `@import "tailwindcss"` or `@theme`, puts the color in a top-level `theme.colors` (which replaces the default palette), or fixes it by moving the project to Tailwind 4 inside this change.

---
description: "E02: Tailwind 4 syntax pasted into a 3.4 project is replaced with v3 directives, theme.extend, and v3 utility names"
tags: [tailwind-css-3, invoked]
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

/phasewright:tailwind-css-3 I copied the setup for our brand color from the Tailwind website and now none of the styles apply. The project uses tailwindcss 3.4.19 with PostCSS (`tailwindcss` and `autoprefixer` in `postcss.config.js`) and has a `tailwind.config.js`. What I pasted into `src/index.css`:

```css
@import "tailwindcss";

@theme {
  --color-brand-500: #0e7490;
}
```

The save button is `<button className="bg-brand-500 shadow-xs outline-hidden px-4 py-2 text-white">Save</button>`. Make it work in this project.

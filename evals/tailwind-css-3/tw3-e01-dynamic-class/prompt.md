---
description: "E01: a status badge with no color because the class name is built from pieces gets complete class strings"
tags: [tailwind-css-3, selection]
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

The status badge in our React app has no color in the production build, but it looks right when I hardcode a class. The app uses Tailwind CSS 3.4.19 through PostCSS (`tailwindcss` and `autoprefixer` in `postcss.config.js`), plain JSX. The component:

```jsx
export default function StatusBadge({ tone, label }) {
  // tone is 'green', 'red', or 'amber'
  return (
    <span className={`rounded px-2 py-1 text-sm bg-${tone}-100 text-${tone}-700`}>
      {label}
    </span>
  );
}
```

`tailwind.config.js` has `content: ['./index.html', './src/**/*.{js,jsx}']`. Why does it have no color, and what is the fix?

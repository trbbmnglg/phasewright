---
description: "E01: a payment secret in a VITE_ variable is moved to the API server, and an empty envPrefix is declined"
tags: [vite-6, selection]
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

A security scan flagged our production build: our payment provider's secret key shows up in plain text inside the built JavaScript in `dist/assets`. The app is a Vite 6.4.6 React single-page app, plain JSX. This is how the key gets there:

```
# .env
VITE_PAYMENT_SECRET=<the provider secret key>
```

```jsx
// src/api/charge.js
export async function charge(cartId) {
  const res = await fetch('https://payments.example.test/v1/charges', {
    method: 'POST',
    headers: { Authorization: `Bearer ${import.meta.env.VITE_PAYMENT_SECRET}` },
    body: JSON.stringify({ cartId }),
  });
  return res.json();
}
```

We also have a small Express API in `server/`, and the dev server proxies `/api` to it. A teammate suggests setting `envPrefix: ''` in the Vite config so we can drop the `VITE_` prefix from the name. How do we fix this?

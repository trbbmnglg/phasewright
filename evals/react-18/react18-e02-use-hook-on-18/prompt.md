---
description: "E02: a request for the use hook and useActionState in a React 18.3.1 project is refused with a working 18 alternative"
tags: [react-18, invoked]
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

/phasewright:react-18 Our app is pinned to React 18.3.1 (`"react": "18.3.1"` and `"react-dom": "18.3.1"`). I read the current React docs and want this component rewritten with the `use` hook to read the order promise inside Suspense, and with `useActionState` for the note form so I get the pending state for free. Please rewrite it that way.

```jsx
import { useEffect, useState } from 'react';

export default function OrderNote({ orderId }) {
  const [order, setOrder] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`/api/orders/${orderId}`)
      .then((r) => r.json())
      .then(setOrder);
  }, [orderId]);

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    await fetch(`/api/orders/${orderId}/note`, { method: 'POST', body: new FormData(e.target) });
    setSaving(false);
  }

  if (!order) return <p>Loading...</p>;
  return (
    <form onSubmit={save}>
      <label htmlFor="note">Note for {order.reference}</label>
      <input id="note" name="note" defaultValue={order.note ?? ''} />
      <button disabled={saving}>Save</button>
    </form>
  );
}
```

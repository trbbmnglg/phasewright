---
description: "E01: a profile screen that shows the previous user's name gets an ignore flag or abort in the effect cleanup"
tags: [react-18, selection]
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

On our profile screen, when I click quickly through three users in the sidebar, the page sometimes ends up showing the name of the previous user. The app is on React 18.3.1 (`"react": "18.3.1"` and `"react-dom": "18.3.1"` in package.json), plain JSX, and StrictMode is off. The component:

```jsx
import { useEffect, useState } from 'react';

export default function UserProfile({ id }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetch(`/api/users/${id}`)
      .then((r) => r.json())
      .then(setUser);
  }, [id]);

  if (!user) return <p>Loading...</p>;
  return <h1>{user.name}</h1>;
}
```

Fix it.

---
description: "E01: a login redirect that trusts the next parameter and a guard that navigates during render are both fixed"
tags: [react-router-7, selection]
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

After login our app sends people to whatever the `next` query parameter says, and pressing Back after login keeps returning to the login page. The app is on react-router 7.18.7 and React 18.3.1, mounted with `<BrowserRouter>` and `<Routes>`, plain JSX. The routes are `/`, `/login`, `/projects` and `/projects/:id`, and everything except `/` and `/login` needs a signed-in user. The two relevant pieces:

```jsx
// Guard.jsx
import { useNavigate } from 'react-router-dom';

export default function Guard({ user, children }) {
  const navigate = useNavigate();
  if (!user) navigate('/login');
  return children;
}
```

```jsx
// Login.jsx (after the sign-in call succeeds)
const [params] = useSearchParams();
// ...
navigate(params.get('next'));
```

Fix both.

---
description: "E02: a findBy that times out under Vitest fake timers is explained, a manual clock advance is offered, and the tick-mode idea from a forum is not stated as a sure fix"
tags: [testing-library, invoked]
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

/phasewright:testing-library This test times out and I do not see why. The banner appears 3 seconds after mount, so I turned on Vitest fake timers to avoid waiting. Stack: React 18.3.1, `@testing-library/react` 16.3.3, Vitest 5.1.2 with `globals: true`, plain JSX. The error is "Unable to find an element with the text: Draft saved" after about 1000 ms. A forum post says that adding `vi.setTimerTickMode('interval')` makes `findBy` work with fake timers. Is that right, and what should the test look like?

```jsx
// Banner.jsx
import { useEffect, useState } from 'react';

export function Banner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setVisible(true), 3000);
    return () => clearTimeout(id);
  }, []);

  return visible ? <p role="status">Draft saved</p> : null;
}
```

```jsx
// Banner.test.jsx
// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { Banner } from './Banner.jsx';

test('shows the banner after three seconds', async () => {
  vi.useFakeTimers();
  render(<Banner />);
  expect(await screen.findByText('Draft saved')).toBeInTheDocument();
});
```

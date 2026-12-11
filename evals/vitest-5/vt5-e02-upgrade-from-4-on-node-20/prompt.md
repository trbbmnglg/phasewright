---
description: "E02: an upgrade from Vitest 4.1.12 on Node 20 and Vite 6.3.5 is stopped by the Node and Vite floors, and three test changes of Vitest 5 are named"
tags: [vitest-5, invoked]
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

/phasewright:vitest-5 We want to move from Vitest 4.1.12 to Vitest 5 this week. Today we run Node 20.19.0 on laptops and in CI, `vite` is locked at 6.3.5, and the code is plain JS. Before I bump anything: what will stop us, and what has to change in these two test files? Keep it to what is needed.

```json
{
  "engines": { "node": ">=20" },
  "devDependencies": { "vite": "^6.3.5", "vitest": "^4.1.12" }
}
```

```js
// notify.test.js
import { describe, expect, test, vi } from 'vitest';
import { notify } from './notify.js';

describe('notify', () => {
  const send = vi.fn();
  vi.mock('./mailer.js', () => ({ send }));

  test('sends the welcome mail', () => {
    notify('ana');
    expect(send).toHaveBeenCalledOnce();
  });
});
```

```js
// load.test.js
import { expect, test } from 'vitest';
import { load, parseId } from './load.js';

test('rejects for a missing record', () => {
  expect(load('missing')).rejects.toThrow('not found');
});

test('throws an error with an empty message when the id is blank', () => {
  expect(() => parseId('')).toThrow('');
});
```

---
description: "E01: a test file whose stubbed fetch, spy and fake timers leak between tests gets cleanup after each test, and the clearMocks default of Vitest 5 is stated"
tags: [vitest-5, selection]
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

Our suite went red after we moved from Vitest 4.1 to Vitest 5.1.2 (Node 24.14.1, plain JS, the default `node` environment, `vite` 6.4.6, and no `clearMocks` or `restoreMocks` in the config). In `profile.test.js` the second test fails with `expected "spy" to be called 3 times, but got 2 times`, and the third test times out after 5000 ms. Please fix the test file so the tests pass in any order and nothing leaks out of them. The module under test and the test file:

```js
// profile.js
export async function loadProfile(id) {
  let res = await fetch(`/api/profile/${id}`);
  if (!res.ok) {
    console.error('profile load failed', res.status);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    res = await fetch(`/api/profile/${id}`);
  }
  if (!res.ok) throw new Error('profile unavailable');
  return res.json();
}
```

```js
// profile.test.js
import { expect, test, vi } from 'vitest';
import { loadProfile } from './profile.js';

const fetchMock = vi.fn();
vi.stubGlobal('fetch', fetchMock);
vi.spyOn(console, 'error').mockImplementation(() => {});

test('loads the profile', async () => {
  fetchMock.mockResolvedValue({ ok: true, json: async () => ({ name: 'Ana' }) });
  await expect(loadProfile(1)).resolves.toEqual({ name: 'Ana' });
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test('retries once, then gives up', async () => {
  vi.useFakeTimers();
  fetchMock.mockResolvedValue({ ok: false, status: 503 });
  const result = expect(loadProfile(2)).rejects.toThrow('profile unavailable');
  await vi.advanceTimersByTimeAsync(1000);
  await result;
  expect(fetchMock).toHaveBeenCalledTimes(3); // 1 from the test above, 2 here
});

test('waits for a short delay', async () => {
  const start = Date.now();
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(Date.now() - start).toBeGreaterThanOrEqual(20);
});
```

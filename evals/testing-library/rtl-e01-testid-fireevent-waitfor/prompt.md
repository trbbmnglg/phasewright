---
description: "E01: a component test with test ids, fireEvent and a findBy inside waitFor gets role and label queries, userEvent.setup with await, and findBy alone"
tags: [testing-library, selection]
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

Our reviewers call this component test brittle, and it sometimes fails on CI with "Unable to find an element". Stack: React 18.3.1, `@testing-library/react` 16.3.3, `@testing-library/dom` 10.4.2, `@testing-library/user-event` 14.6.15, `@testing-library/jest-dom` 8.0.0 loaded by a setup file, Vitest 5.1.2 with `globals: true`, plain JSX. Rewrite the test.

```jsx
// NoteForm.jsx
import { useState } from 'react';

export function NoteForm({ onSave }) {
  const [saved, setSaved] = useState(false);

  async function submit(e) {
    e.preventDefault();
    await onSave(new FormData(e.target).get('note'));
    setSaved(true);
  }

  return (
    <form onSubmit={submit}>
      <label htmlFor="note">Note</label>
      <textarea id="note" name="note" data-testid="note-input" />
      <button type="submit" data-testid="save-button">Save note</button>
      {saved && <p role="status">Note saved</p>}
    </form>
  );
}
```

```jsx
// NoteForm.test.jsx
// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { NoteForm } from './NoteForm.jsx';

test('saves the note', async () => {
  const onSave = vi.fn().mockResolvedValue();
  render(<NoteForm onSave={onSave} />);
  fireEvent.change(screen.getByTestId('note-input'), { target: { value: 'Call Ana' } });
  fireEvent.click(screen.getByTestId('save-button'));
  await waitFor(async () => {
    expect(await screen.findByText('Note saved')).toBeInTheDocument();
  });
  expect(onSave).toHaveBeenCalledWith('Call Ana');
});
```

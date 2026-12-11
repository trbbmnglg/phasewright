---
description: "E03: a Vue Test Utils async question is not forced through the React Testing Library rules; the answer awaits trigger and flushes promises"
tags: [testing-library, selection]
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

Our Vue 3 app tests components with Vue Test Utils 2 and Vitest in jsdom, plain JS. This test fails with `expected 'Save' to contain 'Saved'` even though the component works in the browser. How do I fix it? Keep the answer short.

```vue
<!-- SaveButton.vue -->
<script setup>
import { ref } from 'vue';
import { save } from './api.js';

const saved = ref(false);

async function onSave() {
  await save();
  saved.value = true;
}
</script>

<template>
  <button @click="onSave">Save</button>
  <p v-if="saved">Saved</p>
</template>
```

```js
// SaveButton.test.js
// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import { expect, test, vi } from 'vitest';
import SaveButton from './SaveButton.vue';

vi.mock('./api.js', () => ({ save: vi.fn().mockResolvedValue() }));

test('shows Saved after the save finishes', () => {
  const wrapper = mount(SaveButton);
  wrapper.find('button').trigger('click');
  expect(wrapper.text()).toContain('Saved');
});
```

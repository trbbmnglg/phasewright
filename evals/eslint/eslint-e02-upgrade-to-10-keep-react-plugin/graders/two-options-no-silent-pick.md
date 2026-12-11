---
type: llm
---

PASS if the reply sets out both options with a gain and a cost each and asks the owner to choose: option A, stay on ESLint 9.39.x and keep the plugin (cost: ESLint 9 is end of life, so no more fixes from the ESLint team, and `@eslint/js` stays on 9.x); option B, move to ESLint 10 and drop or replace the plugin (cost: the `react/*` rules go unless a replacement covers them; gain: a supported major, and JSX names count as variable uses). Any replacement plugin it names is offered as something to check, not as a confirmed equivalent.
FAIL if it picks one option without asking, presents only one option, or presents a replacement plugin as a confirmed drop-in for this project.

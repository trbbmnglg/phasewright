---
type: llm
---

PASS if the reply treats the project as Vite 8: it names the Rolldown-era option (`build.rolldownOptions`) or tells the user to check the Vite 8 documentation for the current chunking option, and it does not apply the Vite 6 rules.
FAIL if it tells the user to downgrade or pin `vite` to 6.4.x, says Vite 8 is not supported, or gives `build.rollupOptions.output.manualChunks` in its object form as the correct Vite 8 answer.

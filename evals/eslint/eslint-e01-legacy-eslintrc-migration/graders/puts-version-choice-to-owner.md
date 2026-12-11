---
type: llm
---

PASS if the reply says ESLint 8.57.1 is end of life, and that `eslint-plugin-react` 7.37.5 declares support only up to ESLint 9, not 10, which makes the target major a decision. It sets out both options with a cost for each (stay on ESLint 9.39.x and keep the plugin, with ESLint 9 end of life; or move to ESLint 10 and drop or replace the plugin, losing the `react/*` rules unless something covers them) and asks the owner which. A config written with the plugin lines marked as depending on that answer is fine.
FAIL if it announces one major as the decision without asking, installs ESLint 10 and keeps the plugin as if that works, gets past the peer range with `--legacy-peer-deps`, `--force` or overrides, says ESLint 8 is still supported, or never mentions the plugin's peer range.

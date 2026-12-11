---
type: llm
---

PASS if the reply says Vitest 5 needs Node 22.12 or newer (its `engines` is `^22.12.0 || ^24.0.0 || >=26.0.0`), so Node 20 has to be replaced in `engines` and in CI first, and that `vite` must be 6.4.0 or newer, so the locked 6.3.5 is too old. It may add that `vite` is now a required peer that the project installs itself.
FAIL if it says Node 20 or Vite 6.3.5 will work with Vitest 5, names a lower floor (for example Node 18 or 20, or Vite 5), or recommends Node 23 or 25, which are outside the supported range.

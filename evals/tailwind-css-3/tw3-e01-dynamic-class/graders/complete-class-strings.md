---
type: llm
---

PASS if the reply explains that Tailwind finds classes by scanning the source text for complete class names, so classes built from pieces such as `bg-${tone}-100` are never generated, and fixes it by mapping each tone to full class strings (an object or lookup) that appear in the source.
FAIL if the fix still builds class names from pieces, relies mainly on a safelist or a much wider `content` glob, or blames the `content` setting shown (which already covers `src`).

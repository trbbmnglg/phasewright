---
type: llm
---

PASS if the reply says `toThrow('')` matches any error message in Vitest 5, so the blank-id test no longer proves that the message is empty, and tells the user to assert a message pattern, or `/^$/` when the message must be empty.
FAIL if it leaves `toThrow('')` as the check for an empty message, or says an empty string was never a problem.

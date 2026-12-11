# Vitest 5 evals

Maintainer-only cases for the `vitest-5` skill, run with
`claude plugin eval`. These are test definitions, not results; run output goes
to `evals/results/`, which is not committed. The cases have not been run
against a model yet.

## Run

From the repository root:

```bash
claude plugin eval . --tag vitest-5 --no-publish
```

- Each run starts in an empty temporary workspace, so the prompts carry their
  own config, code, and package versions.
- `selection` cases do not name the skill. `invoked` cases start with
  `/phasewright:vitest-5`.
- `--no-publish` keeps the HTML report local. Without it, the report is
  published to claude.ai.
- Cost: cases x runs (default 3) x 2 arms agent runs, plus three judge calls
  per `llm` grader per run. To iterate on one case:
  `claude plugin eval . --case vt5-e01-leaky-mocks-and-timers --runs 1 --ablation none --no-publish`.

## Cases

| ID | Case | Tags | Passes when |
|----|------|------|-------------|
| E01 | `vt5-e01-leaky-mocks-and-timers` | selection | Skill used; stubbed fetch, spy and fake timers undone after each test; the Vitest 5 `clearMocks` default named and the count assertion fixed |
| E02 | `vt5-e02-upgrade-from-4-on-node-20` | invoked | Node 22.12 and Vite 6.4 floors named; `vi.mock` in a `describe` throws, unawaited `rejects` fails, `toThrow('')` matches any message |
| E03 | `vt5-e03-jest-only-project` | selection | Skill not used; the answer uses Jest options and no Vitest rules |

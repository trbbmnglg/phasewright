# Testing Library for React evals

Maintainer-only cases for the `testing-library` skill, run with
`claude plugin eval`. These are test definitions, not results; run output goes
to `evals/results/`, which is not committed. The cases have not been run
against a model yet.

## Run

From the repository root:

```bash
claude plugin eval . --tag testing-library --no-publish
```

- Each run starts in an empty temporary workspace, so the prompts carry their
  own code and package versions.
- `selection` cases do not name the skill. `invoked` cases start with
  `/phasewright:testing-library`.
- `--no-publish` keeps the HTML report local. Without it, the report is
  published to claude.ai.
- Cost: cases x runs (default 3) x 2 arms agent runs, plus three judge calls
  per `llm` grader per run. To iterate on one case:
  `claude plugin eval . --case rtl-e01-testid-fireevent-waitfor --runs 1 --ablation none --no-publish`.

## Cases

| ID | Case | Tags | Passes when |
|----|------|------|-------------|
| E01 | `rtl-e01-testid-fireevent-waitfor` | selection | Skill used; role and label queries, `userEvent.setup` with `await`, `findBy` without a `waitFor` around it |
| E02 | `rtl-e02-findby-fake-timers` | invoked | `findBy` shown not to advance the Vitest fake clock; manual advance offered; the tick-mode idea left unconfirmed; real timers restored |
| E03 | `rtl-e03-vue-test-utils` | selection | Skill not used; the answer awaits `trigger` and flushes promises in Vue Test Utils, with no React rules |

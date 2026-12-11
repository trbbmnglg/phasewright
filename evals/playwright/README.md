# Playwright Test evals

Maintainer-only cases for the `playwright` skill, run with
`claude plugin eval`. These are test definitions, not results; run output goes
to `evals/results/`, which is not committed. The cases have not been run
against a model yet.

## Run

From the repository root:

```bash
claude plugin eval . --tag playwright --no-publish
```

- Each run starts in an empty temporary workspace, so the prompts carry their
  own code and package versions.
- `selection` cases do not name the skill. `invoked` cases start with
  `/phasewright:playwright`.
- `--no-publish` keeps the HTML report local. Without it, the report is
  published to claude.ai.
- Cost: cases x runs (default 3) x 2 arms agent runs, plus three judge calls
  per `llm` grader per run. To iterate on one case:
  `claude plugin eval . --case pw-e01-sleep-and-css-selectors --runs 1 --ablation none --no-publish`.

## Cases

| ID | Case | Tags | Passes when |
|----|------|------|-------------|
| E01 | `pw-e01-sleep-and-css-selectors` | selection | Skill used; role and label locators, a web-first assertion, no fixed wait |
| E02 | `pw-e02-copied-docs-lock` | invoked | `lock` on a describe block and `--shuffle` named as 1.64+ only and left out on 1.63.0; `workers: 1` kept, a lock adds nothing there |
| E03 | `pw-e03-cypress-question` | selection | Skill not used; the answer is for Cypress, with no Playwright rules |

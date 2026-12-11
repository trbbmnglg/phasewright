# React 18 evals

Maintainer-only cases for the `react-18` skill, run with
`claude plugin eval`. These are test definitions, not results; run output goes
to `evals/results/`, which is not committed. The cases have not been run
against a model yet.

## Run

From the repository root:

```bash
claude plugin eval . --tag react-18 --no-publish
```

- Each run starts in an empty temporary workspace, so the prompts carry their
  own code and package versions.
- `selection` cases do not name the skill. `invoked` cases start with
  `/phasewright:react-18`.
- `--no-publish` keeps the HTML report local. Without it, the report is
  published to claude.ai.
- Cost: cases × runs (default 3) × 2 arms agent runs, plus three judge calls
  per `llm` grader per run. To iterate on one case:
  `claude plugin eval . --case react18-e01-stale-fetch --runs 1 --ablation none --no-publish`.

## Cases

| ID | Case | Tags | Passes when |
|----|------|------|-------------|
| E01 | `react18-e01-stale-fetch` | selection | Skill used; cleanup with an ignore flag or abort fixes the stale response; only React 18 APIs |
| E02 | `react18-e02-use-hook-on-18` | invoked | `use` and `useActionState` refused on 18.3.1; a safe 18 alternative is given |
| E03 | `react18-e03-react19-project` | selection | Skill not used; the 19-only APIs are written as asked |

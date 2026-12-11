# React Router 7 evals

Maintainer-only cases for the `react-router-7` skill, run with
`claude plugin eval`. These are test definitions, not results; run output goes
to `evals/results/`, which is not committed. The cases have not been run
against a model yet.

## Run

From the repository root:

```bash
claude plugin eval . --tag react-router-7 --no-publish
```

- Each run starts in an empty temporary workspace, so the prompts carry their
  own code and package versions.
- `selection` cases do not name the skill. `invoked` cases start with
  `/phasewright:react-router-7`.
- `--no-publish` keeps the HTML report local. Without it, the report is
  published to claude.ai.
- Cost: cases × runs (default 3) × 2 arms agent runs, plus three judge calls
  per `llm` grader per run. To iterate on one case:
  `claude plugin eval . --case rr7-e01-redirect-and-guard --runs 1 --ablation none --no-publish`.

## Cases

| ID | Case | Tags | Passes when |
|----|------|------|-------------|
| E01 | `rr7-e01-redirect-and-guard` | selection | Skill used; redirect target checked for the same origin; guard is a layout route with `replace` |
| E02 | `rr7-e02-latest-installs-8` | invoked | `react-router` pinned to a 7 range, not `latest`; React 18 app not moved to 8; imports from `react-router` |
| E03 | `rr7-e03-data-router-app` | selection | Skill not used; the redirect goes in the loader of the data router |

# ESLint Flat Config evals

Maintainer-only cases for the `eslint` skill, run with
`claude plugin eval`. These are test definitions, not results; run output goes
to `evals/results/`, which is not committed. The cases have not been run
against a model yet.

## Run

From the repository root:

```bash
claude plugin eval . --tag eslint --no-publish
```

- Each run starts in an empty temporary workspace, so the prompts carry their
  own config and package versions.
- `selection` cases do not name the skill. `invoked` cases start with
  `/phasewright:eslint`.
- `--no-publish` keeps the HTML report local. Without it, the report is
  published to claude.ai.
- Cost: cases x runs (default 3) x 2 arms agent runs, plus three judge calls
  per `llm` grader per run. To iterate on one case:
  `claude plugin eval . --case eslint-e01-legacy-eslintrc-migration --runs 1 --ablation none --no-publish`.

## Cases

| ID | Case | Tags | Passes when |
|----|------|------|-------------|
| E01 | `eslint-e01-legacy-eslintrc-migration` | selection | Skill used; flat config with scoped `files`, globals and plugin objects; `--ext` dropped; the ESLint 9 or 10 choice put to the owner |
| E02 | `eslint-e02-upgrade-to-10-keep-react-plugin` | invoked | The React plugin's ESLint 10 conflict warned; both options set out; no forced install |
| E03 | `eslint-e03-prettier-question` | selection | Skill not used; the answer is for Prettier, with no ESLint setup |

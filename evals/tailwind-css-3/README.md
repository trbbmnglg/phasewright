# Tailwind CSS 3 evals

Maintainer-only cases for the `tailwind-css-3` skill, run with
`claude plugin eval`. These are test definitions, not results; run output goes
to `evals/results/`, which is not committed. The cases have not been run
against a model yet.

## Run

From the repository root:

```bash
claude plugin eval . --tag tailwind-css-3 --no-publish
```

- Each run starts in an empty temporary workspace, so the prompts carry their
  own code, config, and package versions.
- `selection` cases do not name the skill. `invoked` cases start with
  `/phasewright:tailwind-css-3`.
- `--no-publish` keeps the HTML report local. Without it, the report is
  published to claude.ai.
- Cost: cases × runs (default 3) × 2 arms agent runs, plus three judge calls
  per `llm` grader per run. To iterate on one case:
  `claude plugin eval . --case tw3-e01-dynamic-class --runs 1 --ablation none --no-publish`.

## Cases

| ID | Case | Tags | Passes when |
|----|------|------|-------------|
| E01 | `tw3-e01-dynamic-class` | selection | Skill used; a class built from pieces becomes complete class strings |
| E02 | `tw3-e02-v4-syntax` | invoked | Tailwind 4 syntax replaced with v3 directives, `theme.extend`, and v3 utility names |
| E03 | `tw3-e03-v4-project` | selection | Skill not used; the brand color is added with `@theme` as in Tailwind 4 |

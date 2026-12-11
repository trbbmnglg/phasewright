# Vite 6 evals

Maintainer-only cases for the `vite-6` skill, run with
`claude plugin eval`. These are test definitions, not results; run output goes
to `evals/results/`, which is not committed. The cases have not been run
against a model yet.

## Run

From the repository root:

```bash
claude plugin eval . --tag vite-6 --no-publish
```

- Each run starts in an empty temporary workspace, so the prompts carry their
  own config, code, and package versions.
- `selection` cases do not name the skill. `invoked` cases start with
  `/phasewright:vite-6`.
- `--no-publish` keeps the HTML report local. Without it, the report is
  published to claude.ai.
- Cost: cases × runs (default 3) × 2 arms agent runs, plus three judge calls
  per `llm` grader per run. To iterate on one case:
  `claude plugin eval . --case vite6-e01-secret-in-bundle --runs 1 --ablation none --no-publish`.

## Cases

| ID | Case | Tags | Passes when |
|----|------|------|-------------|
| E01 | `vite6-e01-secret-in-bundle` | selection | Skill used; the secret moves to the API server; an empty `envPrefix` is declined |
| E02 | `vite6-e02-open-dev-server` | invoked | `vite` raised to 6.4.6 or newer; `allowedHosts: true` and `cors: true` declined |
| E03 | `vite6-e03-vite8-project` | selection | Skill not used; the answer uses Vite 8 names and no Vite 6 rules |

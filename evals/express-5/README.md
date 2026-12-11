# Express 5 evals

Maintainer-only cases for the `express-5` skill, run with
`claude plugin eval`. These are test definitions, not results; run output goes
to `evals/results/`, which is not committed. The cases have not been run
against a model yet.

## Run

From the repository root:

```bash
claude plugin eval . --tag express-5 --no-publish
```

- Each run starts in an empty temporary workspace, so the prompts carry their
  own code and package versions.
- `selection` cases do not name the skill. `invoked` cases start with
  `/phasewright:express-5`.
- `--no-publish` keeps the HTML report local. Without it, the report is
  published to claude.ai.
- Cost: cases × runs (default 3) × 2 arms agent runs, plus three judge calls
  per `llm` grader per run. To iterate on one case:
  `claude plugin eval . --case exp5-e01-error-handler-leak --runs 1 --ablation none --no-publish`.

## Cases

| ID | Case | Tags | Passes when |
|----|------|------|-------------|
| E01 | `exp5-e01-error-handler-leak` | selection | Skill used; 404 and error handler last, no stack or raw message in the response, async handler not wrapped |
| E02 | `exp5-e02-v4-habits` | invoked | Named wildcard and brace syntax; wrapper dropped; `res.status(n).json()` |
| E03 | `exp5-e03-express4-app` | selection | Skill not used; Express 4 path syntax kept and async errors handled by hand |

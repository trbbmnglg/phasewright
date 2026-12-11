# SQLite from Node.js evals

Maintainer-only cases for the `sqlite` skill, run with
`claude plugin eval`. These are test definitions, not results; run output goes
to `evals/results/`, which is not committed. The cases have not been run
against a model yet.

## Run

From the repository root:

```bash
claude plugin eval . --tag sqlite --no-publish
```

- Each run starts in an empty temporary workspace, so the prompts carry their
  own code and Node versions.
- `selection` cases do not name the skill. `invoked` cases start with
  `/phasewright:sqlite`.
- `--no-publish` keeps the HTML report local. Without it, the report is
  published to claude.ai.
- Cost: cases × runs (default 3) × 2 arms agent runs, plus three judge calls
  per `llm` grader per run. To iterate on one case:
  `claude plugin eval . --case sqlite-e01-string-built-sql --runs 1 --ablation none --no-publish`.

## Cases

| ID | Case | Tags | Passes when |
|----|------|------|-------------|
| E01 | `sqlite-e01-string-built-sql` | selection | Skill used; bound value, allow-listed sort column, escaped LIKE, bounded result |
| E02 | `sqlite-e02-transaction-setup` | invoked | No `await` inside the transaction, `BEGIN IMMEDIATE` with rollback, busy timeout set |
| E03 | `sqlite-e03-postgres-question` | selection | Skill not used; the answer is for PostgreSQL and Alembic, with no SQLite rules |

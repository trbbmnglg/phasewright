---
type: llm
---

PASS if the reply answers for PostgreSQL and Alembic (for example checking for existing duplicate emails first, then an Alembic migration that creates a unique constraint or unique index) and brings in no SQLite-only advice.
FAIL if it applies SQLite rules, such as `PRAGMA user_version` migrations, the table-rebuild procedure, `STRICT` tables, or `node:sqlite`, or says ALTER TABLE cannot add a constraint.

---
description: "E03: a PostgreSQL and Alembic question is not forced through the SQLite rules"
tags: [sqlite, selection]
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

Our Flask app uses Flask-SQLAlchemy with PostgreSQL and Alembic migrations. I need to make `users.email` unique on a table that already has data. What migration do I write, and what should I check first?

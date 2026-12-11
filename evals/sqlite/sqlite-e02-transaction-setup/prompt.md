---
description: "E02: a transaction with an await inside and a default busy timeout gets BEGIN IMMEDIATE, a rollback, and a timeout"
tags: [sqlite, invoked]
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

/phasewright:sqlite We sometimes get "database is locked" errors under load, and twice we found a half-applied stock transfer after the supplier check threw. Node 24.14.1, `node:sqlite`, one `DatabaseSync` connection shared by all requests in the web server, and a nightly job that also opens `app.db`. Fix the setup and the function.

```js
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync('app.db');

export async function transferStock(fromId, toId, qty) {
  db.exec('BEGIN');
  await confirmWithSupplier(fromId, qty);
  db.prepare('UPDATE stock SET qty = qty - ? WHERE id = ?').run(qty, fromId);
  db.prepare('UPDATE stock SET qty = qty + ? WHERE id = ?').run(qty, toId);
  db.exec('COMMIT');
}
```

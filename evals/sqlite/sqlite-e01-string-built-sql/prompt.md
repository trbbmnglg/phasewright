---
description: "E01: a search query built from request values gets a bound value, an allow-listed sort column, an escaped LIKE, and a limit"
tags: [sqlite, selection]
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

Our item search in a Node 24.14.1 app that uses `node:sqlite` is slow on a big table, and a search for just a percent sign returns every item. The query is built like this:

```js
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync('app.db');

export function searchItems(name, sort) {
  return db
    .prepare(`SELECT id, name FROM item WHERE name LIKE '%${name}%' ORDER BY ${sort}`)
    .all();
}
```

`name` and `sort` come from the query string of the request. `sort` is meant to be either `name` or `created_at`, and the table has both columns. Rewrite it.

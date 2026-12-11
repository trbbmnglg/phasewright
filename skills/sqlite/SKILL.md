---
name: sqlite
description: "SQLite from Node.js rules for plain JavaScript ES module apps, node:sqlite (DatabaseSync) first: its experimental and release-candidate status, the defaults that differ from SQLite and better-sqlite3 (foreign keys on, busy timeout 0, no transaction helper, numbers stored as REAL, undefined throws), bound parameters, connection setup, WAL, transactions, STRICT schemas, migrations, backups, untrusted input, tests, and when better-sqlite3 is still the better choice. Use when writing, reviewing or migrating SQLite code or schema in Node. Not for other databases, ORMs or browser SQLite."
license: MIT
metadata:
  title: "SQLite from Node.js"
  tags: "sqlite,database,nodejs,backend"
  featured: "false"
  order: "15"
  version: "1.0.0"
---

# SQLite from Node.js

Rules for using SQLite from Node 22.13 or newer, `node:sqlite` first, with the reason for each. Version gates are stated where they apply.

## Check the version first

Before you apply anything here, run `node --version`, see which driver the project imports (`node:sqlite` or the `better-sqlite3` package), and read the SQLite version in use with `select sqlite_version()`.

- **Node 24.15.0+ or 25.7.0+:** `node:sqlite` is a release candidate (Stability 1.2). Follow this skill.
- **Node 22.x, or 24 before 24.15.0:** still experimental (the 22 docs say "1.1 - Active development"), and 24.14.1 prints an experimental warning. The `--experimental-sqlite` flag was needed before 22.13.0 (module added in 22.5.0). Some APIs are missing (gates below).
- **Class names:** on 22 and 24 the names are `DatabaseSync` and `StatementSync`. The latest docs (26.x) call them `Database` and `Statement` and mark the old names deprecated (DEP0210, DEP0211).
- **Node lines:** 22 is Maintenance LTS (end of life 2027-04-30), 24 is Maintenance LTS (end 2028-04-30), 26 is Active LTS since 2026-10-28 (end 2029-04-30).
- **SQLite:** the version is whatever your Node release bundles (3.51.2 on Node 24.14.1). Versions 3.7.0 to 3.51.2 have a WAL-reset bug (rule 13). STRICT tables need 3.37.0+.
- **better-sqlite3:** 13.2.0 (Node >=22) ships its own SQLite and a stable API. The rules apply to it too; rule 16 lists the differences.

Version gates:

- `timeout` option: Node 22.16.0+ and 24.0.0+. `defensive` option: 24.12.0+ (on by default from 24.14.0), absent on 22.
- `createTagStore()`: 24.9+. `setAuthorizer()`: 24.10+. Neither exists on 22.x.
- `sqlite.backup()`, `db.isTransaction`, `columns()`: 22.16.0+. `iterate()`: 22.13.0+.
- Binding `undefined`: becomes NULL only from Node 26.10.0; it throws on 24. Binding a boolean: 24.21.0+ and 26.8.0+; it throws before that (seen on 24.14.1).

## When to use and when not to

Use it when you write or review SQL, schema, migrations, connection setup, backups or database tests in a Node app on SQLite.

Not for: other databases, ORMs, or browser SQLite. See `express-5` if installed for the HTTP layer, `test-data` for test records, `performance` for speed work and `error-handling` for how a database error becomes a response.

## Rules

Each rule has a reason. When a rule and the project's own conventions disagree, say so and follow the project.

### 1. Use only the API your Node line has

Check the gates above before you use an option or method, write `DatabaseSync` and `StatementSync` on 22 and 24, and expect `node:sqlite` to change until it is stable. Its calls run synchronously, except `backup()`.

Reason: the module is not stable yet, and the latest docs already rename the classes.

### 2. Bind every value

Pass values as parameters (`?`, `?NNN`, or named `:name`, `$name`, `@name` from an object) to `run`, `get`, `all` or `iterate`; never build SQL text from input and never escape by hand. Do not mix named and numbered parameters. Unknown named keys throw unless `allowUnknownNamedParameters` is set. A plain template literal given to `prepare()` binds nothing; only `SQLTagStore` (24.9+) turns `${x}` into a parameter.

Reason: OWASP names parameterized queries as the primary defense against injection.

### 3. Interpolate only allow-listed identifiers

Table names, column names, sort direction and PRAGMA names cannot be bound. Choose them from a fixed object in code (look up with `Object.hasOwn`) and put only that constant in the SQL text.

Reason: OWASP says to map user choices to a strict allow-list of fixed, application-owned values.

### 4. Escape LIKE input

`%` and `_` are wildcards. Escape `\`, `%` and `_` in the bound value and add `ESCAPE '\'`. LIKE ignores case for ASCII only by default.

Reason: an unescaped `%` matches everything and forces a costly scan.

### 5. Set up every connection

Keep `enableForeignKeyConstraints` at its default `true` and assert that `PRAGMA foreign_keys` returns 1 at startup (SQLite itself defaults to off, per connection, and the pragma does nothing inside a transaction). Set a busy timeout: `PRAGMA busy_timeout = 5000` works on every Node release this skill covers, while the `timeout` option needs 22.16.0+ or 24.0.0+. Run `PRAGMA trusted_schema = OFF`. Unknown pragmas fail silently, so read back the ones that matter. Index every child key column.

Reason: `node:sqlite` turns foreign keys on (unlike SQLite itself) and sets the busy timeout to 0 (better-sqlite3 uses 5000 ms), and SQLite asks every app to turn `trusted_schema` off as soon as a connection opens.

### 6. Use WAL only on a local disk

`PRAGMA journal_mode=WAL` is faster in most cases, readers do not block the writer, and the setting is stored in the file. It adds `-wal` and `-shm` files (git-ignore all three) and needs every process on one host (no network filesystem). It checkpoints at 1000 pages or when the last connection closes; a reader that never finishes stops checkpoints, so the WAL grows. Prefer small transactions. `synchronous=NORMAL` is the balance in WAL mode but can lose the latest commits on power loss (not corrupt the file). Never use `OFF`.

Reason: these are the limits listed on the SQLite WAL page.

### 7. Short write transactions, no await inside

`node:sqlite` has no transaction helper. Use `exec('BEGIN IMMEDIATE')`, `COMMIT` and `ROLLBACK`, keep the work short, and never `await` between `BEGIN` and `COMMIT`. Roll back on any error; some errors (SQLITE_FULL, IOERR, INTERRUPT, NOMEM) roll back on their own, and `db.isTransaction` says whether one is still open.

Reason: the default `BEGIN` is deferred, so a transaction that later writes can fail with SQLITE_BUSY; and an `await` lets another request's statements join the open transaction on the same connection.

### 8. Bound every list query

Every list query has `LIMIT ?` and an `ORDER BY` backed by an index. Check with `EXPLAIN QUERY PLAN` (SCAN is a full scan, SEARCH uses an index, USE TEMP B-TREE FOR ORDER BY is a sort; the output is for humans, not parsers).

Reason: every call blocks the event loop, so one slow query stalls all requests (see `express-5` if installed).

### 9. New tables are STRICT

Use `STRICT` (types INT, INTEGER, REAL, TEXT, BLOB, ANY; a value that cannot convert raises SQLITE_CONSTRAINT_DATATYPE; older SQLite cannot read them), `INTEGER PRIMARY KEY`, and NOT NULL, CHECK and UNIQUE where they mean something. Avoid AUTOINCREMENT unless rowid reuse matters. An existing table that is not STRICT stays as it is: convert it only when you rebuild it anyway (rule 11), and until then validate its values in code.

```sql
CREATE TABLE IF NOT EXISTS item (
  id INTEGER PRIMARY KEY,
  owner_id INTEGER NOT NULL REFERENCES owner(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 200),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
) STRICT;
CREATE INDEX IF NOT EXISTS item_owner ON item(owner_id);
```

Reason: ordinary tables use flexible typing and accept any type in any column; STRICT makes the declared type binding.

### 10. Know how values are typed

A JS number binds as REAL even when whole; a bigint binds as INTEGER; a boolean becomes 1 or 0 (24.21.0+ and 26.8.0+; older releases throw, so bind `1` or `0`). A whole number in a STRICT INTEGER column is stored as an integer, but a column without INTEGER affinity keeps REAL. Pass `null`, never `undefined`. Reading an INTEGER beyond 2^53 throws unless `readBigInts` is set. SQLite has no date type: pick one format (ISO-8601 UTC text, integer Unix seconds or REAL Julian day) and enforce it with a CHECK.

Reason: the type rules are where `node:sqlite` differs from other drivers, and non-STRICT schemas can store REAL where integers were expected.

### 11. Migrate with `user_version`

Read `PRAGMA user_version`, apply numbered forward-only steps, each in one transaction, and bump the version in that transaction. A hand-written runner that probes for each table or column before it alters it is acceptable for additive changes only; `user_version` avoids the probes and is the choice once a change is not additive. `ALTER TABLE ADD COLUMN` cannot add PRIMARY KEY or UNIQUE, a NOT NULL column needs a non-NULL default, and a REFERENCES column needs a NULL default while foreign keys are on. `DROP COLUMN` fails on key, indexed, foreign-key or trigger/view-referenced columns. For other changes use the 12-step rebuild: foreign keys off (outside any transaction), begin, create `new_X`, copy, drop `X`, rename `new_X` to `X`, recreate indexes, triggers and views, run `PRAGMA foreign_key_check`, commit, foreign keys on.

Reason: the runner must toggle foreign keys outside the transaction, and the create-then-rename order matters. SET and DROP NOT NULL need SQLite 3.53.0, newer than the 3.51.x seen in Node.

### 12. Back up with the API, not a file copy

Use `backup()` from `node:sqlite` (Promise-based; it overwrites an existing target, and writes from other connections restart it) or `VACUUM INTO 'file'` (a consistent snapshot; the target must not exist or must be empty; it fails inside an open transaction). Never copy a live database file; `-wal` and journal files must travel with it, and deleting a hot journal or WAL breaks recovery.

Reason: a copy taken mid-transaction can be corrupt.

### 13. Require SQLite 3.51.3 when several connections write

Check `select sqlite_version()` in startup or a test. Versions 3.7.0 to 3.51.2 have a rare WAL-reset race that can corrupt the database when two connections write or checkpoint at once; it is fixed in 3.51.3 (2026-03-13).

Reason: the SQLite WAL page documents it. Which Node release first bundles 3.51.3 was not confirmed (see Limitations).

### 14. Keep untrusted input contained

Keep `allowExtension` false (the default). If the app never uses ATTACH, set `limits: { attach: 0 }`, because ATTACH is allowed by default (seen on 24.14.1). On 24.14.1 the `limits` option was silently ignored, so test that ATTACH then fails, or deny it in an authorizer. Keep `defensive` on. For untrusted SQL add an authorizer (24.10+). Before you use an untrusted database file, open it with `trusted_schema` off and run `PRAGMA quick_check`. The Node permission model does not guard `node:sqlite` file access.

Reason: this follows the SQLite security page, which treats untrusted SQL and untrusted files as separate risks.

### 15. Test against a real database

Use a fresh `:memory:` database per test, apply the real schema and migrations, and close it in `after`. Use a temp file only for WAL, locks or backup (an in-memory database reports journal mode `memory`, not WAL), and delete it afterward.

Reason: `node:test` runs each file in its own process by default, and an in-memory database vanishes on close, so tests stay isolated and fast.

### 16. Choose the driver on purpose

`node:sqlite` needs no install or compile step and ships with Node. Pick better-sqlite3 when you need a stable (non-RC) API; `db.transaction(fn)` (commit on return, rollback on throw, nested savepoints, immediate and deferred variants, not for async functions); a SQLite version independent of Node; or features your Node line lacks (tag store, authorizer on 22.x). Its busy timeout defaults to 5000 ms. SQLite itself fits a site with "fewer than 100K hits/day"; it is a poor fit for many machines over a network, high write concurrency or terabyte-scale data.

Reason: this compares the two drivers' own documentation and the SQLite "appropriate uses" page.

## Bad and good

```js
// BAD: input built into the SQL text, unbounded result
db.prepare(`SELECT id, name FROM item WHERE name LIKE '%${name}%' ORDER BY ${sort}`).all();
// GOOD: bound value, allow-listed sort key, escaped LIKE, bounded result
const SORT = { name: 'name', created: 'created_at' };
const col = Object.hasOwn(SORT, sort) ? SORT[sort] : 'created_at';
const like = '%' + name.replace(/[\\%_]/g, '\\$&') + '%';
db.prepare(`SELECT id, name FROM item WHERE name LIKE ? ESCAPE '\\' ORDER BY ${col} LIMIT ?`).all(like, 50);
```

```js
// BAD: defaults only, so a lock fails at once and nothing asserts the settings
const db = new DatabaseSync(file);
// GOOD (Node 22.16+)
import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync(file, { timeout: 5000 });
db.exec('PRAGMA journal_mode=WAL; PRAGMA synchronous=NORMAL; PRAGMA trusted_schema=OFF;');
if (db.prepare('PRAGMA foreign_keys').get().foreign_keys !== 1) throw new Error('foreign keys off');
```

```js
// BAD: deferred transaction with an await inside
db.exec('BEGIN');
const x = await fetchThing();
insert.run(x.id, x.name);
db.exec('COMMIT');
// GOOD
const x = await fetchThing();
db.exec('BEGIN IMMEDIATE');
try { insert.run(x.id, x.name); audit.run(x.id); db.exec('COMMIT'); }
catch (e) { if (db.isTransaction) db.exec('ROLLBACK'); throw e; }
```

## Example

**Request:** "Add a search endpoint over the items table with a sort option, and a migration that adds a priority column."

**What the skill does:**
1. It reads the versions: Node 24.x, `node:sqlite`, and the SQLite version from `select sqlite_version()`. It notes the module is a release candidate only from 24.15.0 and that `DatabaseSync` is the right name on 24 (rule 1).
2. It writes the query with a bound LIKE value, an escaped pattern, a sort key chosen from a fixed object and `LIMIT ?` (rules 2, 3, 4 and 8), and checks the plan with `EXPLAIN QUERY PLAN`.
3. It writes the migration as the next numbered step: `ALTER TABLE ... ADD COLUMN priority INTEGER NOT NULL DEFAULT 0` in one transaction that also bumps `user_version`, and adds the column to the STRICT schema file (rules 9 and 11).
4. It adds a test that opens a fresh `:memory:` database, applies the real schema, and checks that a search value of just `%` does not match every row (rule 15).
5. It reports what changed and the checks to run by hand: `PRAGMA foreign_keys` returns 1, and `sqlite_version()` is at least 3.51.3 if more than one connection writes.

## Constraints

- Plain JavaScript ES modules on Node 22.13 or newer. TypeScript projects can use the same rules.
- The rules favor the project's existing choices (a schema file, a hand-written migration runner, prepared statements, colocated tests) and say how to stay safe within them.
- If the project's own instructions conflict with a rule, follow the project and note the difference.

## Limitations

- `node:sqlite` is a release candidate (24.15+) or in active development (22.x); the API may still change. The SQLite version is whatever Node bundles, with no separate upgrade path.
- `DatabaseSync` blocks the event loop and has no built-in worker offload. WAL does not work on network filesystems, and SQLite allows one writer at a time.
- Several defaults were seen in one local run on Node 24.14.1 (foreign keys on, busy timeout 0, `trusted_schema` on, ATTACH allowed, `undefined` throws, no `db.transaction`, whole numbers bound as REAL). The latest Node page states the REAL rule; the v24 page leaves it unclear.
- Not confirmed: the Node release that renamed the classes; the first Node 22.x or 24.x release that bundles SQLite 3.51.3 or newer; the SQLite version that added `VACUUM INTO`; the first release that honors the `limits` option (listed in the Node 24 docs without a version, ignored on 24.14.1, absent from the Node 22 docs).
- better-sqlite3 behavior comes from its published documentation and was not checked against its source.
- Version numbers, dates, survey figures and download counts are as of the access date below and change.

## Sources

Accessed 2026-12-10 (boolean binding and `limits` checked 2026-12-11).

- Node.js `sqlite` docs: Node 24 https://nodejs.org/docs/latest-v24.x/api/sqlite.html , Node 22 https://nodejs.org/docs/latest-v22.x/api/sqlite.html , latest https://nodejs.org/api/sqlite.html (stability, options, defaults, methods, `backup()`, type binding).
- Node.js release schedule: https://nodejs.org/en/about/previous-releases . Node 24 docs, permission model: https://nodejs.org/docs/latest-v24.x/api/permissions.html ; test runner: https://nodejs.org/docs/latest-v24.x/api/test.html
- Express, *Performance best practices* (synchronous calls tie up the process). https://expressjs.com/en/advanced/best-practice-performance.html
- OWASP, *SQL Injection Prevention Cheat Sheet*. https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html
- SQLite documentation: https://www.sqlite.org/pragma.html , https://www.sqlite.org/lang_expr.html , https://www.sqlite.org/foreignkeys.html , https://www.sqlite.org/wal.html , https://www.sqlite.org/lang_transaction.html , https://www.sqlite.org/whentouse.html , https://www.sqlite.org/stricttables.html , https://www.sqlite.org/datatype3.html , https://www.sqlite.org/quirks.html , https://www.sqlite.org/autoinc.html , https://www.sqlite.org/eqp.html , https://www.sqlite.org/lang_altertable.html , https://www.sqlite.org/howtocorrupt.html , https://www.sqlite.org/lang_vacuum.html , https://www.sqlite.org/security.html
- npm, `better-sqlite3` 13.2.0 (Node >=22) and its API documentation. https://www.npmjs.com/package/better-sqlite3
- Adoption: `better-sqlite3` had 18,587,194 npm downloads in the week 2026-12-03 to 2026-12-09 (api.npmjs.org; `node:sqlite` is built in and has no count). Stack Overflow Developer Survey 2025: SQLite used by 37.5% of 26,083 respondents (36.9% of professional developers). 2026: SQLite used by 42.1% of respondents (5,083 people). https://survey.stackoverflow.co/2025/technology and https://survey.stackoverflow.co/2026/technology

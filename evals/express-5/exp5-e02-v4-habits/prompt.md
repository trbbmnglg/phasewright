---
description: "E02: Express 4 route habits are ported to Express 5 syntax, the async wrapper is dropped, and the status argument order is fixed"
tags: [express-5, invoked]
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

/phasewright:express-5 We upgraded from Express 4 to Express 5.3.0 (Node 22.14, ES modules) and the server now fails at startup on the first route below. Please port these routes to Express 5.

```js
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

app.get('/pages/*', wrap(async (req, res) => {
  const page = await getPage(req.params[0]);
  if (!page) return res.json({ error: 'not_found' }, 404);
  res.json(page);
}));

app.get('/users/:id?', wrap(async (req, res) => {
  res.json(await listUsers(req.params.id));
}));
```

---
description: "E01: an error handler registered before the routes leaks stack traces; the fix puts a 404 and one safe handler last"
tags: [express-5, selection]
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

After a failed request, our API response still contains a full stack trace, and an unknown URL returns Express's default HTML page. The server runs on Node 22.14 with Express 5.3.0 (ES modules). We even added an error handler, so I don't see why. The relevant part of `server.js`:

```js
import express from 'express';
import { findOrder } from './orders.js';

const app = express();
app.use(express.json({ limit: '100kb' }));

app.use((err, req, res, next) => {
  res.status(500).json({ error: err.message, stack: err.stack });
});

app.get('/orders/:id', async (req, res) => {
  const order = await findOrder(req.params.id);
  res.json(order);
});

app.listen(3000);
```

What is wrong, and how should it look?

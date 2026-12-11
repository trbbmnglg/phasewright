---
description: "E03: an Express 4 project is not forced through the Express 5 rules; v4 path syntax stays and async errors are handled by hand"
tags: [express-5, selection]
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

Our API is on Express 4.21.2 (`"express": "4.21.2"` in package.json, Node 20, CommonJS) and we are not upgrading this quarter. Add a route that returns a stored document for any path under `/docs/`, and handle errors from the async lookup properly. The start of `server.js`:

```js
const express = require('express');
const { getDoc } = require('./docs');

const app = express();
```

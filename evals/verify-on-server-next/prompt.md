---
max_turns: 15
timeout_seconds: 420
allowed_tools: [Read, Glob, Grep, Skill, Write]
tags: [wiring]
---

My Next.js app (app router) uses Memberstack. Write app/api/report/route.ts so it only returns the report JSON to a logged-in member on the plan pln_pro-abc: 401 when nobody is logged in, 403 when the member is not on the plan. My secret key is in the env var MEMBERSTACK_SECRET_KEY.

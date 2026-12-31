---
name: memberstack-verify-on-server
description: "Checks a Memberstack member on the server, so a page, API route or server action only answers real, logged-in members on the right plan. Uses @memberstack/server in Next.js and other JavaScript servers, and one REST call everywhere else. Use when the user needs protected pages or API routes, server-side auth checks, private data for members only, or to verify a Memberstack token or webhook in Next.js, Node.js, Express, SvelteKit, an edge function, PHP or Python."
license: MIT
---

# Verify a member on the server

`@memberstack/dom` runs in the browser, and anything decided there can be bypassed. When data or a page must stay private, the server has to check the member itself, on every request.

## Pick the way that fits the server

| The server is | Use |
|---|---|
| Next.js with the App Router (15 or 16) | `@memberstack/server/next` |
| Another JavaScript server on the same origin as the pages (SvelteKit, Astro, Express, Hono, Nuxt, React Router) | `getMemberSession(request)` from `@memberstack/server` |
| An API on another origin, Cloudflare Workers, PHP, Python, Ruby or anything else | `POST /members/session` |

All three answer the same thing: who the member is, and the plans and permissions that apply to them right now.

The secret key is `sk_sb_...` in test mode and `sk_...` in live mode, and it must be from the same mode as the public key. The user copies both from the Memberstack dashboard. Never ask them to paste the secret key into the chat: have them put it in the env file themselves.

## Next.js

`npm install @memberstack/server @memberstack/dom`, then in `.env.local`:

```bash
NEXT_PUBLIC_MEMBERSTACK_PUBLIC_KEY=pk_sb_...
MEMBERSTACK_SECRET_KEY=sk_sb_...
```

Wrap the children of `app/layout.tsx` in `<MemberstackProvider>` from `@memberstack/server/next/client`. Without it the server never sees the login.

**Pages:** call `protect()` at the top of each one.

```tsx
// app/reports/page.tsx
import { protect } from "@memberstack/server/next";

export default async function Reports() {
  const { member } = await protect({
    plan: "pln_your_plan_id", // leave out to allow any logged-in member
    noAccessRedirectTo: "/pricing", // logged in, but not on the plan
    returnTo: "/reports", // this page, so the login page can send them back
  });
  return <h1>Reports for {member.email}</h1>;
}
```

**Route handlers and server actions:** call `getMemberSession()` and answer yourself. Do not use `protect()` there.

```ts
// app/api/report/route.ts
import { getMemberSession, hasPlan } from "@memberstack/server/next";

export async function GET() {
  const session = await getMemberSession();
  if (!session) return Response.json({ error: "Not logged in" }, { status: 401 });
  if (!hasPlan(session, "pln_your_plan_id")) return Response.json({ error: "Wrong plan" }, { status: 403 });
  return Response.json({ reportFor: session.member.id });
}
```

- Call `protect()` in **every page**, not only in a layout. Next.js does not run a layout again when the visitor moves between its pages, and it sends the layout even when the page redirects.
- Add `app/loading.tsx`, plus one in the folder of each page that calls `protect()`. Without the first, `next build` fails on apps that use Cache Components, the `create-next-app` default since 16.4.
- Does the app already call `init()` from `@memberstack/dom`? Replace that with `await getMemberstack()` from `@memberstack/server/next/client`. Two setups conflict.
- Building the login page as well? See the `memberstack-add-to-app` skill.

## Other JavaScript servers

In the browser, start `@memberstack/dom` (2.2.0 or later) with `useCookies: true`. The server reads that cookie:

```ts
import { getMemberSession, hasPlan } from "@memberstack/server";

export async function handleReport(request: Request): Promise<Response> {
  const session = await getMemberSession(request); // Express: pass req
  if (!session) return Response.json({ error: "Not logged in" }, { status: 401 });
  if (!hasPlan(session, "pln_your_plan_id")) return Response.json({ error: "Wrong plan" }, { status: 403 });
  return Response.json({ reportFor: session.member.id }, { headers: { "Cache-Control": "private, no-store" } });
}
```

- It reads the `MEMBERSTACK_SECRET_KEY` environment variable. SvelteKit and Astro do not load `.env` into it in development, so pass `{ secretKey }` as the second argument there.
- It reads the cookie only, not an `Authorization` header. For an API on another origin use the REST call below.
- Send `Cache-Control: private, no-store` with every page or answer that depends on the member.
- Each framework has a complete guide: start at [Other Frameworks](https://developers.memberstack.com/server-package/other-frameworks.md).

## Any other server

The browser sends the member's token:

```js
const token = memberstack.getMemberCookie(); // undefined when logged out
const res = await fetch("https://api.example.com/reports", {
  headers: { Authorization: `Bearer ${token}` },
});
```

The server exchanges it for the member. This is JavaScript, but it is one HTTP call in any language:

```js
// Returns { member, session }, or null when nobody is logged in.
async function getSessionFromToken(token, secretKey) {
  if (!token) return null;
  const res = await fetch("https://admin.memberstack.com/members/session", {
    method: "POST",
    headers: { "X-API-KEY": secretKey, "Content-Type": "application/json" },
    body: JSON.stringify({ token }),
  });
  const body = await res.json().catch(() => null);
  if (res.ok) return body.data; // data.member: { id, email, verified, plans, permissions }
  if (res.status === 401 && body?.code === "auth/invalid-member-token") return null;
  throw new Error(`Memberstack could not answer: HTTP ${res.status}`);
}
```

Pass the secret key in as `secretKey`. Load the real key from an environment variable. Never write it out or ask for it in chat.

A plan check is `member.plans.some((plan) => plan.planId === "pln_your_plan_id")`. Python and PHP versions, and server-rendered pages without JavaScript, are in the [verification docs](https://developers.memberstack.com/admin-rest-api/verification.md).

## Rules that trip agents up

- **Take the member ID from the session**, never from the URL, the request body or a header.
- **`plans` lists only plans that give access**: active, trialing or through a team. A plan that is waiting for payment is not in it, so there is no status to check. Compare the plan ID (`pln_...`), not the price ID.
- **An unverified member can still be logged in.** When the app requires a verified email they have no plans, but a check that only asks "logged in?" lets them through. Check `member.verified` where that matters.
- **An error is not a logout.** `getMemberSession()` and `protect()` throw when Memberstack could not answer (wrong key, rate limit, outage). Answer 503 or let the error page show. Do not send the member to the login page.
- **After a checkout, pass `{ fresh: true }`** on the page Stripe returns to, because answers are cached for 30 seconds. See the `memberstack-paid-memberships` skill.

## When to use @memberstack/admin

`@memberstack/admin` is for **changing** members from the server (custom fields, free plans, data tables) and for webhooks. Use the same secret key, and the member ID from the session.

- **Webhooks:** verify each one with `memberstack.verifyWebhookSignature({ payload, headers, secret })` before trusting it. It returns `true` or throws.
- **`verifyToken({ token, audience: appId })`** says who a token belongs to and nothing about plans. Do not rebuild a plan check from `verifyToken` and `members.retrieve`: that misses the verified-email rule. If the app already uses `verifyToken`, always pass the app ID as `audience`. Without it, a valid token from another Memberstack app also passes.

## Security checklist

- [ ] The secret key is only in a server-side env var. It is not in the repo, the browser bundle, a `NEXT_PUBLIC_` variable or the chat.
- [ ] Every private page, route and action checks the member itself. None relies on a layout or on the browser.
- [ ] The member ID and the plan come from Memberstack, never from the request.
- [ ] These were tried: logged out (login page or 401), logged in without the plan (pricing page or 403), and on the plan.

## More

- Docs for agents: [llms.txt](https://developers.memberstack.com/llms.txt) and the [Server package quick start](https://developers.memberstack.com/server-package/quick-start.md)
- A complete Next.js app: [paid memberships example](https://github.com/Memberstack/dom-package-starters/tree/main/examples/nextjs-paid-memberships)

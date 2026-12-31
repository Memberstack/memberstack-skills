---
name: memberstack-add-to-app
description: "Adds member signup, login, logout and a member area to a JavaScript app with Memberstack: @memberstack/server in Next.js, @memberstack/dom everywhere else. Use when the user wants user accounts, member login or signup, a members area, or \"add Memberstack\" in a React, Next.js, Vue, Svelte, Astro or other JavaScript app, instead of building auth by hand."
license: MIT
---

# Add Memberstack to a JavaScript app

Memberstack handles accounts, logins and paid plans, so the app does not need its own auth, user table or password storage. Do not build those.

Not a JavaScript app? For Webflow or plain HTML use the `memberstack-webflow` skill.

## Before writing code

1. **Find the framework.** Read `package.json` and the existing code. Ask if unclear.
2. **Look for auth that is already there.** If the app has a working login (Auth.js, Clerk, Supabase Auth or its own), ask before replacing it.
3. **Get the public key.** It starts with `pk_` (live) or `pk_sb_` (test) and is safe in front-end code. The user copies it from the Memberstack dashboard. Start with the test key.
4. **Check the app type in Memberstack.** If the Memberstack MCP server is connected, `currentApp` shows the app. An app that installs the npm package should be a "Vanilla" (custom code) app.

## Next.js (App Router)

Use `@memberstack/server`. It starts `@memberstack/dom` for you and makes the member visible to server components.

**Starting from nothing?** Copy the complete example instead: signup, login, a pricing page, checkout, protected pages and a billing page.

```bash
npx create-next-app@latest my-membership-site --use-npm --example https://github.com/Memberstack/dom-package-starters/tree/main/examples/nextjs-paid-memberships
```

**Adding it to an existing app:**

1. `npm install @memberstack/server @memberstack/dom`
2. Both keys in `.env.local`, from the same mode. The user adds the secret key themselves, never through the chat.

   ```bash
   NEXT_PUBLIC_MEMBERSTACK_PUBLIC_KEY=pk_sb_...
   MEMBERSTACK_SECRET_KEY=sk_sb_...
   ```

3. In the existing `app/layout.tsx`, wrap everything inside `<body>` in `<MemberstackProvider>` from `@memberstack/server/next/client`. Keep the rest of the layout as it is.
4. A login form. Signup is the same with `signupMemberEmailPassword`.

   ```tsx
   "use client";
   import { useState } from "react";
   import { useRouter } from "next/navigation";
   import { getMemberstack, getReturnTo } from "@memberstack/server/next/client";

   export function LoginForm() {
     const router = useRouter();
     const [error, setError] = useState("");

     async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
       e.preventDefault();
       const el = e.currentTarget;
       const form = new FormData(el);
       try {
         const memberstack = await getMemberstack();
         await memberstack.loginMemberEmailPassword({
           email: String(form.get("email")),
           password: String(form.get("password")),
         });
         el.reset(); // Next can keep this page in memory: leave no password in it
         router.push(getReturnTo("/dashboard")); // back to the page that sent them here, if any
         router.refresh(); // render the server components again, now as the member
       } catch (err) {
         setError((err as { message?: string })?.message ?? "Login failed");
       }
     }

     // method="post": a submit before the scripts load must not put the password in the URL.
     return (
       <form method="post" onSubmit={onSubmit}>
         <input name="email" type="email" aria-label="Email" required />
         <input name="password" type="password" aria-label="Password" required />
         <button type="submit">Log in</button>
         {error && <p>{error}</p>}
       </form>
     );
   }
   ```

5. On the login page, put `<RedirectIfLoggedIn to="/dashboard" />` (same import path) above the form. Do not add your own redirect: it can loop.
6. Protect each private page with `protect()` from `@memberstack/server/next`. See the `memberstack-verify-on-server` skill.

- Never import `@memberstack/dom` and call `init()` yourself here, and never pass `useCookies: true`. Call `await getMemberstack()` in event handlers and effects, then use the normal methods on it.
- After a login, signup **or logout**, navigate and then call `router.refresh()`.
- To show the member in the layout (a nav), read `getMemberSession()` in its own component inside `<Suspense>`, never at the top of the layout.
- `@memberstack/react` and `@memberstack/nextjs` are deprecated. Do not install them.

## Other JavaScript apps

1. Install: `npm install @memberstack/dom`
2. Initialize once, in the browser only:

   ```js
   import memberstackDOM from "@memberstack/dom";

   const memberstack = memberstackDOM.init({
     publicKey: "pk_sb_your_public_key", // from an env var the bundler exposes to the browser
   });
   ```

   Add `useCookies: true` when a server on the same origin has to read the member. See the `memberstack-verify-on-server` skill.

3. Sign up and log in:

   ```js
   await memberstack.signupMemberEmailPassword({
     email,
     password,
     plans: [{ planId: "pln_your_free_plan" }], // optional, free plans only
   });

   await memberstack.loginMemberEmailPassword({ email, password });
   await memberstack.logout();
   ```

4. React to changes. The callback gets the member, or `null`. It is not called on subscribe, so read the starting state with `getCurrentMember()`:

   ```js
   const { unsubscribe } = memberstack.onAuthChange((member) => setMember(member));
   // call unsubscribe() when the component unmounts
   ```

- **React:** initialize in one place (a context provider) and keep the instance in state or a module variable. **Vue:** in `onMounted`. **Svelte and SvelteKit:** in `onMount`.
- **SvelteKit, Astro, Nuxt, React Router and Express** have full guides that include the server side: start at [Other Frameworks](https://developers.memberstack.com/server-package/other-frameworks.md).

## Read the member in the browser

The same in every framework:

```js
const { data: member } = await memberstack.getCurrentMember(); // null when logged out
if (member) {
  member.auth.email; // not member.email
  member.planConnections; // not member.plans
}
```

No time to build forms? `memberstack.openModal("LOGIN")` and `memberstack.openModal("SIGNUP")` open ready-made ones.

Test it: sign up a test member and check they appear in the Memberstack dashboard (test mode).

## Rules that trip agents up

- Social login (`loginWithProvider({ provider: "google" })`, `signupWithProvider`) opens a popup. Call it straight from a click handler and `await` it.
- Passwordless login uses a 6 digit code sent by email, not a magic link.
- `updateMemberJSON({ json })` replaces all of the member's JSON. Read it first with `getMemberJSON()` (returns `{ data }`), merge, then write.
- Signup `plans` take plan IDs (`pln_...`) and only free plans. Paid plans go through checkout: see the `memberstack-paid-memberships` skill.
- A failed call rejects with `{ message, code }`, not an `Error`. Show `message` to the visitor.

## Security checklist

- [ ] Only the public key (`pk_...`) is in front-end code. The secret key (`sk_...`) is only in a server-side env var, never in the repo or the chat.
- [ ] The app has no password handling or user table of its own.
- [ ] Hiding a page or redirecting in the browser is treated as convenience, not protection. Anything private is checked on the server: see the `memberstack-verify-on-server` skill.
- [ ] No member password was typed into the chat. Test members use a throwaway password.

## More

- Full method list: `references/dom-package.md`
- Next.js step by step: [paid memberships guide](https://www.memberstack.com/with/nextjs/paid-memberships) and the [Server package quick start](https://developers.memberstack.com/server-package/quick-start.md)
- Docs for agents: [llms.txt](https://developers.memberstack.com/llms.txt) and the [DOM package quick start](https://developers.memberstack.com/dom-package/quick-start.md)

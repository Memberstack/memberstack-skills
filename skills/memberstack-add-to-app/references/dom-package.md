# Memberstack DOM Package Reference

Frontend JavaScript SDK for Memberstack. Use in browser environments.

## Table of Contents
- [Installation](#installation)
- [Initialization](#initialization)
- [Member Management](#member-management)
- [Authentication](#authentication)
- [Modals](#modals)
- [Billing & Checkout](#billing--checkout)
- [Plans](#plans)
- [Member JSON](#member-json)
- [Events](#events)
- [Private content and files](#private-content-and-files)
- [App Data](#app-data)
- [Error Handling](#error-handling)
- [Common Patterns](#common-patterns)

---

## Installation

```bash
npm install @memberstack/dom
# or
yarn add @memberstack/dom
```

**Webflow**: Use the global variable `window.$memberstackDom` (automatically available).

**Next.js (App Router)**: use `await getMemberstack()` from `@memberstack/server/next/client` instead of `init()`. Every method below works the same on it. See `SKILL.md`.

---

## Initialization

```js
import memberstackDOM from "@memberstack/dom";
const memberstack = memberstackDOM.init({
  publicKey: "pk_..."
});
```

On Webflow:

```js
const memberstack = window.$memberstackDom;
```

---

## Member Management

### getCurrentMember()
Get the logged-in member's data.

```js
const { data: member } = await memberstack.getCurrentMember();

if (member) {
  console.log(member.id);           // mem_xxx
  console.log(member.auth.email);   // user@example.com
  console.log(member.customFields); // { name: "John", ... }
  console.log(member.metaData);     // { ... }
} else {
  // Not logged in
}
```

### updateMember()
Update custom fields (not auth).

```js
await memberstack.updateMember({
  customFields: {
    name: "John",
    city: "NYC"
  }
});
```

### updateMemberAuth()
Update email or password.

```js
// Change email
await memberstack.updateMemberAuth({
  email: "newemail@example.com"
});

// Change password
await memberstack.updateMemberAuth({
  oldPassword: "current_password",
  newPassword: "new_password"
});
```

### setPassword()
Set password for members without one (e.g., social auth only).

```js
await memberstack.setPassword({
  password: "new_password"
});
```

### sendMemberVerificationEmail()
Resend email verification.

```js
await memberstack.sendMemberVerificationEmail();
```

---

## Authentication

### Email/Password Signup
Creates member with free plans only.

```js
await memberstack.signupMemberEmailPassword({
  email: "user@example.com",
  password: "password123",
  plans: [{ planId: "pln_free_xxx" }]
});
```

### Email/Password Login

```js
await memberstack.loginMemberEmailPassword({
  email: "user@example.com",
  password: "password123"
});
```

### Passwordless (6 digit code)
Two-step process. Memberstack emails the member a 6 digit code, and your form sends it back. There is no magic link.

```js
// Step 1: Email the code
await memberstack.sendMemberSignupPasswordlessEmail({
  email: "user@example.com"
});

// Step 2: Finish with the code the member typed in
await memberstack.signupMemberPasswordless({
  email: "user@example.com",
  passwordlessToken: "123456",
  plans: [{ planId: "pln_xxx" }]
});
```

For login:
```js
await memberstack.sendMemberLoginPasswordlessEmail({ email });
await memberstack.loginMemberPasswordless({ email, passwordlessToken });
```

### Social Auth Providers
Supported: `google`, `facebook`, `microsoft`, `github`, `linkedin`, `spotify`, `dribbble`

```js
// Signup with provider
await memberstack.signupWithProvider({
  provider: "google",
  plans: [{ planId: "pln_xxx" }]
});

// Login with provider
await memberstack.loginWithProvider({
  provider: "google"
});

// Connect provider to existing account
await memberstack.connectProvider({
  provider: "google"
});

// Disconnect provider
await memberstack.disconnectProvider({
  provider: "google"
});
```

### Logout

```js
await memberstack.logout();
```

---

## Modals

Pre-built UI modals for auth flows.

### openModal()

| Modal | Purpose |
|-------|---------|
| `LOGIN` | Sign in |
| `SIGNUP` | Create account |
| `PROFILE` | Update account |
| `FORGOT_PASSWORD` | Request reset |
| `RESET_PASSWORD` | Set new password |

```js
// Basic usage
memberstack.openModal("LOGIN");

// With options (signup with free plans)
memberstack.openModal("SIGNUP", {
  signup: { plans: ["pln_free_xxx"] }
});

// Handle the result
const result = await memberstack.openModal("LOGIN");
if (result.type !== "CLOSED") {
  memberstack.hideModal(); // logged in: the modal stays open until you close it
}
```

### hideModal()
A modal stays open after a successful login or signup. Call this to close it. When the visitor closes it themselves (the X, a click outside, or Escape), `openModal()` resolves to `{ type: "CLOSED" }`: do not treat that as a login.

```js
memberstack.hideModal();
```

---

## Billing & Checkout

### purchasePlansWithCheckout()
Initiate Stripe checkout.

```js
// Basic - redirects to Stripe
await memberstack.purchasePlansWithCheckout({
  priceId: "prc_xxx"
});

// With options
await memberstack.purchasePlansWithCheckout({
  priceId: "prc_xxx",
  successUrl: "https://example.com/success",
  cancelUrl: "https://example.com/cancel",
  autoRedirect: false  // Returns URL instead of redirecting
});

// If autoRedirect: false
const result = await memberstack.purchasePlansWithCheckout({
  priceId: "prc_xxx",
  autoRedirect: false
});
console.log(result.data.url); // Send the member here
```

### launchStripeCustomerPortal()
Open Stripe billing portal for subscription management.

```js
await memberstack.launchStripeCustomerPortal();

// With specific prices to show
await memberstack.launchStripeCustomerPortal({
  priceIds: ["prc_xxx", "prc_yyy"]
});
```

---

## Plans

### addPlan()
Add a free plan to current member.

```js
await memberstack.addPlan({
  planId: "pln_xxx"
});
```

### removePlan()
Remove a free plan from current member.

```js
await memberstack.removePlan({
  planId: "pln_xxx"
});
```

### getPlans()
Get all available plans.

```js
const { data: plans } = await memberstack.getPlans();
```

### getPlan()
Get a specific plan.

```js
const { data: plan } = await memberstack.getPlan({
  planId: "pln_xxx"
});
```

---

## Member JSON

Store complex nested data (up to 1MB per member).

### getMemberJSON()

Returns `{ data }`, where `data` is the stored object, or `null` if nothing is stored yet. In TypeScript its type is a plain `object`, so say what you stored: `data as { theme?: string } | null`.

```js
const { data: json } = await memberstack.getMemberJSON(); // { theme: "dark" } or null
```

### updateMemberJSON()
Always fetch first to preserve existing data.

```js
const { data } = await memberstack.getMemberJSON();

// What you send replaces everything that was stored, so start from what is there.
await memberstack.updateMemberJSON({
  json: { ...data, theme: "dark" },
});
```

---

## Events

### onAuthChange()
Subscribe to authentication state changes. The callback receives the member, or `null` when logged out. It is not called when you subscribe, so read the starting state with `getCurrentMember()`.

```js
const { unsubscribe } = memberstack.onAuthChange((member) => {
  if (member) {
    console.log("Logged in:", member.id);
  } else {
    console.log("Logged out");
  }
});

// Stop listening (always do this when a component unmounts)
unsubscribe();
```

---

## Private content and files

### getSecureContent()
Get content that is stored in Memberstack (Gated Content in the dashboard). Memberstack checks the member's access before it answers, so this is real protection. It rejects when the member is logged out or has no access.

```js
// HTML
const { data: lesson } = await memberstack.getSecureContent({ contentId: "premium-lesson" });
const box = document.getElementById("lesson");
if (box) box.innerHTML = lesson.content;

// A file: a download link that works for 5 minutes. Ask for it when the member clicks.
const { data: file } = await memberstack.getSecureContent({ contentId: "course-guide", download: true });
if (file.type === "FILE") window.location.assign(file.content);
```

---

## App Data

### getApp()
Get app configuration.

```js
const { data: app } = await memberstack.getApp();
```

---

## Error Handling

All async methods return promises. A failed call rejects with `{ message, code }`, not an `Error`. `getErrorMessage()` reads the message from either.

```js
import { getErrorMessage } from "@memberstack/dom";

try {
  await memberstack.loginMemberEmailPassword({
    email: "user@example.com",
    password: "wrong_password"
  });
} catch (error) {
  console.error("Login failed:", getErrorMessage(error));
}
```

---

## Common Patterns

### Check if logged in

```js
const { data: member } = await memberstack.getCurrentMember();
if (member) {
  // Show member content
} else {
  // Show login prompt
}
```

### Protect a page

Redirecting in the browser keeps logged-out visitors away from a page, but it is not security: the page's code and data were already sent to the browser.

```js
const { data: member } = await memberstack.getCurrentMember();
if (!member) {
  window.location.href = "/login";
}
```

For data that must stay private, check the member on your server before sending it. In Next.js that is `protect()` or `getMemberSession()` from `@memberstack/server/next`. The `memberstack-verify-on-server` skill covers it, and every other kind of server.

### Get member's plans

```js
const { data: member } = await memberstack.getCurrentMember();
const plans = member?.planConnections || [];
// A trialing member has access too.
const activePlans = plans.filter((p) => ["ACTIVE", "TRIALING"].includes(p.status));
```

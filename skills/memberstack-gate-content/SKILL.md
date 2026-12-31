---
name: memberstack-gate-content
description: "Gates pages and content with Memberstack so only logged-in members, or members on a given plan, can see them. Use when the user wants gated content, members-only pages, a member area, premium content, protected routes or content locked behind a plan."
license: MIT
---

# Gate content by membership or plan

There are four ways. Pick by how private the content is.

| Way | What it does | Private? |
|---|---|---|
| Show or hide in the browser | Hides elements or redirects logged-out visitors | No. For navigation, upsells, convenience |
| Gated content rules in Memberstack | Redirects visitors without the plan away from listed URLs | No. For pages on Webflow and script-tag sites |
| Hosted content in Memberstack | Memberstack keeps the text, link or file and only gives it to members with access | Yes, with no server of your own |
| Check on your server | The server refuses to send the content | Yes. For apps with a server |

**The first two do not protect data.** The page's code and content still reach the browser. If someone must not be able to read it, use one of the other two.

## Show or hide in the browser

JavaScript apps (`@memberstack/dom`):

```js
const { data: member } = await memberstack.getCurrentMember();

if (!member) {
  window.location.href = "/login"; // logged out
}

// Access follows the plan: check the plan ID, not the price ID. Trialing counts.
const hasPlan = member?.planConnections?.some(
  (conn) => conn.planId === "pln_your_plan" && ["ACTIVE", "TRIALING"].includes(conn.status)
);
```

Webflow and plain HTML: `data-ms-content="members"` shows an element to logged-in members only, and `data-ms-content="your-content-id"` to members with access to that Gated Content group. The value is the group's key, never a plan ID, and a key that matches no group hides nothing. See the `memberstack-webflow` skill.

## Gated content rules in Memberstack

For sites that load the Memberstack script (Webflow, plain HTML), Memberstack can redirect visitors without access away from whole URLs. With the Memberstack MCP server connected (see the `memberstack` skill):

1. `getPlans` to find the plan IDs.
2. `createRestrictedUrlGroup` with a `name`, a `redirect` (for example `/upgrade`), the `planIds`, `urls` such as `{ url: "members", filter: "STARTS" }`, `allowAllMembers: false` and `customContent: []`. All six are required.
3. `getContentGroups` to check.

- A URL is a page path only: `members/secret`. No domain, no `https://`, no `*`. A value with any of those never matches and the page stays public.
- `STARTS` matches every path that begins with the text. `EQUALS` matches one exact path.
- These rules are shared by test and live mode, so they apply to the real site at once.
- `allowAllMembers: true` opens the group to every logged-in member and unlinks all of its plans. Setting it back to `false` does not link them again. Never turn it on to fix one member's access.

Apps that use the npm package (React, Next.js and so on) do their own routing, so gate with the browser check above plus the server check below.

## Hosted content in Memberstack

For a file, a link or a block of HTML that must stay private on a site without a server (Webflow, plain HTML, a static app). The content is stored in Memberstack instead of the page, and Memberstack checks the member before handing it over.

1. The user adds the content to a Gated Content group in the Memberstack dashboard: files under Gated Content > Files, HTML and links as Hosted Content. Each item has a content ID. For HTML and links, the MCP server's `createCustomContent` does the same.
2. Put the content ID on the page.

Webflow and plain HTML:

```html
<div data-ms-secure-html="premium-lesson"></div>
<a data-ms-secure-link="private-video">Watch the video</a>
<a data-ms-secure-file="course-guide">Download the guide</a>
```

JavaScript apps:

```js
async function downloadGuide() {
  try {
    const { data } = await memberstack.getSecureContent({ contentId: "course-guide", download: true });
    if (data.type === "FILE") window.location.assign(data.content);
  } catch {
    // Not logged in, no access, or no content with that ID.
  }
}
```

- A file link works for 5 minutes. Ask for it when the member clicks, not when the page loads.
- Do not also put the content in the page itself. Only what is stored in Memberstack is protected.

## Check on your server

In Next.js, `protect()` from `@memberstack/server/next` at the top of the page:

```tsx
import { protect } from "@memberstack/server/next";

export default async function Premium() {
  await protect({ plan: "pln_your_plan", noAccessRedirectTo: "/pricing", returnTo: "/premium" });
  return <article>Only members on the plan are sent this.</article>;
}
```

Call it in every page of a gated section, not only in the section's layout. The setup, API routes and every other kind of server are in the `memberstack-verify-on-server` skill.

## Security checklist

- [ ] Nothing private relies on hiding in the browser alone.
- [ ] Private data comes from hosted content, or from a server that checks the member before it answers.
- [ ] Plan checks use the plan ID (`pln_...`). Browser checks accept both `ACTIVE` and `TRIALING`.
- [ ] Gated URLs have no domain and no `*`, and one was tested while logged out.

## More

- Docs for agents: [llms.txt](https://developers.memberstack.com/llms.txt)

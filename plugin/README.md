# Memberstack

Add logins, paid plans and members-only content to a website, and manage your Memberstack app, by asking your coding agent.

Memberstack makes this plugin. You need a Memberstack account to use it.

## What you get

- **The Memberstack MCP server.** Your agent can work with your Memberstack apps: members, plans, prices, gated content, data tables, teams and custom fields.
- **Six skills.** Your agent loads the one that matches what you ask for.

| Skill | Use it to |
|---|---|
| `memberstack` | Manage your app: members, plans, prices, gated content, data tables |
| `memberstack-add-to-app` | Add signup, login and a member area to a React, Next.js, Vue or Svelte app |
| `memberstack-paid-memberships` | Charge for access: plans, prices, Stripe checkout, the billing portal |
| `memberstack-gate-content` | Lock pages, content or files to members or to a plan |
| `memberstack-verify-on-server` | Check a member on the server, so private data stays private |
| `memberstack-webflow` | Do all of this on Webflow or plain HTML |

## Things to ask for

- "Add paid memberships to my Next.js app with Memberstack"
- "Create a Pro plan with monthly and yearly prices"
- "Gate everything under /members for paying members"
- "Show me the Webflow attributes for a signup form"
- "Why did this member not get their verification email?"

## Install

In Claude Code:

```bash
/plugin install memberstack --marketplace Memberstack/memberstack-skills
```

For Codex, Cursor and other agents, see the [install steps on GitHub](https://github.com/Memberstack/memberstack-skills#install).

## Signing in

Your agent opens a browser page where you sign in to Memberstack. There is no API key to paste. The agent can then read and change every app your account can open, so connect only from a machine you trust.

## What it connects to

- The plugin connects to one server, `https://mcp.memberstack.com/mcp`, which Memberstack runs. What the agent looks up or changes in your app goes through it.
- The plugin has no scripts or hooks, so nothing runs on its own when you install it.
- The skills are instructions. When you ask for a feature, your agent may follow them to install Memberstack's packages from npm, start from Memberstack's example app on GitHub, or write code that calls Memberstack from your site.

## Safety

- Deleting or removing anything asks you first. So do a few risky changes, such as giving a real member a plan.
- Test mode only covers members, teams and data table records. Plans, prices and gated content always change your live setup.
- It sets up plans and prices, but it never charges a card. Your members pay through Stripe checkout on your own site.

## Help

- [Setup guide](https://developers.memberstack.com/mcp-server)
- [Developer docs](https://developers.memberstack.com)
- [Help center](https://docs.memberstack.com)
- [Privacy policy](https://www.memberstack.com/legal/privacy-policy)

MIT license.

# Memberstack plugin for coding agents

One install gives your coding agent two things:

- **The Memberstack MCP server**, so the agent can manage your Memberstack app: members, plans, prices, gated content, data tables, teams and custom fields.
- **The Memberstack skills**, so the agent knows how to add logins, paid plans and gated content to your site, and how to use the server safely.

It works with Claude Code, Codex and Cursor. Other agents can install the skills on their own.

## Install

### Claude Code

Add the marketplace, then install the plugin from it:

```bash
claude plugin marketplace add Memberstack/memberstack-skills
```

```bash
claude plugin install memberstack@memberstack-skills
```

Then start Claude Code, run `/mcp`, pick the Memberstack server and sign in with your Memberstack account.

These two commands work on Claude Code 2.1.76 or later, and running them again is harmless. On Claude Code 2.1.292 or later you can also do it in one step: `claude plugin install memberstack --marketplace Memberstack/memberstack-skills`.

### Codex

```bash
codex plugin marketplace add Memberstack/memberstack-skills
```

```bash
codex plugin add memberstack@memberstack
```

Then sign in:

```bash
codex mcp login memberstack
```

### Cursor

Add the server to `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "memberstack": {
      "url": "https://mcp.memberstack.com/mcp"
    }
  }
}
```

Sign in when Cursor asks. Then add the skills:

```bash
npx skills add Memberstack/memberstack-skills -a cursor
```

### Any other agent (skills only)

```bash
npx skills add Memberstack/memberstack-skills
```

This installs the skills without the MCP server. Add the server by hand with the URL `https://mcp.memberstack.com/mcp` (streamable HTTP). Your agent's docs say where.

In Claude Code, for example, run this in your project folder (or add `--scope user` to use it in all projects), then type `/mcp` to sign in:

```bash
claude mcp add --transport http memberstack https://mcp.memberstack.com/mcp
```

## Signing in

The server uses your Memberstack login (OAuth) in the browser. There is no API key to paste. The agent can then read and change every app your account can open, so connect only from a machine you trust.

## Upgrading from the old version

Earlier versions of this README had you add the server by hand with `npx mcp-remote`. If you did that:

1. Remove the old server, or you will see every tool twice:

   ```bash
   claude mcp remove memberstack
   ```

2. Update the marketplace, then install the plugin under its new name. It was renamed from `memberstack-skills` to `memberstack`:

   ```bash
   claude plugin marketplace update memberstack-skills
   ```

   ```bash
   claude plugin install memberstack@memberstack-skills
   ```

   The old `memberstack-skills` plugin entry is replaced. You do not need to uninstall it.

To get future updates without doing anything, turn on auto-update: `/plugin`, then Marketplaces, then `memberstack-skills`, then Enable auto-update.

## What is in it

Six skills. Your agent loads the one that matches what you ask for.

| Skill | Use it to |
|---|---|
| `memberstack` | Manage your app through the MCP server: members, plans, prices, gated content, data tables |
| `memberstack-add-to-app` | Add signup, login and a member area to a React, Next.js, Vue or Svelte app |
| `memberstack-paid-memberships` | Charge for access: plans, prices, Stripe checkout, the billing portal |
| `memberstack-gate-content` | Lock pages, content or files to members or to a plan |
| `memberstack-verify-on-server` | Check a member on the server, in a page or an API route, so private data stays private |
| `memberstack-webflow` | Do all of this on Webflow or plain HTML with `data-ms-*` attributes |

Each skill ends with a short security checklist. The full list of MCP tools is in [plugin/skills/memberstack/references/tools.md](plugin/skills/memberstack/references/tools.md). It is generated from the server, so it is always the real list.

## Things to ask for

- "Add paid memberships to my Next.js app with Memberstack"
- "Create a Pro plan with monthly and yearly prices"
- "Gate everything under /members for paying members"
- "Add a login and signup form to my React app"
- "Show me the Webflow attributes for a signup form"
- "Why did this member not get their verification email?"

## Safety

- Deleting or removing anything asks you first. So do a few risky changes, such as giving a real member a plan.
- Test mode only covers members, teams and data table records. Plans, prices and gated content always change your live setup.

## Troubleshooting

**The agent has no Memberstack tools.** The server is not connected or you are not signed in. In Claude Code run `/mcp` and check `memberstack`.

**Sign-in fails or you want to sign out.** In Claude Code run `/mcp`, pick `memberstack`, and clear the sign-in. Then sign in again.

**The skill does not load.** Check the plugin is installed:

```bash
claude plugin list
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT. See [LICENSE](LICENSE).

## Links

- [MCP server docs](https://developers.memberstack.com/mcp-server)
- [Developer docs](https://developers.memberstack.com)
- [Help center](https://docs.memberstack.com)

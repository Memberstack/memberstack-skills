# Contributing

Thanks for helping keep the Memberstack plugin accurate.

## The one rule

**The skill must match the server.** An agent that is told to call a tool that does not exist stops trusting the rest. So:

- Tool names are listed in one file only: `plugin/skills/memberstack/references/tools.md`. It is generated. Do not edit it by hand.
- A change to the server's tools ships with the matching change here.

## Layout

```
plugin/                What people install. Nothing else ships.
├── .claude-plugin/    Claude Code plugin file and icon
├── .codex-plugin/     Codex plugin file
├── .mcp.json          The MCP server, for Claude Code and Codex
├── mcp.json, plugin.json
│                      The same, in the Agent Plugins format
├── README.md          The description people see in Claude's plugin directory
└── skills/
    ├── memberstack/                    Manage the app through the MCP server
    │   ├── SKILL.md
    │   └── references/
    │       ├── tools.md                Every MCP tool (generated)
    │       └── workflows.md            Step-by-step MCP jobs
    ├── memberstack-add-to-app/         Signup and login in a JavaScript app
    │   ├── SKILL.md
    │   └── references/dom-package.md   The @memberstack/dom methods
    ├── memberstack-paid-memberships/   Plans, prices, checkout
    ├── memberstack-gate-content/       Members-only and plan-only content
    ├── memberstack-verify-on-server/   Server-side checks with @memberstack/server or REST
    └── memberstack-webflow/            data-ms-* attributes
        ├── SKILL.md
        └── references/webflow-attributes.md
.claude-plugin/        Claude Code marketplace file. Points at plugin/
.agents/plugins/       Codex marketplace file. Points at plugin/
.cursor-plugin/        Cursor plugin file. Points at plugin/
server.json            The listing for the official MCP Registry
scripts/sync-tools.mjs Rebuilds and checks the tool list
scripts/check-examples.mjs
                       Compiles the code examples against the published packages
evals/                 Build tasks that measure the skills (claude plugin eval)
```

Keep scripts, tests and other tooling out of `plugin/`. Claude's plugin directory refuses a plugin folder with a script in it.

## Before you open a pull request

1. Rebuild the tool list from the live server (needs Node 18 or later, no sign-in):

   ```bash
   node scripts/sync-tools.mjs
   ```

   If the server has a tool the script does not know, it stops and tells you. Add the tool to a group in `GROUPS` at the top of the script, and check whether `SKILL.md` or `workflows.md` should mention it.

2. Run the check. CI runs the same one:

   ```bash
   node scripts/sync-tools.mjs --check
   ```

3. Compile the code examples. This installs the latest published Memberstack packages into `.examples/` (git-ignored). CI runs it too, and it fails when an example uses a method or a field that does not exist:

   ```bash
   node scripts/check-examples.mjs
   ```

   A `js` block is a fragment: `memberstack` already exists in it. A `ts` or `tsx` block is a complete file with its own imports.

4. Validate the plugin files:

   ```bash
   claude plugin validate plugin
   ```

   A warning about a missing `version` is expected. Without one, installs follow the latest commit.

5. Try it. Install from your clone and ask the agent to do the thing you changed:

   ```bash
   claude plugin install memberstack --marketplace .
   ```

## Measure a skill change

`evals/` holds build tasks that run with the plugin and without it, so a change to a skill is measured, not guessed. See [evals/README.md](evals/README.md). Run the suite before and after a change to a `SKILL.md` and compare the scores. It uses your own Claude Code login and costs a few dollars a run, so it is not part of CI.

## Writing rules

- Name tools plainly, in backticks: `getMembers`. Never with an `mcp__` prefix, because the prefix differs between agents.
- Check every claim against the server's own tool description or the [developer docs](https://developers.memberstack.com/llms.txt). Do not write arguments from memory.
- Never show a member's password or a secret key in an example.
- Keep it short. Link to the docs instead of copying them. Each `SKILL.md` stays under 500 lines.
- One skill per job a developer asks for. The description says when to use it, in the words a user would type ("paid memberships", "gated content", "member area").
- A skill is installed on its own by some agents, so it must not link to a file in another skill. Name the other skill instead.
- Every skill ends with a security checklist.
- The plugin name `memberstack` is permanent. Do not rename it.

## Reporting a problem

Open an issue with what you asked the agent, what it did, and which agent and version you use.

# Contributing

Additions and corrections are welcome as pull requests or issues. People use this list to pick a server for an app they already work in, so the rules are about whether each line is true.

## What can be listed

- An MCP server, add-on, plugin, bridge or CLI that lets an AI agent drive a real application: a design tool, 3D suite, game engine, Minecraft or another voxel world, DAW, video editor, CAD, GIS or EDA tool, office suite, notes app, browser or operating system.
- An app built for agents to drive, if people can download and run it. A thin wrapper around a hosted API is not an app.

## What is not listed

- Connectors to SaaS data (Slack, Jira, GitHub, CRMs, databases), hosted generation APIs with no app behind them, agent frameworks, prompt packs and skills without a server. The wider MCP world is in [awesome-mcp-servers](https://github.com/punkpeye/awesome-mcp-servers).

## Rules for an entry

1. **Open it first.** Run it, or read the README and the code, before proposing it. Do not add something from its title or description.
2. **It must work today.** Real code, not only a README, a plan or a waiting list. Not archived. At least one commit in the last six months.
3. **One line, and it must be true today.** Say which app it drives, how (MCP server and add-on, editor plugin, file format, CLI, scripting API) and the main things an agent can do. If its README says alpha or experimental, the line says so too.
4. **Official means the app's maker.** Write `(official)` only when the company or foundation behind the app publishes the project, in its own GitHub organisation or documentation. A popular community server is still a community server.
5. **No copies.** Forks and renamed copies of a listed project are not listed. Many similar repositories from one account get one line at most.
6. **Self-promotion is fine** if the entry follows the rules above. Say in the pull request that the project is yours.

## Format

```markdown
- [name](https://link) - Which app it drives, how, and what an agent can do with it, in one sentence.
- [name](https://link) (official) - The same, for a project the app's maker publishes.
```

Put the entry in the section for its app. Within a section, official entries come first, then the rest from most to least used; put yours where you think it fits and the review will adjust it. English, no emoji, no badges, no star counts. `python site/build.py --check` reports format errors and duplicate links.

## Corrections and removals

If an entry is wrong or out of date, open an issue or a pull request with a link that shows the current state. A link checker runs every week; entries whose links die, whose projects are archived, or whose line is no longer true and cannot be fixed are removed. Authors can ask for their own project to be removed at any time.

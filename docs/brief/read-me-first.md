# Read me first

This folder is everything a new Claude needs to build **Try Both**, without our chat.

## Start in five steps

1. **Use a computer.** Forge needs a terminal and your Atlassian login, so a phone or a plain chat is not enough. Use Claude Code with the new account: in the terminal, or in the **Code** tab of the Claude desktop app. It needs a paid Claude plan or an Anthropic Console account. How to install it: https://code.claude.com/docs/en/overview
2. Unzip this folder where you keep your projects.
3. Open Claude Code **inside the folder `try-both`**. It reads `CLAUDE.md` by itself.
4. Open `docs/brief/start-prompt.md`, copy everything below the line, paste it, send it.
5. Answer its four questions. It stops after every phase and shows you what it has.

**For every later session,** one line is enough:

> Read CLAUDE.md and docs/progress.md, run the tests, tell me in two sentences where we are, then go on with the next step of the build plan.

Optional, and useful: Atlassian's own helper for coding assistants. In Claude Code: `/plugin install forge-skills@claude-plugins-official`.

## What only you can do

| When | What |
|---|---|
| Today | Have an Atlassian account. Find one person with a second account to play "the next person" |
| This week | **The week by hand, with a coin** (document 08, "First, by hand"). It needs no software, and it is the cheapest way to find out whether people will follow a lot |
| Phase 0 | `forge login` in your terminal. Create a token at id.atlassian.com when it asks. Never paste it into a chat |
| Phases 2 and 3 | Try it as two people |
| Phase 5 | Switch the MCP tools on in Atlassian's administration |
| Phase 7 | One real team, the video, the entry |

## What is in here

| | |
|---|---|
| `docs/brief/start-prompt.md` | The prompt |
| `CLAUDE.md` | Rules that hold in every session |
| `docs/` | The blueprint: product, design, architecture, engine, agent, platform, build plan, tests, video, risks, sources |
| `reference/engine`, `tests`, `simulation` | The maths, finished and tested. The app copies it |
| `reference/screens` | Eight pictures, and the page behind them |
| `reference/sample` | The made-up team for the demo |
| `reference/manifest.yml`, `prompts`, `skills` | Module plan, agent, skill |

## What is known, and what is not

**Checked:** the maths against a second version, on thousands of made-up teams and on a real study. The module plan with Atlassian's validator. The plan's own tests for the core (tasks 3 to 8) against a quick trial version, including draws at the same moment and crashes. The contrast of all colours.

**Not checked:** nothing has run inside Jira. Ten platform questions are open, and phase 0 answers them first. No real team has used it. The name was checked with one web search.

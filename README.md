# Try Both

A Jira app on Atlassian Forge. A team picks one kind of work and two ways of doing it, such as "Rovo drafts, we fix it" and "We outline, Rovo fills it in". Each new piece draws its way by lot. Try Both counts the maker's time and the next person's fixing time, and gives one honest sentence: which way costs the team less, and how sure it is.

**Try it:** install from the link in `PROGRESS.md`, then follow the guide in [`docs/ENTRY.md`](docs/ENTRY.md#guide-for-judges). On a new site the whole guide takes a few minutes, and it was walked through on a clean site (`docs/VERIFIED.md`, task 23).

## What is in it

| Part | Where |
|---|---|
| The page on each Jira space (Custom UI) | `ui/`, built into `static/app` |
| The **Which way** panel on each work item (UI Kit) | `src/panel/` |
| The Rovo agent, its skill and five tools that Rovo and MCP assistants share | `manifest.yml`, `prompts/`, `skills/`, `src/entry/actions.ts` |
| The comparison engine, plain TypeScript, never changed by the app | `src/engine/`, explained in `docs/04-engine.md` |
| Rules about results, the panel and the page, with no Forge in them | `src/core/` |
| Storage and Jira behind small ports, with fakes for tests | `src/ports/`, `src/service/` |

One Forge app, Jira only, no outside servers and no outside addresses. Data stays in Forge's key-value store on the site ([privacy policy](docs/PRIVACY.md)).

## Four rules that make it fair

1. The expected time is asked before the draw.
2. A drawn piece counts for its way, whatever happens.
3. Nobody but the maker is told a piece's way until the test is over: not the page, the panel, comments, logs, Rovo or MCP.
4. Every sentence and number about a result comes from the engine.

How each rule is checked: `docs/AUDIT.md` (every function), `docs/SECURITY.md`, `test/agent/results.md` (forty questions to the agent), `docs/VERIFIED.md` (what was seen on a real site).

## Run it

| | |
|---|---|
| Unit tests | `npx vitest run` |
| Types | `npx tsc --noEmit` |
| The page without Jira | `npm run ui`, then open `/?show=running` |
| Browser checks | `npx playwright test` |
| Build the page | `npm run build:ui` |
| Deploy to development | `npm run build:ui`, then `forge deploy` |

## Documents

`docs/01` product, `02` design, `03` architecture, `04` engine, `05` agent and MCP, `06` platform notes, `07` build plan, `08` tests and impact, `09` video and entry, `10` risks and decisions. `PROGRESS.md` says where the work stands. Licences: `docs/LICENCES.md`.

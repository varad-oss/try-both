<p align="center">
  <img src="docs/images/readme/banner.png" alt="Try Both: is AI making your team faster? Count the making and the fixing, by lot, in Jira. Beside it, a sample result: 'We outline, Rovo fills it in' is probably quicker for the team, about 8 in 10 sure" width="100%">
</p>

<p align="center">
  <a href="https://tinyurl.com/2c37fj8r"><b>Install on your Jira site</b></a> &nbsp;·&nbsp;
  <a href="https://youtu.be/FFzrQsEcTJA">Watch the video</a> &nbsp;·&nbsp;
  <a href="docs/submission/entry.md#guide-for-judges">Try it in 7 minutes</a> &nbsp;·&nbsp;
  <a href="docs/design/04-engine.md">How the engine works</a> &nbsp;·&nbsp;
  <a href="docs/checks/verified.md">What we saw on real sites</a>
</p>

<p align="center">
  <a href="https://github.com/varad-oss/try-both/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/varad-oss/try-both/actions/workflows/ci.yml/badge.svg"></a>
  <img alt="Atlassian Forge" src="https://img.shields.io/badge/Atlassian%20Forge-runs%20on%20Atlassian-25476a?style=flat-square&logo=atlassian&logoColor=white">
  <img alt="Jira, Rovo and MCP" src="https://img.shields.io/badge/Jira%20%C2%B7%20Rovo%20%C2%B7%20MCP-one%20app-25476a?style=flat-square&logo=jira&logoColor=white">
  <img alt="TypeScript strict" src="https://img.shields.io/badge/TypeScript-strict-3178c6?style=flat-square&logo=typescript&logoColor=white">
  <img alt="Tests" src="https://img.shields.io/badge/tests-323%20unit%20%2B%2099%20browser-e2601c?style=flat-square">
  <img alt="No outside servers" src="https://img.shields.io/badge/outside%20servers-none-5a5f66?style=flat-square">
  <img alt="Codegeist 2026" src="https://img.shields.io/badge/Codegeist-2026-5a5f66?style=flat-square">
</p>

---

Every team is being told AI makes them faster, and almost none of them can check it. The time a shortcut saves is easy to feel. The hour the next person spends fixing its output is real too, but nobody ever connects it back to the shortcut.

**Try Both lets a team find out on its own work, inside Jira.** Pick one kind of work and two ways of doing it, such as *"Rovo drafts, we fix it"* and *"We outline, Rovo fills it in"*. Each new piece draws its way by lot. Try Both counts the maker's time **and** the next person's fixing time, and ends with one plain sentence: which way costs the team less, and how sure it is. No statistics knowledge needed, and nothing leaves Atlassian.

<p align="center">
  <img src="docs/images/entry/07-sample-day-21.png" alt="The Try Both page for a sample team at day 21: 'We outline, Rovo fills it in' is probably quicker for the team, about 8 in 10 sure. One stick per brief, solid for making and hatched for fixing" width="85%">
  <br><sub>The sample team at day 21. Its numbers are made up and the page says so; the sentence is the real engine's own.</sub>
</p>

## Watch it in under four minutes

<p align="center">
  <a href="https://youtu.be/FFzrQsEcTJA"><img src="docs/images/readme/video-thumbnail.jpg" width="640" alt="Try Both demo video: Quick to make. Slow to fix. Is AI really saving your team time?"></a>
</p>

**[Try Both demo, 3:42](https://youtu.be/FFzrQsEcTJA)**: the gap between feeling faster and being faster, one brief from forecast to fix, a sample team whose early answer turns round, the Rovo agent and MCP assistants following the lot, and why you can trust the sentence. The bars on the thumbnail are the sample team's, so they are made up.

## Why

| What | The number | Source |
|---|---|---|
| Executives who say AI makes their people faster | **89%** | [Atlassian, State of Teams 2026](https://www.atlassian.com/blog/state-of-teams-2026) |
| Executives who are sure they get a return on it | **6%** | Same survey |
| People who don't know how to measure it | **58%** | Same survey |
| Developers in a careful study: expected time saved, then actual change | expected **24% faster**, took **19% longer**, still believed **20% faster** | [METR, July 2025](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/) |
| What experts advise | draw lots, with scripts or a statistician | [O'Reilly Radar, November 2026](https://www.oreilly.com/radar/measuring-ais-impact-on-delivery-speed/) |

Drawing lots is the fair way to compare two ways of working. Until now it needed a spreadsheet and someone who knows statistics. Try Both puts it where the work already is.

## How it works for one piece

<table>
  <tr>
    <td width="33%" valign="top"><img src="docs/images/entry/03-panel-time-first.png" alt="The Which way panel asks: how long should this one take? Before the draw"></td>
    <td width="33%" valign="top"><img src="docs/images/entry/04-panel-drew.png" alt="The panel says this brief drew 'We outline, Rovo fills it in'. Only the maker sees this"></td>
    <td width="33%" valign="top"><img src="docs/images/entry/05-panel-next-person.png" alt="The next person answers: could you use it as it was, or how long did fixing take? They are not told the way"></td>
  </tr>
  <tr>
    <td><sub><b>1. The time comes first.</b> The maker says how long it should take, before they know the way.</sub></td>
    <td><sub><b>2. Then the lot.</b> Nobody can hand the easy ones to their favourite way. Only the maker sees it.</sub></td>
    <td><sub><b>3. The next person answers</b> without being told the way: usable as it was, or how long the fix took.</sub></td>
  </tr>
</table>

Every piece becomes one stick: solid for making, hatched for fixing. When enough sticks are in, the engine says which way costs the team less. It is also allowed to say "too early to say" or "too close to call", and it often should. (Pictures 1 to 3 show a sample item.)

## What it does

### Plan a test in a minute

<table>
  <tr>
    <td width="50%"><img src="docs/images/entry/01-first-visit.png" alt="A new Jira space with the Try Both tab: plan a test, or see it with a sample team"></td>
    <td width="50%"><img src="docs/images/entry/02-plan-a-test.png" alt="Planning a test: one question, one kind of work, two ways, and how many pieces"></td>
  </tr>
  <tr>
    <td><sub><b>A Try Both tab in every space.</b> Plan a test, or watch a sample team first.</sub></td>
    <td><sub><b>One question, one kind of work, two ways.</b> Before you start, it says what a test this size can find out, and what it can't.</sub></td>
  </tr>
</table>

### Watch a sample team turn round

The sample team plays two weeks in under 30 seconds. At day 9, letting Rovo draft looks quicker, and that is where most teams would stop. By day 21 the fixing time has caught up and the answer has turned round. That is the whole point of counting both.

### Assistants follow the lot too

<table>
  <tr>
    <td width="50%" valign="top"><img src="docs/images/entry/09-agent-asks-first.png" alt="Told the expected time, the Try Both agent in Rovo asks you to confirm before it draws"></td>
    <td width="50%" valign="top"><img src="docs/images/entry/10-agent-follows-the-lot.png" alt="The brief drew 'we outline', so the agent asks for your outline instead of writing the brief"></td>
  </tr>
  <tr>
    <td><sub><b>The Try Both agent in Rovo</b> asks for your expected time and confirms before it draws.</sub></td>
    <td><sub><b>It follows the lot.</b> The brief drew "we outline", so it asks for your outline first, even though it could write the whole thing.</sub></td>
  </tr>
</table>

Through **Atlassian's MCP server**, any outside AI assistant gets the same five tools as Rovo, with the same rule: nobody sees a hidden way.

| Tool | What it does |
|---|---|
| `get-way-for-item` | Tells the maker which way their piece drew, and nobody else |
| `start-item` | Takes the expected time, then draws |
| `get-result` | The engine's sentence, word for word |
| `list-what-works` | Finished tests and what they found |
| `plan-test` | Saves a draft test; a person opens it in Jira and starts it |

## Four rules that make it fair

1. **The expected time is asked before the draw.**
2. **A drawn piece counts for its way,** whatever happens.
3. **Nobody but the maker is told a piece's way until the test is over:** not the page, the panel, comments, logs, Rovo or MCP.
4. **Every sentence and number about a result comes from the engine.** None is written by hand or by an AI.

How each rule is checked: [docs/checks/audit.md](docs/checks/audit.md) (every function), [SECURITY.md](SECURITY.md), [test/agent/results.md](test/agent/results.md) (forty hard questions to the agent) and [docs/checks/verified.md](docs/checks/verified.md) (what we saw on a real site).

## How it's built

One Forge app, Jira only, with no outside servers and no outside addresses. Data stays in Forge's key-value store on the site ([privacy policy](docs/privacy.md)).

| Part | Job | Where |
|---|---|---|
| **Custom UI page** in each space | Plan tests and read results | `ui/`, built into `static/app` |
| **UI Kit panel** on each work item | The forecast, the draw, the hand-over, the next person's answer | `src/panel/` |
| **Rovo agent**, skill and actions | Start items by the same rules and follow the drawn way | `manifest.yml`, `prompts/`, `skills/` |
| **`rovo:mcp`** module | The five tools above, shared by Rovo and outside assistants | `src/entry/actions.ts` |
| **The engine** | Plain TypeScript, no Forge, no dependencies, never changed by the app | `src/engine/` |
| **Rules** about results, the panel and the page | No Forge in them, so they are easy to test | `src/core/` |
| **Storage and Jira** | Behind small ports, with fakes for tests | `src/ports/`, `src/service/` |

### The engine, in one paragraph

About 600 lines of TypeScript. It models the log of each piece's total time (making plus fixing) against the maker's own forecast, with a term for the way, a small term for the maker when more than one person makes pieces, and a separate spread for each way. It compares **average** time, not typical time, so a way that is usually quick but now and then causes a four-hour redo gets charged for the redo. It adds up the chance that one way costs less than the other and turns it into words that promise a little less than the maths: "about 3 in 4", "about 9 in 10". The lots come from a seeded generator; the analysis itself has no randomness, so the same pieces always give the same answer. Full write-up: [docs/design/04-engine.md](docs/design/04-engine.md).

## Honesty

| Claim | How we checked |
|---|---|
| "About 9 in 10 sure" means about 9 in 10 | 8,000 made-up teams of eight kinds, including rare disasters, teams learning as they go and everyone speeding up mid-test. When it said "about 9 in 10", it was right **93 times in 100** |
| It agrees with real data | On METR's 246 published tasks it gives METR's own result: AI changed the average time by **+19%** |
| Two people drawing at once can't break the lot | 3,000 rounds of 36 simultaneous draws, and 1,000 rounds with draws dying halfway, keep the lot intact. On a real site, 20 draws sent at once got 20 different places |
| A hidden way stays hidden | Every answer is built field by field, never by sending a stored record, and a guard test plays a whole test through, checking every response |
| The agent doesn't make up results | Forty hard questions; in the second run it passed every question about a hidden way |
| A stranger can use it | A brand-new account on a brand-new site followed the guide from install to a finished piece in about **7 minutes** |

**The sample team is made up, and every screen that shows it says so.** No real team has finished a test yet; that is the next step.

## Try it

1. [Install Try Both](https://tinyurl.com/2c37fj8r) on a Jira site you are admin of (about 35 seconds).
2. Open any Jira space, then the **Try Both** tab.
3. Press **See it with a sample team**, then **Play the next two weeks**.
4. Press **Try it on a work item**, and follow the **Which way** panel on the item it makes.
5. Press **Remove the sample** to clean up.

The full guide, including Rovo and MCP, is in [docs/submission/entry.md](docs/submission/entry.md#guide-for-judges).

## Run it locally

| Command | What it does |
|---|---|
| `npx vitest run` | 323 unit tests, including the engine, the race tests and the guard test |
| `npx tsc --noEmit` | Strict type check |
| `npm run ui`, then open `/?show=running` | The page without Jira, on made-up data |
| `npx playwright test` | 99 browser checks, with axe accessibility checks in light, dark, keyboard and 400% zoom |
| `npm run build:ui`, then `forge deploy` | Deploy to your own development environment |

## Project structure

```
.
├── manifest.yml        the Forge app: modules, permissions, resources
├── src/
│   ├── engine/         the comparison engine: plain TypeScript, no Forge
│   ├── core/           rules about results, the panel and the page
│   ├── service/        what each function does, behind ports
│   ├── ports/          storage and Jira, with fakes for tests
│   ├── entry/          Forge entry points: resolvers, Rovo and MCP actions
│   └── panel/          the Which way panel on each work item (UI Kit)
├── ui/                 the page in each space (Custom UI), built into static/app
├── agent/
│   ├── prompts/        the Rovo agent's instructions
│   └── skills/         the which-way skill
├── static/icons/       the app icon
├── test/               unit, race, guard, agent and browser tests
├── scripts/            the sample team's story
├── reference/          the engine as first tested, its simulations and the sample team
├── docs/
│   ├── design/         01 product to 10 risks and decisions
│   ├── checks/         what was verified on real sites, the audit, the cost
│   ├── submission/     the judges' guide and the Devpost text
│   ├── brief/          the brief the project started from
│   ├── images/         screens for the entry, the gallery and this README
│   └── progress.md     where the work stands
├── video/              the demo video's source, script and sound tools
├── .github/workflows/  CI: types, unit tests and the page build on every push
├── SECURITY.md
└── LICENSE
```

## Documents

| | |
|---|---|
| [01 Product](docs/design/01-product.md) · [02 Design](docs/design/02-design.md) · [03 Architecture](docs/design/03-architecture.md) | What it is, how it looks, how it fits together |
| [04 Engine](docs/design/04-engine.md) · [08 Tests and impact](docs/design/08-tests-and-impact.md) | The maths and how it was checked |
| [05 Agent and MCP](docs/design/05-agent-and-mcp.md) · [06 Platform notes](docs/design/06-platform-notes.md) | Rovo, MCP and what Forge really does |
| [10 Risks and decisions](docs/design/10-risks-and-decisions.md) · [Sources](docs/sources.md) · [Licences](docs/third-party-licences.md) | Why things are the way they are |
| [Security](SECURITY.md) · [Privacy](docs/privacy.md) · [Cost](docs/checks/cost.md) | A month of building used about 0.1% of Forge's free compute |

## Known limits

- **No real team has finished a test yet.** The sample is made up; the first real result is the next step.
- **People type the minutes.** The app suggests a time from the clock and warns when typed times fall short of it more often for one way, but no maths can fully undo shaded numbers.
- **Small tests can only find big differences.** The planning page says how big, before you start.
- **Rovo needs a site with Rovo.** The page, the panel and MCP work without it.

## What's next

- **Fair roll-outs:** when a team brings in a new tool, let the lot decide who starts first.
- **Larger tests that learn as they go,** giving more work to the way that's ahead.
- **A view across spaces for admins,** so what one team learns can help the next.

## Licence

All rights reserved. The code is public to be read and reviewed, not reused: see [LICENSE](LICENSE).

## AI tools used

Built with Claude Code, test first. The engine, its simulations and every number in this README were checked by running them, not by asking a model. The video's voice is a computer voice.

---

<p align="center"><sub>Built for <a href="https://codegeist2026.devpost.com/">Codegeist 2026</a>, on Atlassian Forge.</sub></p>

# Sources

Read on 19 and 20 December 2026. "Extract" means I read the passage in search results, not the whole page.

| # | Source | Used for | How read |
|---|---|---|---|
| S1 | [Atlassian, State of Teams 2026](https://www.atlassian.com/blog/state-of-teams-2026), its [report](https://atlassianblog.wpengine.com/wp-content/uploads/2026/04/the-state-of-teams-2026.pdf) and its [webinar](https://www.atlassian.com/ru/webinars/enterprise-strategy-and-planning/the-hidden-ai-tax-nobody-is-talking-about-but-everyone-feels). Asked in January and February 2026 | 85% use AI; 89% say faster; 6% sure of a return; 58% don't know how to measure it | Extract |
| S2 | [METR, July 2025](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/) and its [data](https://github.com/METR/Measuring-Early-2025-AI-on-Exp-OSS-Devs) | Expected 24% faster, took 19% longer, believed 20% faster. Developers reported their own time for each task, while recording their screens | Extract; data file read and run. The data has no licence, so do not copy it |
| S3 | [The Next Web on Workday's study](https://thenextweb.com/news/ai-saves-time-companies-waste-the-gain) of 3,200 people | Almost 40% of AI's saving lost to rework | Extract |
| S4 | [Atlassian Teamwork Lab](https://www.atlassian.com/blog/teamwork-lab) | Reviewers 22% less likely to catch flaws in AI-polished drafts | Extract |
| S5 | [James Shore on O'Reilly Radar, 4 November 2026](https://www.oreilly.com/radar/measuring-ais-impact-on-delivery-speed/); do-it-yourself guides from [Superadd](https://superadd.org/experiments/sparks/move/115) and [Matthew Wong](https://www.matthewswong.com/en/blog/metr-developer-productivity-2026-uplift-update/) | Experts advise drawing lots, with scripts or a statistician | Summary and extracts |
| S6 | [Atlassian Community, question 652938](https://community.atlassian.com/forums/Jira-questions/Is-there-any-way-to-run-A-B-experiments-on-JIRA-workflows/qaq-p/652938), about October 2017 | A Jira user asked to split work at random and compare. One reply, no accepted answer | Page |
| S7 | [METR, 24 February 2026](https://metr.org/blog/2026-02-24-uplift-update/) | Their second study was unreliable: 30 to 50% of developers held back work they did not want to do without AI | Summary |
| S8 | [Forge: `rovo:mcp`](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-mcp/) and [manifest](https://developer.atlassian.com/platform/forge/manifest-reference/) | Tools, limits, admin switch, outside address, `app.rovo` | Page |
| S9 | [Forge: trigger](https://developer.atlassian.com/platform/forge/manifest-reference/modules/trigger/), [Jira events](https://developer.atlassian.com/platform/forge/events-reference/jira/) | Up to 3 minutes' delay | Page |
| S10 | Public code that uses the same display conditions: [jira-system-alert-app](https://github.com/rdersley/jira-system-alert-app) and nda-playbook-desk (app property in an expression), Trodden (project property, work type ID as text), asked-and-answered (reading an app property back). Atlassian's description of the app property calls, as copied into public client libraries | How the panel can appear at once | Code read. None says it checked the expression live |
| S11 | [Forge: store limits](https://developer.atlassian.com/platform/forge/limits-kvs-ce/), [queries](https://developer.atlassian.com/platform/forge/storage-reference/kvs-api-query/), [batches](https://developer.atlassian.com/platform/forge/storage-reference/kvs-batch/), [entities](https://developer.atlassian.com/platform/forge/storage-reference/entities/); package `@forge/kvs` 2.1.5 | Sizes, keys, write rule, delay of entity queries | Page, extract, package |
| S12 | [Forge: invocation limits](https://developer.atlassian.com/platform/forge/limits-invocation/) and [pricing](https://developer.atlassian.com/platform/forge/forge-platform-pricing/) | Time, calls, free allowance | Page; pricing as recorded by other teams |
| S13 | Atlassian's packages (CLI 16.2.0, manifest validator 13.11.0, `@forge/react` 12.6.2) and notes in this year's public entries | Versions, parts, build settings, traps | Package, code |
| S14 | [Service Receipt's platform notes](https://github.com/PRIEST099/service-receipt/tree/main/docs/platform), 2 December 2026 | A skill works only with the same app's agent for now | Reported |
| S15 | S14, the notes of [Cut](https://github.com/0xdopewilly/cut/blob/HEAD/docs/forge-notes.md), and the judge guides of this year's public entries | Allow access, slow first page, MCP needs one use first | Reported |
| S16 | [Tracewright](https://github.com/vj-io/tracewright/blob/main/docs/spikes.md) and [Signoff Sentinel](https://github.com/Eday25/signoff-sentinel), and my own run of the validator | `app.rovo`: accepted by the logged-in lint, refused offline | Reported; run |
| S17 | [Forge: manifest reference](https://developer.atlassian.com/platform/forge/manifest-reference/) | Run times | Page |
| S18 | [Display conditions](https://developer.atlassian.com/platform/forge/manifest-reference/display-conditions/) and [those for Jira](https://developer.atlassian.com/platform/forge/manifest-reference/display-conditions/jira/) | What a condition can see, and that it protects nothing | Page |
| S19 | [Forge: Jira issue context](https://developer.atlassian.com/platform/forge/manifest-reference/modules/jira-issue-context/) | Panel, label, refresh | Page |
| S20 | [Codegeist 2026](https://codegeist2026.devpost.com/), its [rules](https://codegeist2026.devpost.com/rules), [updates](https://codegeist2026.devpost.com/updates), [resources](https://codegeist2026.devpost.com/resources) and forum | Requirements, criteria, dates | Page |
| S21 | [Distribute your apps](https://developer.atlassian.com/platform/forge/distribute-your-apps/) and [List a Forge app](https://developer.atlassian.com/platform/marketplace/listing-forge-apps/) | Install link, licensing, Marketplace | Page |
| S22 | [Atlassian, State of Teams 2026 for marketing leaders](https://www.atlassian.com/blog/guides-research/the-state-of-teams-2026-cmo-brief) | 94% of marketers use AI; 3% of marketing heads are certain of a return | Extract |
| S23 | [Diginomica on the same survey](https://diginomica.com/ai-strategy-what-best-teams-do-differently) | Half of workers spend longer cleaning up AI work than doing it from scratch | Extract |

## My own checks

| # | What | Where |
|---|---|---|
| M1 | Engine against an independent version in Python: same chance to within 0.001 on 60 made-up tests | Result in document 04 |
| M2 | 33 tests, 16 worked examples, 13 faults planted and all caught | `reference/tests` |
| M3 | Simulations: honesty of the words, sizes, nothing to find, early stops, forecast, shaded times, missing pieces | `reference/simulation` |
| M4 | METR's 246 tasks through the engine: +19%, the same as METR's own figure | Document 04. Data not included |
| M5 | `reference/manifest.yml` with Atlassian's validator: no errors, no warnings | Offline, not logged in |
| M6 | Screens: text contrast 4.5 to 1 or better, graphics 3 to 1 or better, no overflow at 390 px | `reference/screens` |

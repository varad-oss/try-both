# The entry

Everything for the Codegeist form, ready to paste, built from document 09 and from what was seen on real sites. Every claim points to a file in this repository or a page a judge can open. Parts marked **For the owner** need the by-hand week, the real team, the form or a voice.

**Title:** Try Both
**Tagline:** Does AI really help your team? Try both ways on your own work, and see which one costs less time.
**Category:** Apps for Business Teams. **Bonus prizes:** Best Agents, and Best app with Atlassian MCP.
**App ID:** `fed3e1ab-8d65-4dac-b289-bf86857bd72a`
**Install link:** in `PROGRESS.md`, item 1.

## Inspiration

In Atlassian's own survey, 89% of executives say AI makes people faster, and 6% are sure of a return (S1). In marketing, 94% use AI and 3% of marketing heads are certain it pays off (S22). We think we know why. The person who makes a thing feels the time saved. The next person pays it back, fixing. Nobody adds the two together.

## What it does

A team picks one kind of work in Jira and two ways of doing it, such as "Rovo drafts, we fix it" and "We outline, Rovo fills it in". Each new piece draws its way by lot. Try Both counts the maker's time and the next person's fixing time, and gives one honest sentence: which way costs the team less, and how sure it is. The way that works then shows on new work.

Assistants follow the lot too. Ask the Try Both agent in Rovo to write a brief that drew "we outline", and it asks for your outline, though it could write the whole thing.

**What makes it fair.** The expected time is asked before the draw. Once a piece has drawn, it counts for that way, whatever happens. The next person is not told the way. And the app is allowed to say "too early to say".

## Pictures, in the order of the story

All taken on 22 December 2026 on a free Jira site that had never seen the app, from the live version installed from the install link. The sample team's numbers are made up; its banner says so on the page, but pictures 3 to 5, 7 and 8 are cropped below it, so their captions say "Sample". Its sentences are worked out by the real engine.

| Picture | Caption |
|---|---|
| `docs/pictures/entry/01-first-visit.png` | A new space: plan a test, or see it with a sample team |
| `docs/pictures/entry/02-plan-a-test.png` | Planning: one question, one kind of work, two ways. Starting points fill in the ways |
| `docs/pictures/entry/03-panel-time-first.png` | Sample item: how long should this one take? Asked before the draw |
| `docs/pictures/entry/04-panel-drew.png` | Sample item: this brief drew "We outline, Rovo fills it in". Only the maker sees this |
| `docs/pictures/entry/05-panel-next-person.png` | Sample item: the next person answers without being told the way |
| `docs/pictures/entry/06-sample-day-9.png` | Sample team, day 9: leaning to "Rovo drafts, we fix it" |
| `docs/pictures/entry/07-sample-day-21.png` | Sample team, day 21: the answer has turned round. The sentence is the engine's own |
| `docs/pictures/entry/08-two-lanes.png` | Sample team: the drafts are quick to make (solid) and slow to fix (hatched) |
| `docs/pictures/entry/09-agent-asks-first.png` | Told the expected time, the Try Both agent in Rovo asks you to confirm before it draws |
| `docs/pictures/entry/10-agent-follows-the-lot.png` | It drew "we outline", so the agent asks for the outline instead of writing the brief |

## How we built it

One Forge app, Jira only, no outside servers and no outside addresses. A Custom UI page on each space (`ui/`), a UI Kit panel on each work item (`src/panel/`), a Rovo agent with a skill, and five tools that Rovo and MCP assistants share (`src/entry/actions.ts`, `manifest.yml`). Everything is kept in Forge's key-value store and read by known keys.

The comparison engine is plain TypeScript with no Forge in it (`src/engine/`, document 04). The app never makes up a number about a result: every sentence comes from the engine, and the agent is told to repeat it word for word. On 8,000 made-up teams, when it says 9 in 10 it was right about 93 times in 100; on METR's published study of 246 real tasks it gives METR's own result, +19% (document 04).

What we checked, and where:

| Claim | Proof |
|---|---|
| 323 unit tests and 99 browser checks pass | `npx vitest run`, `npx playwright test` |
| Twenty draws sent at the same moment on a real site got twenty different places | `docs/VERIFIED.md`, task 10 |
| 3,000 rounds of 36 draws at once, and 1,000 rounds with draws dying half-way, all keep the lot | `test/service/hammer.test.ts` |
| Nobody but the maker gets a piece's way while the test runs: checked in code for every function, and in the raw network answers on the site | `docs/AUDIT.md`, `docs/VERIFIED.md`, task 21 |
| The agent answered document 05's forty questions on the site: 36 of the 38 that could be asked passed, and every question about a hidden way passed | `test/agent/results.md` |
| Security review with Atlassian's Forge rules, Atlassian's FSRT scanner and a secrets scan of the whole history: nothing found (FSRT's reach is limited; see the file) | `docs/SECURITY.md` |
| Light, dark, keyboard and 400% zoom are checked on every screen of the page, and reduced motion on the screens that move; the panel was seen by eye on the site | `test/ui/*.spec.ts` with axe in each, `docs/VERIFIED.md` |
| Installed from the link on a new free site and the whole guide followed, from install to clean-up, including the agent drawing an item | `docs/VERIFIED.md`, task 23 |
| The whole month of building and testing used about 0.1% of Forge's free compute, and cost nothing | `docs/COST.md` |

## Challenges we ran into

- **Two people drawing at the same moment.** A lot is only fair if no piece can take another's place. Forge's store has no transactions, so each draw claims its place with a write that fails if the place is taken, then walks on. Tests with a store that delays and drops writes found a real race (two tests could start for the same kind of work) before any site did, and 3,000 rounds of simultaneous draws now pass.
- **An agent that wants to help too much.** In the first run of the forty questions, the agent said it had saved a test plan when no tool had run, and gave a link to a page that does not exist. It also put a result's detail in its own words. Both were fixed in its instructions and passed in the second run.
- **Hiding a way from everyone, including the app's own surfaces.** The panel, the page, Rovo, MCP, comments and logs all had to agree. Answers are built field by field, never from a stored record, and a guard test plays a whole test through the resolver checking every answer.
- **Speed we do not control.** A warm page shows its first answer about 2.7 s after Jira starts loading, and the panel about 1.7 s after its click. Most of that is Jira's and Forge's own time before our code runs (`docs/VERIFIED.md`, task 20).

## Accomplishments we are proud of

- The early answer in the sample is wrong, and the app shows it turning round instead of hiding it. "Too early to say" is a real answer.
- On a site that had never seen the app, the agent followed the lot without being reminded: asked to write a brief, it drew the way first and then asked for the outline (pictures 9 and 10).
- Nothing about a result is written by hand or by the agent. Every number on screen comes from one tested engine.

## What we learned

From building it:
- An honest sentence needs fewer words than a dashboard. Most of the design work was taking things away.
- Hiding one fact from everyone is harder than showing many: every surface, including the agent, had to be checked one by one.
- Agents follow written rules well when the rule comes with the reason, and fail where a rule leaves a gap; the forty questions found each gap.

**For the owner:** what the by-hand week with a coin and the real team showed (document 08). Nothing may be made up here.

## Limits, said openly

- **Minutes are typed by people.** If people shade their minutes in favour of the way they like, no maths can undo it. The app suggests a time from the clock, takes the next person's minutes separately, and warns when typed times fall short of the clock more often for one way (document 04).
- **A small team can find big differences, not small ones.** The app says before a test starts what each size can find, and says "too early to say" or "too close to call" when that is the truth (documents 04 and 10).
- **The sample team is made up.** Its sentences come from the real engine; its people and minutes do not.
- **No real team has finished a test yet.** For the owner: replace this line once one has.

## What's next

Fair roll-outs: when a team introduces a new tool, let the lot decide who starts first, and the roll-out itself becomes the test. Then larger tests that give more work to the way that is ahead, and a list across spaces for admins.

## Built with

Atlassian Forge (UI Kit, Custom UI, Forge key-value store, Rovo agent and actions, `rovo:mcp`), Jira, React, TypeScript, Vite, Vitest, Playwright, axe-core. The draft video: HyperFrames and GSAP. Licences: `docs/LICENCES.md`.

## AI tools used

- Claude (Anthropic), in Claude Code: planning, code, tests, reviews and these texts.
- Rovo (Atlassian): the agent inside the app runs on Rovo.
- HyperFrames (HeyGen, Apache-2.0) and GSAP: the captioned draft video is HTML rendered to MP4 (`video/demo/`). Not AI tools; listed in `docs/LICENCES.md`.
- **For the owner:** anything used for a voice.

## Bonus texts, under 150 words each

**Best Agents.** Most agents answer questions about an app. Ours has to follow a rule when that is inconvenient. Ask it to write a brief that drew "we outline", and it asks for your outline, though it could write the whole thing (pictures 9 and 10, taken on a new site). It uses the expected time you give and asks you to confirm before it draws, never calculates or rounds, and never makes an answer sound surer than it is: results come from tested code, word for word. Asked forty hard questions on a real site, it passed every one about a hidden way (`test/agent/results.md`).

**Best app with Atlassian MCP.** A comparison is worth nothing if half of the work happens in an assistant that does not know about it. Five tools let an assistant ask "which way for this one?", draw the way with the person's own forecast, and read results. The rules hold outside too: no assistant can see a hidden way, start a test or answer for the next person.

*Note:* seen working from an outside assistant (Claude Code) through MCP on 22 December, after a site admin turned the tools on (`docs/VERIFIED.md`, check 6). A gap found there (get result could not see the sample team) was fixed in 2.4.0 and checked through MCP on 23 December: it now gives the sample's sentence word for word and says first that its numbers are made up.

## The video

**Captioned cut, 4:45:** `video/demo/` (HyperFrames, one HTML file, no voice, no music), rendered to `video/try-both-demo.mp4`. The Codegeist 2026 rules say the video "should be less than five (5) minutes", and judges need not watch past five, so it stays under. A chapter timeline runs along the top the whole time: each chapter fills as it plays, the current one is lit, and an orange dot moves along it.

It follows the usual demo arc: a hook that makes the problem felt, then the problem, the product, one complete run through it, a turn, proof, and a close. Twelve real pictures of the live app (the ten below, plus the "How many" choice and the sample at day 14, taken the same night on a brand-new site). The sample is labelled on every scene that shows it; captions repeat no result number of the sample.

| Chapter | Time | What is on screen |
|---|---|---|
| 1 The question | 0:00 | "Is AI making your team faster? Can you show it?" Atlassian's survey: 89% of executives say faster, 6% are sure of a return. "The time saved is easy to feel. The time spent fixing is easy to miss." The name |
| 2 The problem | 0:30 | The stick: making, then the next person's fixing; nobody adds the two. Hand-picked tries prove nothing; a fair lot decides |
| 3 Try Both | 0:58 | The page in a Jira space; planning a test (two ways of using Rovo); how many pieces, with how often a real difference would show |
| 4 One piece of work | 1:30 | Time asked first; the draw; only the maker sees the way; hand-over and the next person's one question; every piece is one stick (an illustration, said on screen) |
| 5 The turn | 2:25 | Sample team: day 9 letting Rovo draft looks quicker, day 14 is too close to call, day 21 the answer turns round; the two lanes show why |
| 6 Assistants | 3:20 | The Rovo agent asks to confirm the time, draws, then follows the lot; the same five tools through Atlassian MCP |
| 7 Trust | 4:00 | About 93 in 100 on 8,000 made-up teams; METR's own result; built on Forge, no outside servers, who is asking comes from Jira, 317 automatic tests |
| 8 Try it | 4:28 | "Stop guessing. Try both." Install from the link below and start with the sample team |

The owner may record a voice over it. Before uploading: watch it once through, and check no other company's logos or personal details are in the pictures.

## Guide for judges

Walked through on 22 December 2026 on a free Jira site made that day, which had never seen the app (`try-both-clean`, a Kanban software space), from the install link to the Rovo agent. Walked through again the same night by a brand-new account on its own new site (`docs/VERIFIED.md`, task 23b): steps 1 to 5 and 8 (then numbered 7) took about 7 minutes from the install link; that site had no Rovo (see step 6). Times are what we saw, rounded; the site's owner did it, as a site admin.

1. If you are signed in to more than one Atlassian account, first switch to the one that is admin of your site (the install page uses whichever account Atlassian has active). Open the install link: [Install Try Both](https://developer.atlassian.com/console/install/fed3e1ab-8d65-4dac-b289-bf86857bd72a?signature=AYABeBhaVEZUrOeQIfELyeDUADMAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucB2YKVmKwjG%2BFGpQxjcz6mVgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDAzeP9pzST5r7mm%2FRgIBEIA7l1WgmN%2FoOgtV%2BLOYt7aAVippcrcRPO23rYMQddyI3fOLi%2Fv4dQZAaVi0wSVHiytxOzhfcAUDwUMahXYAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgH1iZg5t7qtk7ILwF3nZCz2AAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMa9RduWvOxY%2BKJEifAgEQgDviaZhYicx2TXfI6%2FY%2FObM9a6QqW4NGK6RzOcU704nXwiIIlWRSwIgcA%2F444iMbDBi4L5%2FXfM3wDfuSbAAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAbZ8zGERrBG8fAELUwd1s0EAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAy0OsxFSI4IL2qEzjUCARCAOwsqHNO81HLAJU9kCCXoTiIWyLj56PybTj5%2FhP9v77nVg2jHtmpAcUsCHDYlCh%2FygKOVUiwdYtMOu4tiAgAAAAAMAAAQAAAAAAAAAAAAAAAAAFPnbWR7KkoJwumL5XtkvAn%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADLtJqkNl45FG6WLa8WwMzYzpRjgwbgJD5u6cTG49HrfM1Fk8xHhl3OVS0PqXfWHKFUonBang0r7rRHdKLSlnA38%2B3Y%3D&product=jira). Press **Get app**, choose your site under "Select a site to install this app on" (only sites you are an admin of are listed), and press **Install**. Installing took about 35 seconds.
2. Open any Jira space, then **Try Both** in its tabs (on a narrow window it is under **More**). The first opening showed the start screen within about 12 seconds.
3. If Atlassian asks you to **Allow access**, press it; it lets the app read Jira as you. On our clean install it did not ask.
4. **See it with a sample team**: the sample appears within a few seconds. Then **Play the next two weeks**: it plays to the end in under 30 seconds.
5. **Try it on a work item.** It makes a work item (KAN-1 on one site, KAN-4 on a site that started with Jira's three example items) and links to it. Open it; the section **Which way** is in the right-hand column, near the bottom below Details, Development and Automation (open it if it is closed). Choose how long it should take, draw, hand over to yourself, and answer as the next person.
6. Requires an Atlassian Cloud site with Rovo turned on (an **Ask Rovo** button at the top). The contest manager has said judges reviewing Rovo entries will have such sites; a brand-new free site we made had no Rovo, so steps 1 to 5, 7 and 8 do not need it. Press **Ask Rovo**, choose the agent **Try Both** (search for it if it is not listed), and ask "Help me with" and the item's key. It looks up the item's way and answers within about half a minute.
7. Optional, for MCP. A site admin turns the tools on first: Atlassian Administration, Apps, Sites, your site, Connected apps, Try Both (they start off; if a tool call fails, turn them off and on once). Then add a remote MCP server to your assistant: `https://mcp.atlassian.com/forge/fed3e1ab-8d65-4dac-b289-bf86857bd72a`, sign in and pick your site. With the sample out, ask it for the result of the test in your space, or call get way for item on the sample item's key.
8. **Remove the sample** cleans up: it deletes the item it made and takes the page back to the start screen. If you leave the page first, **See it with a sample team** brings the sample back where you left it; it is never listed among your tests.

## Name check, 22 December 2026

Not legal advice; a quick look, so the owner can decide whether to search further.

- **US register** (USPTO Trademark Search, searching "try both", checked first with "jira", which found Atlassian's marks): the closest result was TRY BOTH. PICK A SIDE., serial 87308372, Mars, Incorporated, candy and chocolate, **dead, cancelled**. The other close results were BOTH marks for food, clothing, bags and air freshener, and "BOTH." for computer programs (serial 74353230), also **dead, cancelled**. No live TRY BOTH mark for software was seen.
- **The web and the Atlassian Marketplace**: no app or product named Try Both. The nearest Jira apps are feature-flag tools (Statsig, Optimizely, GrowthBook, Split for Jira), which are about software releases, not ways of working.
- **Not searched**: the EU, UK, Indian and Australian registers.

## Checklist

**Rules**
- [ ] Everyone of legal age, one representative named, all have accepted the rules (owner)
- [x] New app, made in the contest period. App ID above
- [x] English throughout. Every AI tool and library listed, with licences (`docs/LICENCES.md`, including the video's tools)
- [x] Name searched: US register and the Marketplace (above); other registers not searched
- [x] Category and bonus prizes chosen, with their texts (check 6 seen on 22 December)

**App**
- [x] Live version deployed (2.4.0), sharing on, licensing off, installed from the link on a clean site
- [ ] Sample works for someone without admin rights: seen on the test site as Varad Test (phase 4); not yet on the clean site
- [x] `app.rovo` in the manifest
- [x] No errors in the log during a full run: `forge logs -e production --since 1d` after the clean-site run on 22 December (`docs/VERIFIED.md`, task 23)
- [x] No keys in code, history or pictures (gitleaks, `docs/SECURITY.md`; pictures cropped to the app)
- [x] Everything in the captioned draft can be done by a judge: every scene is a picture of the live version on a clean site. Check again if a voice or screen recording replaces it

**Page**
- [x] First sentence says what it does. Pictures in the order of the story
- [x] Every number is in document 08, "Which numbers we may use", or is the sample's own, called a sample
- [x] Limits said openly: "Limits, said openly" above (minutes typed by people, small teams, the sample, no real team yet)
- [ ] Looked at on a phone (once the entry page exists)

**After submitting**
- [ ] Deploy nothing until the results are out
- [ ] Once a week: install from the link, run the sample

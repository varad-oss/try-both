# The entry, filled in where the build can say it

A working copy of document 09's entry. Every claim points to a file in this repository or a page a judge can open. Parts marked **For the owner** need things only the owner has: the by-hand week, the real team, the form and its rules.

## How we built it

One Forge app, Jira only, no outside servers and no outside addresses. A Custom UI page for the project (`ui/`), a UI Kit panel on each work item (`src/panel/`), a Rovo agent with a skill, and five tools that Rovo and any MCP assistant share (`src/entry/actions.ts`, `manifest.yml`). Everything is kept in Forge's key-value store, read by known keys.

The comparison engine is plain TypeScript with no Forge in it (`src/engine/`, document 04). The app never makes up a number about a result: every sentence comes from the engine, word for word, and the agent is told to repeat it unchanged.

What we checked, and where:

| Claim | Proof |
|---|---|
| 316 unit tests and 99 browser checks pass | `npx vitest run`, `npx playwright test` |
| Twenty draws sent at the same moment on a real site got twenty different places | `docs/VERIFIED.md`, task 10 |
| 3,000 rounds of 36 draws at once, and 1,000 rounds with draws dying half-way, all keep the lot | `test/service/hammer.test.ts` |
| Nobody but the maker gets a piece's way while the test runs: checked in code for every function, and in the raw network answers on the site | `docs/AUDIT.md` (65 calls), `docs/VERIFIED.md`, task 21 |
| The agent answered document 05's forty questions on the site: 36 of the 38 that could be asked passed, and every question about a hidden way passed | `test/agent/results.md` |
| Security review with Atlassian's Forge rules and a secrets scan of the whole history: nothing found | `docs/SECURITY.md` |
| Light, dark, keyboard, 400% zoom and reduced motion are checked on every screen | `test/ui/*.spec.ts`, axe in each |

## What was hard

- **Two people drawing at the same moment.** A lot is only fair if no piece can take another's place. Forge's store has no transactions, so each draw claims its place with a write that fails if the place is taken, then walks on. Tests with a store that delays and drops writes found a real race (two tests could start for the same kind of work) before any site did, and 3,000 rounds of simultaneous draws now pass.
- **An agent that wants to help too much.** In the first run of the forty questions, the agent said it had saved a test plan when no tool had run, and gave a link to a page that does not exist. It also put a result's detail in its own words. Both were fixed in its instructions ("never say that something was saved unless a tool said so", "repeat the detail word for word") and passed in the second run.
- **Hiding a way from everyone, including the app's own surfaces.** The panel, the page, Rovo, MCP, comments and logs all had to agree. Answers are built field by field, never from a stored record, and a guard test plays a whole test through the resolver checking every answer.
- **Speed we do not control.** A warm page shows its first answer about 2.7 s after Jira starts loading, and the panel about 1.7 s after its click. Most of that is Jira's and Forge's own time before our code runs (`docs/VERIFIED.md`, task 20).

## What we learned

**For the owner.** From the by-hand week with a coin and from the real team (document 08). Nothing may be made up here.

## AI tools used

- Claude (Anthropic), in Claude Code: planning, code, tests, reviews and these texts.
- Rovo (Atlassian): inside the app, as the agent.
- **For the owner:** anything else used for pictures, the video or the voice.

## Guide for judges

Walked through on 22 December 2026 on a free Jira site made that day, which had never seen the app (`try-both-clean`, a Kanban software space), from the install link to the Rovo agent. Times are what we saw, rounded; the site's owner did it, as a site admin.

1. Open the install link: [Install Try Both](https://developer.atlassian.com/console/install/fed3e1ab-8d65-4dac-b289-bf86857bd72a?signature=AYABeBhaVEZUrOeQIfELyeDUADMAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucB2YKVmKwjG%2BFGpQxjcz6mVgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDAzeP9pzST5r7mm%2FRgIBEIA7l1WgmN%2FoOgtV%2BLOYt7aAVippcrcRPO23rYMQddyI3fOLi%2Fv4dQZAaVi0wSVHiytxOzhfcAUDwUMahXYAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgH1iZg5t7qtk7ILwF3nZCz2AAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMa9RduWvOxY%2BKJEifAgEQgDviaZhYicx2TXfI6%2FY%2FObM9a6QqW4NGK6RzOcU704nXwiIIlWRSwIgcA%2F444iMbDBi4L5%2FXfM3wDfuSbAAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAbZ8zGERrBG8fAELUwd1s0EAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAy0OsxFSI4IL2qEzjUCARCAOwsqHNO81HLAJU9kCCXoTiIWyLj56PybTj5%2FhP9v77nVg2jHtmpAcUsCHDYlCh%2FygKOVUiwdYtMOu4tiAgAAAAAMAAAQAAAAAAAAAAAAAAAAAFPnbWR7KkoJwumL5XtkvAn%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADLtJqkNl45FG6WLa8WwMzYzpRjgwbgJD5u6cTG49HrfM1Fk8xHhl3OVS0PqXfWHKFUonBang0r7rRHdKLSlnA38%2B3Y%3D&product=jira). Press **Get app**, choose your site under "Select a site to install this app on" (only sites you are an admin of are listed), and press **Install**. Installing took about 35 seconds.
2. Open any Jira space, then **Try Both** in its tabs. On a new space it is under **More**. The first opening showed the start screen within about 12 seconds.
3. If Atlassian asks you to **Allow access**, press it; it lets the app read Jira as you. On our clean install it did not ask.
4. **See it with a sample team**: the sample appears within a few seconds. Then **Play the next two weeks**: it plays to the end in under 30 seconds.
5. **Try it on a work item.** It makes a work item (KAN-1 on our site) and links to it. Open it; the section **Which way** is in the right-hand column, below Details (open it if it is closed). Choose how long it should take, draw, hand over to yourself, and answer as the next person.
6. Press **Ask Rovo**, choose the agent **Try Both** (search for it if it is not listed), and ask "Help me with" and the item's key. It looks up the item's way and answers within about half a minute.
7. **Remove the sample** cleans up: it deletes the item it made and takes the page back to the start screen. If you leave the page first, **See it with a sample team** brings the sample back where you left it; it is never listed among your tests.

## Name check, 22 December 2026

Not legal advice; a quick look, so the owner can decide whether to search further.

- **US register** (USPTO Trademark Search, searching "try both", checked first with "jira", which found Atlassian's marks): the closest result was TRY BOTH. PICK A SIDE., serial 87308372, Mars, Incorporated, candy and chocolate, **dead, cancelled**. The other close results were BOTH marks for food, clothing, bags and air freshener, and "BOTH." for computer programs (serial 74353230), also **dead, cancelled**. No live TRY BOTH mark for software was seen.
- **The web and the Atlassian Marketplace**: no app or product named Try Both. The nearest Jira apps are feature-flag tools (Statsig, Optimizely, GrowthBook, Split for Jira), which are about software releases, not ways of working.
- **Not searched**: the EU, UK, Indian and Australian registers.

## Still open for the entry

- Done on 22 December: sharing on, installed from the link on a clean site, every step timed (above). Not done: a private window (the browser pane keeps one sign-in).
- Someone who did not build it follows the guide alone.
- The MCP tools: a site admin turns them on in Atlassian Administration, and someone signs in from an outside assistant (check 6 in `docs/VERIFIED.md`).
- The video, the form, the rules and the trademark search (document 09's checklist).

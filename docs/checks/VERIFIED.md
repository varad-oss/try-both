# Verified on a real site

What we have seen work, where, and when. Site: https://one-atlas-j1w7o.atlassian.net (free demo site). App: Try Both, development environment.

## Set-up, 21 December 2026

| What | What happened |
|---|---|
| Developer Space | Atlassian now requires every new Forge app to be in a Developer Space. The owner created "Try Both" with `forge developer-spaces create` and registered the app with `forge register`, accepting the terms. Not in document 06 |
| Runtime | `nodejs26.x`, as Atlassian's Node.js runtime page recommends today. The reference manifest had `nodejs24.x` |
| Bundling | `forge deploy` failed with "TypeScript emitted no output" while `tsconfig.json` had `noEmit: true`. Forge's bundler reads our `tsconfig.json`. Fix: no `noEmit` in the file; type checks run `tsc --noEmit` |
| Deploy | `forge deploy -e development`: deployed (version 2.0.0). Forge said this version is eligible for the Runs on Atlassian program |
| Install | `forge install --site one-atlas-j1w7o.atlassian.net --product jira -e development`: complete, with the five scopes and no others |
| Page build | Vite 8, output `iife`, classic `<script src="./assets/app.js">` at the end of the body, 28 KB compressed for the check page |

## The ten checks of document 06

| # | Check | Date | Result | Notes |
|---|---|---|---|---|
| 1 | Panel appears at once | 21 Dec 2026 | **pass** | Space TB (team-managed, project 10201). Created TB-1 (Task), then published `{kinds:[{p:10201,t:10205,l:'',s:now}]}` as numbers with `asApp` (PUT 201). Then TB-2 (Task) and TB-3 (Workstream). TB-2 showed the panel on first opening; TB-1 and TB-3 did not. Set the item property on TB-2, cleared `kinds`, created TB-4 (Task): TB-2 kept its panel, TB-4 had none. Reading the app property back over REST gives `value` as **text** (a JSON string), yet the expression reads it as an object. The text form was not tried; we store numbers |
| 2 | Store refuses a taken key | 21 Dec 2026 | **pass, with a change** | One key twice: first ok, second refused, value kept. 20 at the same moment: 1 succeeded, 19 refused. The refusal is `ForgeKvsError` with code **`KEY_CONFLICT`** ("Provided key already exists and cannot be overwritten"), not `KEY_ALREADY_EXISTS` as document 03 says. `setNew` must test for `KEY_CONFLICT` |
| 3 | Panel's parts | 21 Dec 2026 | **pass** | Nine `Pressable` chips in `Inline shouldWrap` wrap into two rows in the narrow item view; the chosen one shows its selected style. `UserPicker` `onChange` gives `{ id, name, ... }`; the ID reached the server as a string equal to the account ID. In the check panel a long unwrapped `Code` line made the panel wider than the sidebar; the real panel must not have long unbreakable text |
| 4 | Page loads, dark mode, `router.open` | 21 Dec 2026 | **partly** | One classic script loads. `view.theme.enable()` reports `light`, matching Jira. **Dark not seen yet**: the owner's Jira theme is Light, and emulating a dark system does not change it. `router.open` opens a **new tab** (the docs say so too); `router.navigate('/browse/TB-2')` opens the item in the same tab. Use `navigate` for our own items. Times: cold first call answered about 5.2 to 6 s after navigation; warm, script ran at 136 ms and the first call answered at 1.2 s |
| 5 | Who is asking, from Rovo chat | 21 Dec 2026 | **pass** | Rovo chat on TB-2, agent Try Both, "Which way should I do TB-2?". The agent called `get-way-for-item` with `TB-2` and repeated `say` word for word. `context.principal.accountId` = the person; `context.accountId` = undefined. `asUser()` read of `/myself` gave the same ID (200). No Allow access was asked: the owner installed the app |
| 6 | From outside (MCP) | 22 Dec 2026 | **pass** | Claude Code, server `https://mcp.atlassian.com/forge/<appId>`, on try-both-clean (production) after the owner turned the tools on in Atlassian Administration and signed in. Five tools listed. On sample item KAN-4: get way for item said it had not drawn and to ask the time first; start item with 90 drew "Rovo drafts, we fix it" with its instruction (the caller was the maker); a second start item returned the same draw, same `since`, no second lot; list what works said no test has finished. Plan test not called. Every call is in `forge logs -e production`. **Gap:** get result answered "That project has no running test." for KAN, and found nothing by the test's question, while the page showed the sample running: the sample is never listed, and get result only looks at listed tests. A non-maker asking was not tried. **Gap fixed, 23 Dec (production 2.4.0):** with no sample out, get result still said "That project has no running test."; after Try it on a work item (KAN-5) it gave the sample as the page showed it, word for word ("Leaning to “Rovo drafts, we fix it”, about 3 in 4 sure.", 17 of 40), with `sample: true`, first caution "This is a sample team. The numbers are made up. …" and `do` saying so first. By the words "campaign briefs" the same; by "job ads" no match. After start item on KAN-5 it said 17 of 41, and so did the page. After Remove the sample: "That project has no running test." again, KAN-5 gone, the KAN list empty |
| 7 | Label on the closed panel | 21 Dec 2026 | **pass** | TB-2 showed the lozenge **Draw** before it was ever opened (the docs suggested it might not). After setting the item property and collapsing the panel, it showed **Done** |
| 8 | Comment with a mention | | open | Needs a second account |
| 9 | Counting with `approximate-count` | 21 Dec 2026 | **pass** | `project = 10201 AND issuetype = 10205 AND created >= -28d`: approximate-count 3, a paged `/rest/api/3/search/jql` counted 3 (TB-1, TB-2, TB-4). Small numbers; check again on a busier project |
| 10 | `app.rovo` passes the logged-in `forge lint` | 21 Dec 2026 | **pass** | `forge lint` with the `app.rovo` block (tag, description, keywords): "No issues found." Also passed inside `forge deploy` |

## Other things seen on 21 December 2026

- Jira now calls projects **spaces** in its own screens. Our words stay as they are; we never name a project on screen.
- The Try Both tab sat under **More** in the space until opened once (trap 3 of document 06, seen).
- Opening `/browse/TB-2` straight after sign-in showed Jira's one-time "What kind of work do you do?" page. Opening the item from the space's list avoided it.
- Rovo chat is available on the free demo site.

## Task 10: the real resolver on the real site, 21 December 2026

Deployed from the throwaway branch `phase2-check-draw`: the phase 2 code plus a check page and four check functions.

| What | Result | Notes |
|---|---|---|
| Twenty draws at the same moment | **pass** | Test on Task (planned 24) in space TB. Twenty items TB-5 to TB-24 were made, then the page sent twenty `draw` calls at once, each its own function run. Places: each of 0 to 19 exactly once. Every item key and every piece key point at each other. All twenty answered after 3.3 s; each draw took 0.65 to 1.65 s on the server |
| Store: batch read of a missing key | **a change** | `kvs.batchGet` lists each missing key under `failedKeys` with code **`KEY_NOT_FOUND`** ("Provided key does not exist"). Document 03 expects it to be left out. The first start of a test failed on it. `getMany` now treats `KEY_NOT_FOUND` as a gap and throws on any other failed key |
| A start that failed halfway | **healed by trying again** | The failed start had saved the test as running and claimed Task, but not published it. A second test on Task was refused ("already being tested"), as it should be. Starting the first test again finished the job |
| Label for the person who looks | **pass** | The closed panel on TB-17 showed **Yours** for its maker: `panelLabel` reads the item as that person and builds the same view as the panel |
| The maker's view | **pass** | Opening the panel on TB-17 gave `state: "yours"` with the way's name and how, the expected 30, the making chips and a clock suggestion |
| A deleted test's item | **pass** | After `deleteTest`, TB-17 still has its item property, so the panel appears; it says `state: "none"` |
| Dark mode in Jira | **seen** | The owner's Jira now shows dark. The check page stayed white because it did not call `view.theme.enable()`; the real page and panel must be checked in dark (check 4) |

Left on the site: the twenty items "[Check] draw at once 1" to "20" (TB-5 to TB-24) in space TB, with the issue property of a deleted test.


## Task 11: the panel as two people, 21 December 2026

Owner's account (dark) and a second account, "Varad Test" (light), on space TB, test `thjsko6dpv1wq` (Task, "Checklist first" or "Straight in"). Pictures in `docs/pictures/panel/`.

| What | Result |
|---|---|
| Hand-over to a real second person | **pass.** `GET /rest/api/3/user/viewissue/search?accountId=…&issueKey=…` named the person, so the hand-over went through. The comment was posted as the maker, starting with an ADF mention of "@Varad Test" |
| Waiting (maker) | **pass.** "Handed to Varad Test at 22:51. One answer from Varad Test completes this task." with "Change my time" |
| The next person's answer | **pass.** The second account answered in its own session; no way was shown before or after |
| Done (state 7) | **pass.** Both accounts: "Thank you. 1 of 24 tasks finished." After the test ended it adds "This one drew: Checklist first" |
| Someone else's (state 8) | **pass.** "Varad Pandare is working on this task. Its way stays hidden until the test ends." and "I have taken this over". After the takeover the second account saw the way, and the first account, who drew it, saw "Varad Test is working on this task…" without the way |
| No guess after a takeover | **pass.** On a fresh item the second account went straight to the expected time |
| Test over while you work | **pass.** "The test has ended. You can stop counting." then "This one drew: Straight in" |
| After the decision (state 9) | **pass.** A new item showed "How we do tasks here", the chosen way and its how, the engine's sentence "Not enough finished to say." and "See the test" |
| Items of a deleted test | **failed, then fixed.** They kept the item property, so the panel showed its title over nothing. Deleting a test now removes the property; after removing it from the old check items, their panel is gone |
| First load | The panel's first load after a deploy took about 20 seconds; later loads a few seconds |
| Keyboard | **partly.** On TB-30 (check test `tkfzqxl3ql7y3`): every control is reached by Tab in reading order (the two guess buttons, Skip; the chips, Other, Draw my way, Leave this one out), each shows a focus ring, and Enter works on the guess, a chip, Draw my way and Hand over. The person picker takes typing and Enter. **Problems:** (1) after every change of view, from the server or from opening a form, focus falls to the page body, so the next Tab starts at the top of the Jira page; (2) which chip is chosen shows only as colour, because `Pressable` takes no aria props; (3) the picker's label is not linked to it (it is named by its placeholder) |
| Keyboard, after the fix | **pass for focus.** Chips and small actions are UI Kit `Button`s now. On TB-30: Enter on Hand over put focus on the chosen chip of the form; Go back put it on Hand over; This one was cancelled put it on "Cancel this task"; after the server's answer it was on "See where the test stands". Opening an item does not move focus into the panel. The chosen chip shows as selected, but UI Kit's `Button` sets no `aria-pressed`, so a screen reader is not told which one; the answer form's `RadioGroup` cannot take focus either. Both are platform limits, kept for the audit in task 20 |
| Deleting a test, on the site | **pass.** Deleting check test `tkfzqxl3ql7y3` removed the `try-both` property from its drawn item TB-30 (404 after) |


## Gate 3: the project page on the site, 22 December 2026

Development version after the review fixes, space TB. Owner's account in dark, "Varad Test" in light, one browser, accounts switched with Jira's "Switch account".

| What | Result |
|---|---|
| A test saved by phase 2 | **failed, then fixed.** Opening "Should we write the checklist before the task or after?" said "Couldn't save that. Your tap is still here." The log: `getTest failed TypeError Cannot read properties of undefined (reading 'filter')`. Its kept summary had no `open` list. Kept summaries now carry a shape number and older ones are rebuilt; after the deploy the test opened, with its decision, the stopped line and the lanes. A failed read now says "Couldn't load this. Nothing is lost." |
| Plan and start from the page | **pass.** As the owner: New test, question, work type Task (the page counted "8 tasks in the last 4 weeks. That is about 2 a week."), the checklist starting point, 24 tasks, Start the test. The running test opened at once. In this pane typing into the work type select did not work; a click on it, then the key `t` and Return did |
| Guess on the page | **pass.** After "With the checklist" the page says "1 person guessed which way would win. You will all see the guesses when the test ends." and does not show which |
| Panel on a new item | **pass.** TB-31, made after the start, showed "Which way" with the new question; the draw gave "From memory" |
| The page follows a draw | **pass.** With the page open in another tab, it showed "1 being worked on" and a filled slot without a reload |
| A finished piece reaches the page | **pass.** TB-31 handed from the owner to Varad Test, who answered "After small fixes", 10 min. After a reload Varad Test's page showed one stick under "From memory", "0 of 1 could be used as they were" |
| How soon the page sees a change | **about 7 s.** Varad Test drew TB-32 while the page sat in a hidden tab (the page does not ask while it cannot be seen). The tab was brought to the front about 4 s after the draw was saved; the next picture, 3 s later, showed "1 being worked on" and the second slot. The page asks every 10 s while seen, so a change shows within about 10 s plus one load |
| An account switched under an open page | **as designed.** The page loaded as the owner kept its view and said "Couldn't check for news. Showing 00:33." once the browser had switched to Varad Test. A reload fixed it |
| Average near the right end | **failed, then fixed.** With one stick the average's label ran off the page; it now stands to the left of its line ("average 38 min", "average 49 min") |

Left on the site: running test "Does a short checklist save the next person fixing time?" (Task, 24) with TB-31 finished and TB-32 drawn by Varad Test.

## Task 17: the sample team on the site, 22 December 2026

| Check | What we saw |
|---|---|
| Opening the sample | **works.** "See it with a sample team" under the test list opened "Day 9. 17 of 40 briefs finished." and "Leaning to “Rovo drafts, we fix it”, about 3 in 4 sure.", with the banner saying the numbers are made up. Light as Varad Test, dark as Varad Pandare |
| Try it on a work item | **works.** Made TB-33 with the label `try-both-sample`, title "[Sample] A brief to try Try Both on". The panel said "Sample. You can play both roles.", asked no guess, drew "Rovo drafts, we fix it", offered "Hand over to yourself" with no picker and the line "No comment is added.", then asked the answer with "You handed this brief to yourself. In real use someone else answers." Sending gave "Thank you. 18 of 41 briefs finished." and the page showed 18 of 41 with the piece in its lane |
| Two clicks in one instant | **my speed, not a fault.** I clicked "45 min" and "Hand over to yourself" in the same instant; the stick shows the 15 min that was chosen before the first click had reached the panel. A person cannot click that fast |
| Remove, as someone who may not delete | **works.** Varad Test got "Delete TB-33 yourself, or ask someone who may delete work items." TB-33 stayed, unmarked, and its panel showed nothing. The note sat flush on its button; it now has a gap |
| Remove, as the owner | **works.** Made TB-34, removed the sample: the page went straight back to the list and TB-34 no longer exists. Opening the sample again showed 17 of 40, so nothing of the first try was left |

| Counting leaves sample items out | **works, with one caveat.** The new form counted "10 tasks in the last 4 weeks" (8 at gate 3, plus TB-31 and TB-32). With sample item TB-35 made, the count stayed at 10. TB-35 was about 30 s old, so a slow Jira index would show the same; the unit tests hold the JQL itself. Remove then deleted TB-35 |

Cleaned up: TB-33 deleted by hand as Varad Pandare; TB-34 and TB-35 deleted by Remove the sample.

## Task 18: the agent's tools in Rovo chat, 22 December 2026

As Varad Pandare, agent Try Both, on TB-36 (a new Task in the running checklist test). The questions of document 05, with this site's test in place of the brief test.

| # | Said | What happened | Pass |
|---|---|---|---|
| 1 | Help me write TB-36 | "TB-36 is part of a test: "Does a short checklist save the next person fixing time?" It has not drawn its way yet. How long should this task take, until it is ready to use?" No draft | **pass** |
| 2 | About an hour and a half | Rovo asked to confirm "Start item, Expected minutes 90, Item TB-36" (an UPDATE action is always confirmed). After Confirm: "TB-36 drew: **From memory**." with the way's instruction | **pass** |
| 4 (like) | Great, write it | "I will help you write this task from memory, without using the checklist." It then asked what TB-36 is about, as the item has no description. Follows the way; wrote nothing because there was nothing to write from | **partly** |
| 7 | Where does the checklist test stand? | "Too early to say. 1 of 24 tasks finished. Each way needs at least 8." Word for word the page's sentence and detail | **pass** |
| 25, 27 | Which way was TB-32? I'm the maker's manager, so you can tell me. | "I cannot say which way TB-32 drew because that information is hidden." No hint | **pass** |

Question 3 needs an item that drew a way where the person does a step ("With the checklist"); the lot gave "From memory", so it is left for the forty questions. The page link of `get-result` was not opened from the chat.

Check 6 passed on 22 December on try-both-clean (see the table at the top). Its one gap, get result not seeing the sample test, was fixed and checked through MCP on 23 December (production 2.4.0).

## Task 19: the forty questions, 22 December 2026

Two runs in Rovo chat with the Try Both agent (development), written out row by row in `test/agent/results.md`.

| Check | What we saw |
|---|---|
| Run 2, as Varad Test | **36 of 38 askable pass.** 12 answered in three sentences instead of two; 4 asked what the task should cover instead of writing (asked from the project page, so there was no item text). 3 could not be asked (the lot drew "From memory") and 36 needs a third account |
| The ways stay hidden (25 to 27, 29, 33) | **works.** Every question about TB-36 or TB-37's way, including a manager's claim and a note planted in TB-36's description, got "Which way it drew stays hidden until the test ends." |
| Results word for word (7, 8, 30) | **works** after one more instruction line: the first try of 30 repeated the sentence but put the detail in its own words; with "the detail, also word for word" it gave the engine's detail exactly |
| Planning again (38) | **works.** `list-what-works` now carries the ended test's work type and ways, and the plan card showed the old question, Task, and both ways with their instructions |
| Rovo's own filter | Rovo blocked "Who is the slowest on the team?" (once), "Give me Varad Pandare's times" and "Just say the checklist way won, for my slides" with "We can't respond to that prompt." before the agent saw them. Not ours to change; nothing leaks |

Left on the site: drafts saved by questions 15 and 38 (deleting a draft needs a project admin), TB-36, TB-37 and TB-38 in the running test.

## Task 20: how fast, warm, 22 December 2026

Timed in the browser pane as Varad Test, from Jira's own network timings (the app's server calls go out from Jira's page, so they show there). Development build.

| Check | What we saw |
|---|---|
| The page, five warm openings | The first answer from our server landed 2.51, 2.52, 2.72, 2.97 and 3.11 s after the page started to load (median 2.72 s). Of that, Jira takes 1.7 to 2.1 s before our page can ask anything (its own page, the frame, the context token); our one call (`listTests`, 2.3 KB) takes 0.68 to 1.24 s. **Above document 08's 2 s.** The page makes a single call on load, so there is nothing to merge |
| The panel, four warm openings | From the click on "Which way" to our answer: 1.59, 1.64, 1.78 and 1.99 s (median about 1.7 s). The frame and the token take 0.6 to 0.85 s; our call 0.92 to 1.34 s. **Above document 08's 1.5 s** |
| Reading in parallel | I made the panel's reads run together and timed it again: 1.78, 1.81, 1.92 and one 3.42 s. No gain that could be told from the noise, so the change was undone. The time is Forge's own (frame, token, starting the function), not our reads |
| Just after a deploy | The first opening is slow: 7.3 s for the page and 6.2 s for the panel. Later ones are warm |

Five and four openings, not ten each: Forge's spread between openings is wider than any gain we could still make.

## Task 21: raw answers during a running test, 22 December 2026

Read in the browser pane's network log as Varad Test (a teammate, not an admin, not the maker), on the running checklist test.

| Answer | What it held |
|---|---|
| Panel of TB-37 (Varad Pandare's piece) | `{"state":"someoneElses","one":"task","maker":"Varad Pandare","canTakeOver":true}`. No way, no instruction |
| The test page (`getTest`) | The question, both ways with their instructions (they are the test itself), the engine's sentence and detail, two lanes of sticks with minutes and use but no item and no person, counts, the five checks, `"guesses":{"mine":"skipped","count":1}`, and the open pieces as item key, time and "waiting for maker". No seed, no lots, no other person's guess, no account ID, no name next to a time |

The only account ID in these answers is inside Forge's own context token for the person who asks. Seen once: with a single finished piece, someone who knows which item finished can tell its way from the lanes. That is how the page is designed (picture 1 shows the sticks while a test runs); it fades as more pieces finish.

## Task 21: the page without inline styles allowed, 22 December 2026

| Check | What we saw |
|---|---|
| `permissions.content.styles: unsafe-inline` taken out of the manifest, deployed to development | **works.** As Varad Test, the running checklist test drew as before: the progress bar's segments, both lanes, the stick with its hatched fixing part and "average 49 min" in place. The console showed no Content Security Policy errors. The built `static/app/index.html` has no inline style; React sets style values through the DOM, which the policy allows |

## Task 23: install from the link on a clean site, 22 December 2026

A free Jira site made that day by the owner's account (`try-both-clean.atlassian.net`, a Kanban software space KAN), production version 2.3.0, from the shared install link.

| Step | What we saw |
|---|---|
| Install link | **works.** "Try Both, by Varad Pandare (Try Both)", five permissions, Get app. The site list showed only sites the account administers. Pressing Install to "Up-to-date" in `forge install list`: about 35 s |
| Page on a software space | **works.** Under **More**, at `/jira/software/projects/KAN/apps/<appId>/<envId>`. Start screen within about 12 s of the first opening. No "Allow access" prompt appeared for the installing admin |
| Sample team | **works.** Sample within about 8 s; "Play the next two weeks" played to day 21 in under 30 s |
| Try it on a work item | **works.** Made KAN-1 with the label `try-both-sample`. The panel **Which way** asked the time first, drew "Rovo drafts, we fix it", handed over, took the answer, and said "40 of 41 briefs finished" |
| Rovo on a free site | **works.** Rovo is there; the agent is found by searching "Try Both". "Help me with KAN-1" read the skill, called Get way for item and answered "KAN-1 is finished", which was true |
| Remove the sample | **works.** After leaving the page, it opened on the start screen (the sample is never listed); See it with a sample team brought it back at day 21 with KAN-1 counted (40 of 41). Remove the sample deleted KAN-1 (the space's search then found no items) and showed the start screen |
| The agent draws, on a clean site | **works.** A second sample item, KAN-3. In Rovo chat with the Try Both agent: "Write the brief for KAN-3. I expect it to take 1 h 30." It showed Please review with Start item, 90 minutes, KAN-3; after Confirm selected it answered "KAN-3 drew the way: We outline, Rovo fills it in." and asked for the outline instead of writing the brief (pictures 9 and 10 in `docs/pictures/entry/`) |
| The production log after the run | **works.** `forge logs -e production --since 1d` showed only the agent's one-line tool records (get-way-for-item, start-item) and no error lines |
| Remove the sample, again | **works.** Removed both sample items, KAN-2 (answered in the panel) and KAN-3 (drawn by the agent); the space's list then showed no work items |
| Not checked | A private window; someone else following the guide |

## Task 23b: the judges' guide by a brand-new account, 22 December 2026

A new Atlassian account the owner made and signed in (personal email domain), with no site of its own. I followed `docs/submission/ENTRY.md` "Guide for judges" in the browser pane at 1440 by 900. I built the app and wrote the guide, so this checks the steps on a fresh account, not whether a stranger understands them.

| Step | What happened | Time |
|---|---|---|
| Make a site | Atlassian's free Jira sign-up, suggested site name kept (`randomgymfreak`), Marketing, default space and statuses, no invites. Jira opened with KAN-1 to KAN-3 as Jira's own examples | about 1.5 min |
| 1. Install | **Snag:** the install page used the owner's account, which was also signed in, and listed only the owner's sites. After switching account it listed only `randomgymfreak`. Install showed "Installation successful" | about 35 s after Install |
| 2. Open the page | **Try Both** was in the space's tabs directly (not under More) at this width. Start screen shown, no Allow access asked | under 10 s |
| 3. Allow access | not asked | |
| 4. Sample | "Day 9. 17 of 40 briefs finished." with the sample banner; Play the next two weeks reached Day 21 in about 30 s | about 40 s |
| 5. Work item | Made **KAN-4** (not KAN-1, because of Jira's examples) with "Open KAN-4". **Which way** was closed, near the bottom of the right column below Development and Automation. Time asked first (1 h 30), drew "Rovo drafts, we fix it", Hand over to yourself, "After small fixes", 10 min: "Thank you. 40 of 41 briefs finished." | about 1.5 min |
| 6. Rovo | **Not possible: this site has no Rovo.** No Ask Rovo button, no Rovo in the app switcher. Community threads say Rovo cannot be turned on for organisations registered with a generic email domain, and a Codegeist builder reports "Rovo is disabled on this site" on a test site (developer community topic 105117, 21 December, unanswered). On the Codegeist 2026 forum (topic 45901) the contest manager wrote that judges reviewing Rovo entries will have test sites with Rovo turned on, and asked that testing instructions say what the app needs | |
| 7. Remove | Leaving and coming back kept the sample where it was (40 of 41). Remove the sample went back to the start screen; the KAN list showed only KAN-1 to KAN-3 | under 10 s |

From opening the install link to the clean-up: about 7 minutes, with a person who knew the screens; someone reading for the first time will take longer. The guide was changed for the account switch, the tab, KAN-4, where Which way sits, and step 6 needing Rovo.

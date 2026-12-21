# Progress

## Now

Phase 0, task 2: first deploy and the ten checks. Seven of ten done (see `docs/VERIFIED.md`). Waiting for the owner on three: dark mode (check 4), MCP (check 6), a second account (check 8). The throwaway code lives on branch `phase0-checks` until those are done.

Phase 1 merged into main on 21 December (owner: "Merge and start"). Phase 2 (the panel) passed gate 2 and was merged into main on 21 December (owner: "merge and start phase 3"). Phase 3 (the page) on branch `phase3-page`: tasks 12 to 16 done; gate 3 next (fresh review, deploy to development, two-browser check on the real site, then merge). On 22 December the owner added `System Design Rules/` (a universal playbook and web design rules) and asked for it to be followed, with visual references from its section 2.2: see `docs/REFERENCE_RESEARCH.md`. The owner is asleep and asked for steady work without questions (21 Dec, late): every call made meanwhile is under Decisions.

Test site: https://one-atlas-j1w7o.atlassian.net (free demo site, made with `forge site provision` on 21 December 2026, active, expires 21 March 2027).
Code: https://github.com/varad-oss/try-both (private).

## Done

| Task | Proof |
|---|---|
| 2. (in part) App registered in Developer Space "Try Both", deployed to development, installed on the test site | `docs/VERIFIED.md`: checks 1, 2, 3, 5, 7, 9, 10 pass; 4 partly |
| 9. What the panel shows (`src/core/panel.ts`, `src/service/panel.ts`, `src/service/guesses.ts`) | `npx vitest run test/core/panel.test.ts test/service/panel.test.ts`: 25 passed, seen failing first. Across a piece's whole life, nobody but its maker gets its way in the panel view. A first draw without a guess counts as skipped |
| 10. Forge behind the ports, and the resolver (`src/ports/forge-store.ts`, `src/ports/forge-jira.ts`, `src/entry/*`, `src/index.ts`) | 189 tests pass. On the real site, twenty draws sent at once got places 0 to 19, each once (`docs/VERIFIED.md`, Task 10). A guard test plays twelve pieces through the resolver for eight people and checks nobody but a maker gets a way, the seed, lots or guesses |
| 11. The panel on a work item (`src/panel/*`), in part | Seen on the real site in dark mode, as the owner's account: guess, before you start, drawing (busy), your way, handing over with the clock's suggestion, refused hand-over to yourself with the choices kept, the unusual-time question, another way, cancel, done (cancelled), left out, put back, and the link to the page. Pictures in `docs/pictures/panel/`. **Not yet seen:** waiting, the next person, done after an answer, someone else's, over, after the decision; light mode; the keyboard. They need a second account |
| 12. What the page shows (`src/core/page.ts`, `src/core/summary.ts`) | `testView` and `checkLines`, test first: every line of "How sure is this?" in its good and careful version, nothing personal in the view, the engine's words untouched, guess totals only after the end. The pure part of the summary moved from `service/results.ts` to `core/summary.ts` so core does not import service; the summary now also keeps the open list and each piece's clock minutes. 217 tests pass |
| 13. Frame of the page (`ui/`, `src/core/functions.ts`, `listTests`, `getTest`) | Server: `listTests` (rows with the kept sentence, and what the person may do) and `getTest` (the view as that person: own guess, count of guesses, rights, coverage from two JQL counts). Page: tabs, list, one test opening at once, first visit, loading ("Starting up…" after 3 s), error with Try again, dark through Jira's marker. Build: one classic script and one style file, 73 KB compressed, and the build fails above 120 KB (seen failing with a 10 KB limit). Playwright: 36 checks pass, every `?show=` at 390, 900 and 1280 px with its sentence, no console errors, no sideways scrolling, axe clean. Looked at by eye in light, dark and the first visit. 239 unit tests pass |
| Gate 3 on the site | Page seen on the real site as two people: a phase 2 test opens again, a test planned and started from the page, guess, draw, hand-over and answer; the page followed a draw in about 7 s. Details in `docs/VERIFIED.md` |
| Review of phase 3 | A fresh reviewer read `main...phase3-page`: no breach of the hard rules found in code. Fixed, each with a browser test seen failing first (`test/ui/review.spec.ts`, 8 checks): every action used to blank the page and drop focus (now a quiet refresh keeps it in place); a refused start made one more draft per try; a test just started did not open while Forge's listing lagged; What works here lacked the "Show on new …" switch; "See it with a sample team" did nothing (hidden until phase 4); an average at the right end lost its label (seen on the real site); closing the stop question lost focus; changing the work type dropped typed words. Also: a kept summary from phase 2 broke its test page on the real site (summaries now carry a shape number and old ones are rebuilt, unit test first); a failed read said "Couldn't save that" (now "Couldn't load this. Nothing is lost.", unit test first); the size error is linked to its radios; the form keeps a local copy only after someone types; drafts are not offered to people who may not plan; a fixed sort order for drafts; unused code removed. 271 unit and 79 browser checks pass |
| 16. Watching, deciding, remembering (`ui/src/live.ts`, `screens/TestPage.tsx`, `screens/WhatWorks.tsx`, `parts/Decide.tsx`, `Expected.tsx`, `Sure.tsx`, `Slots.tsx`, `copy.ts`) | `follow` test first (4 tests): every 10 s while visible, never while hidden, full load only when the number moves, 20 s then 40 s after failures, back to 10 s after a success, stops when told. Core test first: the engine's leader travels with its reading; R16's line after an admin's early stop, and none when the engine offered the stop. Playwright, 14 checks: stop with the question inside the page (Escape closes it), a non-admin sees no stop, deciding, the panel switch, changing the choice, draw more asks first, where the time went, what everyone expected, guessing then seeing only a count, Copy result gives the engine's words (read back from the clipboard), the page keeps up with new answers (a real bug found by this test and fixed: the first load kept putting the old view back), "Couldn't check for news. Showing 14:12.", a test with nothing drawn, What works here with the six-month note and Test again, axe clean at 390, 900 and 1280 px. Seen by eye next to pictures 1, 2, 5 and 8. 269 unit and 71 browser checks pass. **Not yet:** the two-browser check on the real site (gate 3) |
| 15. Planning a test (`ui/src/screens/NewTest.tsx`, `ui/src/parts/PanelPreview.tsx`, `plan.ts`, `Field.tsx`, `getDraft`) | Server: `getDraft` gives a draft back only to people who may plan and only while it is a draft; each list row carries its work type. Pure helpers test first: words from the work type, the team's pace (too few under 4 in 4 weeks), weeks per size from the engine's `weeksFor` and `AHEAD`, the AI hint, the four starting points. Playwright, 12 checks: keyboard alone from an empty form to a saved draft; the error list at the top takes focus and each line opens its field; typed text survives a failed save and a reload; odd names (`"Fast" & <b>loose</b>`, `🚀 Rovo`, a 42-letter word) show as typed with no sideways scroll; the AI hint; too-rare work; a planner who is not an admin sees why and can save a draft; starting a second test for the same work offers to open the first; a saved draft opens with every field in place; a starting point picked over typed ways can be undone; axe clean at 390 and 1280 px. Seen by eye next to picture 4 in light at 1280 px, dark at 390 px, and with errors. 258 unit and 57 browser checks pass |
| 14. The lanes (`ui/src/parts/Lanes.tsx`, `axis.ts`, `lanes.css`) | Axis by the plan's rule (16/15 of the longest, at most six steps, cut when one of ten or more is over three times the next), test first. Plain HTML and CSS. Hover and keyboard focus show a stick's facts; each lane is one tab stop and the arrow keys move between its sticks. The table below holds the same numbers (checked stick by stick). Titles only after the end, read as the viewer, "A brief you can't open" otherwise. Seen next to pictures 1 and 2: same sentences, averages and counts. Picture baselines kept for running, finished and dark. 45 browser checks and 251 unit tests pass |
| Two-person run (task 11) | With a second account (Varad Test) on the site: hand-over to a real second person passed the can-open check and posted the @mention comment; the next person answered in light mode and saw "Thank you. 1 of 24 tasks finished." with no way shown; both accounts then saw state 7; someone else's piece hid the way and offered "I have taken this over", which then showed the way to the new maker. Found: items of a deleted test kept an empty panel. Fixed (test first): deleting a test now takes the item property off each drawn item. 195 tests pass |
| Review of phase 2 | A fresh reviewer read `main...phase2-panel`: no Critical. Fixed, each with a test that failed first: who can open an item now asks `user/viewissue/search` and checks the named person; a hand-over whose comment failed says "Handed over. The comment could not be added, so tell Asha yourself."; taking a piece over counts as having seen a way; a saved change reads as saved when the summary fails to rebuild afterwards. In the panel, without an automated test (there is no UI Kit test set-up): a second quick tap is ignored, and after a refusal the panel reads the item again. 194 tests pass |
| Review of phase 1 | `test/service/review-fixes.test.ts`: 4 tests, each seen failing first. Fixed: a second start after the last lot put the panel back; writes landing after a stop moved the result; a kind that should go could stay in the app property; deleting a running test could leave records. Whole suite 133 passed, 8 runs in a row |
| 8. From pieces to the answer (`src/core/settle.ts`, `src/service/results.ts`, `scripts/story.ts`) | `npx vitest run test/core/settle.test.ts test/service/results.test.ts`: 23 passed. Every one of the sample's 11 check steps comes out of the services with the engine's words, letter for letter. `npx tsx scripts/story.ts` prints the sample's story |
| 7. The life of a piece (`src/service/life.ts`, `src/core/time.ts`) | `npx vitest run test/core/time.test.ts test/service/life.test.ts`: 16 passed, seen failing first. The hand-over comment names neither way nor its instruction. Work drawn at 17:00 and handed over at 07:00 gets no clock suggestion |
| 6. The draw, leave out, put back (`src/service/pieces.ts`) | `npx vitest run test/service/draw.test.ts`: 14 passed. Hammer (`test/service/hammer.test.ts`): 3,000 rounds of 36 draws at once, and 1,000 rounds with draws dying after 0 to 4 writes, all pass. Starting the walk at the count instead made both fail at once; put back |
| 5. Plan and start a test (`src/service/tests.ts`, `src/core/words.ts`) | `npx vitest run test/service/tests.test.ts`: 11 passed, 40 runs in a row. The rough store found a race: two tests could start for one kind when the first was half-way through its start. Fixed: only an ended or deleted test gives its claim up |
| 4. Store and Jira ports, memory store, fake Jira, test world (`test/helpers.ts`) | `npx vitest run test/ports test/world.test.ts`: 12 passed, seen failing first. Fake store follows Forge's limits (key 500, format, 240 KiB) read on 21 December |
| 3. Model and input checks (`src/core/model.ts`) | `npx vitest run test/core/model.test.ts`: 19 passed, seen failing first (module missing). Types clean |
| 1. Repository with a working engine | `npx vitest run`: 33 passed. `npx tsc --noEmit`: clean. `speakFrom: 4` made 5 tests fail; put back. `src/engine` equals `reference/engine` apart from import paths (checked with diff) |

## Open

- Task 2: manifest, deploy, install, the ten checks of document 06, `docs/VERIFIED.md`.
- Phase 1 (tasks 3 to 8) can go on while the site is not ready.
- The owner's week by hand with a coin (document 08). Reminded on 21 December.
- A second person on the test site (see below).

## Answers from the owner (21 December 2026)

- Atlassian account: yes. Test site: Claude makes a free one with `forge site provision`. Done: one-atlas-j1w7o.
- Second person: asked what it is for; explained. Not named yet.
- Codegeist 2026 deadline: **not aimed for.** Quality first, even past the deadline.
- Code: a private GitHub repository. Done: varad-oss/try-both.

## Proposals waiting for the owner

None. Both earlier proposals were accepted on 21 December ("yes to both") and are built (see Decisions).

## Decisions taken

- Gate 3, rule 3 by the letter: while a test runs, the person who answered a piece can find its stick by the fixing time they typed and so learn that piece's way. Kept, as a known limit: the answer was given blind, and holding facts back or batching sticks would still leak through the tails. For the owner to weigh; the alternative is a page that shows no sticks until the end.
- Gate 3: `axis().cut` stays although the page does not read it; it is the plan's tested interface, and the page already lets a long stick run off the edge with its time written there (doc 02).

- Task 16: What works here shows the engine's sentence word for word ("“We outline, Rovo fills it in” is probably quicker for the team, about 9 in 10 sure."), not picture 5's shortened rewording ("Probably quicker, about 9 in 10 sure. About 20% less time over 39 briefs."). Rule 4: no screen rewords a result.
- Task 16: each decision says "Decided on 23 November." without the decider's name (picture 5 says "Asha decided"). A name needs a user lookup for every row, and the page names nobody so far. For the owner, if the name matters.
- Task 16: the small line above each decision is the test's question; picture 5 shows a topic ("Campaign briefs") the app does not keep.
- Task 16: the slots strip is drawn from counts in a fixed order (finished, missing, being worked on, still to draw), so no slot stands for a particular piece.
- Task 16: guessing on the page sits in "What did everyone expect?", as doc 02 says. Only counts show until the end.
- Task 16: choosing is not asked twice, since it can be changed at any time; drawing more asks first, because it opens the test again. When the engine names no way, both "Use …" buttons are offered quietly and "Let people choose" is the main one.
- Task 16: "Draw more" offers the test's own size (24, 40 or 80), else 40; What works here offers it instead of "Test again" when the kept verdict named no way (too early, too close, not safe).
- Task 16: Copy result copies the question, the engine's sentence and line, R16's line if any, and "How sure is this?", all unchanged.
- Task 16: the sample test now ends on the day of its last answer (23 November, as picture 2), not the day after. Lane baselines renewed after looking at them.

- Owner, 22 December 2026: "Don't stop at gate 3, merge it, move on with next phases… keep working till the entire project is completed end to end." And: "i'm explicitly approving forge deploy -e production right now for future use case as well." So each gate is passed by Claude (all tests, a fresh review, a check on the development site), then merged into main; production is deployed only after those checks. Accepting Atlassian terms or billing stays with the owner.
- Task 15: the owner's System Design Rules were read (22 Dec) and followed where they fit a page inside Jira. The pictures and doc 02 stay the design; where a reference disagreed, the picture won and the reason is in `docs/REFERENCE_RESEARCH.md`. The 2.2 galleries (Minimal Gallery, SiteInspire) fit a marketing site more than a work screen, so they set tone only; Refero needs an account and was not usable.
- Task 15: from GOV.UK's error summary and Atlassian's form guidance: a list of what needs a look stands at the top after a failed save, takes focus, and links each line to its field, with the field's name in front of the same words that stand beside the field. The cursor starts in the first question. The buttons are disabled only while a save is under way, against a double save.
- Task 15: the size of 40 is chosen already, against GOV.UK's advice not to pre-select: the engine names 40 the default and picture 4 shows it chosen.
- Task 15: the four starting points sit in question 3, above the two ways they fill in. Picking one after typing offers Undo. Picture 4 has no place for them; doc 02 asks for them.
- Task 15: "What to call one and several" comes from the work type's name (brief, briefs; story, stories) with a link to change the words, so the form keeps the four questions of the picture.
- Task 15: typed text is kept in the frame's session storage until the save succeeds. Nothing personal leaves the page by this.
- Task 15: the test page now always has "All tests" at the top, also when a lone test opens by itself; without it there was no way to plan a second test. The three lane picture baselines were renewed for that line only (checked by eye).
- Task 15: when a start is refused because the work is already being tested, the page offers "Open it" for that test, found in the list the page already holds.

- Task 14: the pure axis file is `ui/src/parts/axis.ts`, not `lanes.ts` as the plan says: on a Mac `lanes.ts` and `Lanes.tsx` are the same name to the import resolver.
- Task 14: each lane is one tab stop; the arrow keys, Home and End move between its sticks. Forty tab stops per page would bury everything below the lanes.
- Task 14: once a test has ended (and in the sample) sticks are in order of finishing, so the summary now keeps when each finished piece was answered (`answeredAt`, never sent). Doc 02's line on stick order now says so, with proposal 1's order while running. New sticks grow into place only in the sample: while a test runs, a growing stick would point at the newest piece.
- Task 14: `getTest` adds `titles` (read as the viewer, items they may not open left out) only once the test has ended or for the sample.
- Task 14: the picture and the plan disagree on the axis of picture 1 (the picture ends at 5 h, the rule gives 4 h 48). The plan's rule is used, as doc 02 says the words win.

- Task 13, packages: added `react-dom` (runtime) and `@types/react-dom`, `@playwright/test`, `@axe-core/playwright` (development). The build plan names them (tech stack and global constraints), so no question was asked. Playwright drives the Chrome already on the machine (`channel: 'chrome'`); no browser is downloaded.
- Task 13: `npm audit` reports a high-severity issue in `prosemirror-view`, pulled in by `@forge/react` (the panel's UI Kit). Try Both has no rich-text editor and the fix would downgrade `@forge/react` to 10.x, so nothing was changed. For the review in task 20.
- Task 13: `listTests` also returns what the person may do (`may`), so the first visit knows whether to offer "Plan a test". Its listing of `in:` keys and `getTest`'s listing of `guess:` keys only fill the screen; they decide nothing.
- Task 13: coverage is two JQL counts as the person: items of the kind finished (status category Done) since the start and up to the end, and of those, the ones whose IDs drew a way (`id in (…)`, 100 IDs per count). Leaves out the line when nothing of the kind is finished.
- Task 13: when a project has exactly one test and it has started, the Tests tab opens it at once (as in picture 1); otherwise it lists them, newest first, with a link back.
- Task 13: the copied tokens add one selector, `html[data-color-mode="dark"]`, because Jira marks dark mode that way; the two time colours would otherwise stay light in dark Jira.
- Task 13: the fake bridge builds its views from the sample file through the real engine (`test/sample/sample-at.ts`), at the point of picture 1 (34 drawn, 31 finished, 2 open, 1 missing: the same sentence word for word). Task 17 moves the sample into `src/`.

- Proposal 1 (accepted): while a test runs the page shows an open piece's key only to its maker, and sticks sorted by length, not by finishing order. The UI must not animate a single new stick while a test runs (task 14/16). Known small risk left: a watcher who sees a lane count rise and, at the same moment, one item move to Done in Jira could still guess that item's way. Batching lane updates would close it but make the page feel stale; not done. For the phase 3 review.
- Proposal 2 (accepted): "How sure is this?" gains a line about items left out before their draw: "No brief was left out before its draw." / "2 briefs were left out before their draw." (good) / careful when at least 3 and more than 1 in 10 of drawn plus left out: "12 briefs were left out before their draw. If people chose which ones, the ways may have had different work." Each leave-out writes `out:{testId}:{issueId}`; putting back deletes it; the summary counts them with a prefix listing, which only feeds that sentence and decides nothing.

- Task 12: the line about one deciding piece shows only when a way is named; with no way named it would say nothing useful. Several pieces done another way read "3 briefs were done another way. They still count for the way they drew." (doc 01 gives only the one-piece wording). The coverage line is left out when Jira could not count. The deciding piece is named as "…rests on one brief, MKT-12." once the test has ended.

- Owner, 21 Dec 2026: chips and small links in the panel become standard UI Kit buttons, so focus can move to the next step. The check items TB-5 to TB-24 and TB-30 were deleted from the test site.

- Phase 2 review, not fixed: an item whose test was deleted shows nothing, even when a new test covers its kind. Such an item is older than any new test, so it could never enter one.
- Phase 2 review, deferred minors: `done.mine`, `tip.finished` and `tip.endedAt` are unused by the panel; "See where the test stands" opens the page but not the test itself (phase 3); state 7's "Add fixing time" link is missing (needs a service to change an answer); a failed `getPanel` on the server says "Couldn't save that"; casts `as Way` / `as Use` in the resolver and panel rely on the services' own checks; "Yes, 10 h" in the unusual-time question has no ready check if the person picker is cleared; `list()` stops silently at 50 pages.

- The Forge adapters live in their own files, `src/ports/forge-store.ts` and `src/ports/forge-jira.ts`, not in `store.ts` and `jira.ts` as the plan says, so the fakes and their tests never load Forge.
- Until the page is built (phase 3), page functions that change a test return the public test record, not yet the `TestView` of document 03.
- The five agent actions are wired to one plain answer, "Try Both is still being built. This tool will work soon.", so the agent and MCP modules stay installed for check 6. Phase 4 replaces it.
- The hand-over comment starts with a mention of the next person, then "this brief is ready for you. …". Their name is the mention.

- Panel state 9 shows the engine's final sentence word for word, not the picture's "about 20% less time", which would reword it (product rule 4). To show the owner at gate 2.
- The time chips for fixing are 5, 10, 15, 30, 45 min, 1 h, 2 h, 4 h, as document 02 says in its text; the picture shows the making chips.

- Phase 1 rulings (full list in the phase 1 report, 21 December):
  - Each way needs a short instruction. The names for one piece and several pieces ("brief", "briefs") are up to 30 characters. A label is at most 255 characters.
  - A kind's claim held by a test that is still a draft counts as in the way. Only an ended or deleted test gives its claim up.
  - The draw returns the piece to whoever asks. The views (tasks 9, 12) must hide the way from everyone but the maker. Tasks 9 and 10 must add a guard test that no answer from the server holds the seed, the coming lots, or another person's way while a test runs.
  - The resolver (task 10) must rebuild the summary after every change that succeeds.
  - Cancel only before hand-over. Taking a piece over keeps its place and way. Only the person who gave an answer may correct it. A hand-over needs a next person who can open the item.
  - A stopped test counts pieces still open at the end as missing only if they were already late. Nothing dated after the end counts.
  - After a test is deleted, its items keep their issue property: tasks 10 and 11 must handle a panel whose test is gone.
- Deferred small points from the review: concurrent writes to one piece can drop a field; put back does not compare before deleting; two rebuilds can write the same rev; an emoji counts as two characters; the work type name comes from the input; editing a draft that holds a claim; three wordings. Pick up in tasks 9 to 11.

- Runtime `nodejs26.x` (Atlassian's recommendation today), not `nodejs24.x` from the reference manifest.
- `tsconfig.json` has no `noEmit`, because Forge's bundler reads it; type checks run `npx tsc --noEmit`. Output would go to `build/` (ignored).
- Development packages added: `vite` (page build, named in the plan's stack), `@types/react@18` (matches React 18 that `@forge/react` uses). Runtime packages: `@forge/api`, `@forge/kvs`, `@forge/resolver`, `@forge/react`, `@forge/bridge`, `react`, all allowed by the plan.
- Test space on the site: "Try Both checks", key TB, team-managed, made by Claude for the checks.
- From check 2: the store's refusal code is `KEY_CONFLICT`. From check 4: open our own items with `router.navigate`, not `router.open`.

- The blueprint arrived as a zip; unpacked into `try-both/`, which is the repository.
- Machine: macOS 27.2.1 arm64, Node 26.15.1 (upgraded by the owner from 26.11.0, below the 26.12.1 floor), npm 11.21.3, Forge CLI 16.2.0, git 2.55.
- `package.json` uses `"type": "module"`. TypeScript options as in task 1, plus `noUnusedLocals` and `noUnusedParameters` (the rule "no unused code").

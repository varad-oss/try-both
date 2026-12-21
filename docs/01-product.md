# 01. The product

**Try Both.** Does AI really help your team? Stop guessing. Try both ways on your own work, and see which one costs less time.

Working name. One web search found no product using it. Search the trademark registers before launch.

## The problem

Teams change how they work all the time, most of all with AI. They then judge the change by feeling, and the feeling is often wrong.

| What was found | Who and when | Source |
|---|---|---|
| 85% of knowledge workers use AI at work. 89% of executives say it makes work faster. 6% can show a clear return, and 58% say they don't know how to measure one | Atlassian, State of Teams 2026: 12,035 workers, 173 executives | S1 |
| In marketing, 94% use AI. 3% of marketing heads are certain that it pays off across the company | Same survey, 1,012 marketing people and 65 marketing executives | S22 |
| Developers expected AI to save 24% of their time. They took 19% longer, and afterwards still believed they had saved 20% | METR, 246 real tasks, 2025 | S2 |
| Half of workers say cleaning up after AI takes longer than doing the work themselves | Reported from the same survey | S23 |
| Almost 40% of the time AI saves is lost again to rework | Workday, 3,200 people | S3 |
| Reviewers were 22% less likely to catch flaws in drafts polished by AI | Atlassian Teamwork Lab | S4 |

The last three point at the blind spot: **the person who makes the thing feels the saving, and the next person pays for it.** Nobody adds the two together.

The only known cure is a fair comparison: let chance decide which way each piece of work is done, then count all the time. Experts recommend it and tell teams to flip coins, write scripts or hire a statistician (S5). A Jira user asked for it in 2017 and got no accepted answer (S6). I found no product that does it.

## The idea

1. Pick one kind of work the team does often, and two ways of doing it.
2. Each new piece of work draws its way by lot.
3. Count the whole cost: the maker's time plus the time the next person spends fixing it.
4. The app says which way costs less, how sure it is, and shows that way on new work.

## Who it is for

| Person | What they want | What they do |
|---|---|---|
| **Test owner**: leads a business team (marketing, HR, finance, support, legal) that uses Jira | To know whether a new way of working pays off | Plans the test, starts it, decides at the end |
| **Maker**: does the work | To get on with it | Taps the expected time, follows the way drawn, taps the time spent |
| **Next person**: receives the work | To have it usable | Answers one question. Is not told which way was used |
| **Anyone in the project** | To see what came out | Guesses first, then watches |
| **An AI assistant** the maker uses | To help in the right way | Asks which way this piece drew, and follows it |

Good first uses: campaign briefs, customer replies, job ads, meeting notes, product descriptions, contract summaries, invoice checks. Short, frequent, similar pieces. Not long projects.

## Words we use

Use these words everywhere: screens, agent, code, documents.

| Word | Meaning | Never say |
|---|---|---|
| Test | One question, two ways, a planned number of pieces | Experiment, trial, study |
| Way | One of the two ways of working. Has a short name and an instruction | Variant, arm, treatment, A/B |
| Piece | One Jira work item in a test. On screen it has its own name: brief, reply, job ad | Subject, sample, unit |
| Draw | The app picks the way by lot when the maker starts | Randomise, assign |
| Making, fixing | The maker's time; the next person's time | Cycle time, rework rate |
| Hand over | The maker is done and names the next person | Submit, transition |
| Leave out | Taking a piece out **before** the draw. Harmless | Exclude |
| Done another way | The maker did not follow the way drawn. The piece still counts for the way it drew | Non-compliant |
| Missing | Drawn, but nobody ever finished the count | Lost, dropout |
| About 9 in 10 sure | How sure the app is | Significant, confidence, p-value, proven |

## Four rules that make it fair

They are the product. Never trade them for convenience.

1. **The maker says how long it should take before the draw.** It lets the app compare like with like. In simulated teams it turned 81 right answers in 100 into 92 (document 04).
2. **Once a piece has drawn its way, it counts for that way, whatever happens.** If bad pieces may quietly disappear, the wrong way wins. In simulated teams where 15% of one way's pieces vanished, a way that was no better was named the better one in 57% of tests. Counting them as drawn: 18%, the same as chance. METR's second study was spoiled by a cousin of this problem: developers held back work they did not want to do without AI (S7). So every new item enters by itself, leaving one out is possible only before the draw and is counted, and two ways of using AI make a better test than with and without.
3. **The next person is not told which way it was,** until the test ends.
4. **Every number and every sentence about a result comes from the engine.** No screen, agent or assistant works anything out or rewords it.

## Journeys

### Plan a test
The owner opens **Try Both** in the project and presses **Plan a test**, or asks the Rovo agent. They write the question, choose a work type (and a label, if only some items count), describe the two ways, and choose 24, 40 or 80 pieces. The app looks at the last four weeks and says how long that will take. A preview shows what the team will see. **Start the test** is for project admins; anyone else can save a draft.

### Make something
Someone opens a new brief. The **Try Both** panel on the right asks, once per person and test, which way they think will win. Then: "How long should this one take, until it is ready to use?" One tap, then **Draw my way**. The way appears with its instruction. When the work is done: **Hand over**, time spent (suggested from the clock), who gets it next.

### Receive something
The next person gets a comment that mentions them. The panel asks: "Could you use it as it was?" **Yes, as it was**, **After small fixes** or **I had to redo it**. For the last two, one tap for the time. They are told that the way is hidden, and why.

### Watch
The **Try Both** page shows one sentence, such as "Leaning to “We outline, Rovo fills it in”, about 3 in 4 sure." Below it, every finished piece is a stick: solid for making, hatched for fixing. Anyone can see why the app is as sure as it is.

### Decide
When the last piece is in, the page shows the answer, where the time went and what everyone had expected. A project admin chooses: use this way, let people choose, or draw more. The choice goes to **What works here**, and new work shows it.

### Ask
In Rovo chat, or in an outside assistant through MCP: "Help me with MKT-31." The assistant asks Try Both first. If the piece drew "we outline", the assistant asks for the outline instead of writing a draft.

### First visit, also for judges
An empty project offers **See it with a sample team**: a made-up team halfway through a test, leaning the wrong way. **Play the next two weeks** drops in the remaining pieces and the answer turns round. **Try it on a work item** creates one labelled sample item, so one person can play both maker and next person.

## Requirements

Core comes first. Build in the order of document 07.

### Core

| # | Requirement | Accepted when |
|---|---|---|
| R1 | Plan, save, edit and delete a draft test: question, work type, optional label, two ways (name up to 40 characters, instruction up to 200), what one piece is called, size 24, 40 or 80 | A draft survives a reload. Empty or too long fields say what is wrong beside the field |
| R2 | Show the team's own pace: pieces created in the last 28 days, and the weeks each size will take | The count equals a Jira search for the same work. With fewer than 4 in 28 days it says "That is too few for a test. Pick work you do more often." |
| R3 | Start a test. Project admins only. One running test per project and work type | A second test for the same work type cannot start, and says which one is in the way |
| R4 | The panel appears on every new item of that kind at once, and on no other item | New item: there on first open. Older item, other type, other project: not there |
| R5 | Ask the expected time first, then draw. Two people or two tabs never get two draws for one item | Ten draws fired at the same moment for one item give one way. Forty items give exactly the planned lots, in order, none twice |
| R6 | Leave a piece out before the draw, with a reason. It takes no lot | The next item still gets the next lot |
| R7 | After the draw, only "I will do it another way", with a reason. The piece goes on and still counts for the way it drew | The result has it under the drawn way. The count of such pieces shows on the page |
| R8 | Hand over: time spent, next person, optional comment that mentions them. The clock suggests the time when the draw was today and less than 4 hours ago | The comment never says or hints at the way |
| R9 | The next person answers in at most three taps. The maker cannot answer for their own piece, except in the sample | A maker who tries gets "Someone else has to answer this." |
| R10 | The way of a piece is sent to nobody but its maker until the test has ended. While it runs, the sticks on the page carry no title, key or ID | Read the raw answers as another person: no way next to an item, anywhere |
| R11 | The page shows the engine's sentence, detail and reason, the two lanes of sticks and the averages | All words equal the engine's output, letter for letter |
| R12 | The page follows along: changes by others appear within about 10 seconds | Two browsers, one answer, no reload |

### Trust

| # | Requirement | Accepted when |
|---|---|---|
| R13 | Everyone may guess once, before their first draw. Guesses stay hidden until the test ends; then only totals show | Raw responses hold no guess but your own |
| R14 | "How sure is this?" lists the checks in plain words: lots, hidden ways, missing pieces, done another way, one decisive piece, short times, coverage | Each line has a test for its good and its careful version (list below) |
| R15 | A piece with no answer after 7 days counts as missing for safety; after 14 days the test no longer waits for it | Works from the dates alone. No scheduled job |
| R16 | The test ends by itself when every planned lot is settled. Admins may stop it earlier, and the page then says so for good | "Stopped after 23 of 40, while it was ahead. Stopping early makes an answer look surer than it is." Not shown when the engine itself offered to stop |
| R17 | Decide: use one way, let people choose, or draw more. Shown on **What works here** and, if a way was chosen, on new items | Drawing more continues the same lots |
| R18 | Suggest a retest after six months | A note on **What works here** |
| R19 | Nobody's own results are shown to anyone | No name stands beside a time, anywhere. The list of pieces has no people in it |
| R20 | Very unusual times are checked: more than 8 times, or less than an eighth of, the expected time | "You expected 1 h. Is 10 h right?" with **Yes** and **Change it** |

### Reach

| # | Requirement | Accepted when |
|---|---|---|
| R21 | Sample team that needs no data, opens on day 9 and plays the rest | From the project page to the turning point in two clicks. Works with the network tab showing one call per play |
| R22 | "Try it on a work item": one real sample item, one person plays both roles, easy to remove | The sample label keeps it out of real tests. Removing leaves nothing behind |
| R23 | Rovo agent that plans a draft, says which way a piece drew, and explains a result | Document 05, 40 test questions |
| R24 | The same five tools for outside assistants through MCP | Document 05 |
| R25 | Copy a result as plain text | Pastes cleanly into an email or a page |

### Quality

| # | Requirement | Accepted when |
|---|---|---|
| R26 | Every screen has its empty, loading, error and no-permission state | Document 02 lists them. Each can be seen on purpose in development |
| R27 | Keyboard and screen reader work everywhere. Light and dark. Reduced motion | Document 08 |
| R28 | Page ready in under 2 seconds on a warm site; panel in under 1.5 | Measured, written down |
| R29 | Delete a test and everything belonging to it | Nothing with its ID is left in storage |

### The lines of "How sure is this?"

| Good | Careful |
|---|---|
| Every brief drew its way by lot, after its maker said how long it should take. | (always true) |
| The people who answered were not told which way it was. | (always true) |
| Every brief got an answer. | 1 brief never got an answer. That does not change who is ahead. (a way is named) / 1 brief never got an answer. (none is named) / 10 briefs never got an answer. That is why no way is named. (not safe to call) |
| Every brief was done the way it drew. | 1 brief was done another way. It still counts for the way it drew. Above a quarter: "Many were done another way, so the real difference may be bigger than it looks." |
| No single brief decides the answer. | The answer rests on one brief. Without it the app would be less sure. (its key is named once the test has ended) |
| (shown only when careful) | People typed less than the clock showed more often for "We outline" (7 of 12) than for "Rovo drafts" (2 of 11). Its times may be a little too kind. |
| 28 of the 30 briefs finished since the start went through the test. | Only 18 of the 30 briefs finished since the start went through the test. The rest may be different. (below 80%) |

The clock line needs at least 5 pieces per way where the clock is known, and a gap of 30 points or more in the share typed below 80% of the clock.

## Left out on purpose

| Idea | Why not |
|---|---|
| Sending more work to the way that is ahead | It sounded good in the first proposal. In fair simulations it saved 2 of 40 pieces from the worse way. Not worth the extra rules. Maybe later, for tests of 80 and more |
| More than two ways | Each extra way needs about half as many pieces again. One question at a time |
| A quality score | "Could you use it as it was?" is a fact about the next person. A score from 1 to 10 is an opinion |
| Results per person | It would turn a test of ways into a test of people, and people would stop being honest |
| "With AI" against "without AI" as the default | People refuse the half they dislike. Possible, with a warning |
| Money | Licence and hourly costs are guesses. Time is counted |
| Reading the content of the work | Not needed, and it keeps privacy simple |

## What success looks like

| Measure | Target for the first real team |
|---|---|
| Pieces drawn that get an answer | 80% or more |
| Taps per piece, maker and next person together | 8 or fewer |
| Pieces done another way | Under 10% |
| The owner decides something because of the result | Yes |
| People were surprised | Ask. A test that surprises nobody was not needed |

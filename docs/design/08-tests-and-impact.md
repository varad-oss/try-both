# 08. Tests, and proof that it helps

## Five layers of tests

| Layer | What | How fast | When |
|---|---|---|---|
| Engine | 33 tests, copied | 2 s | Every change |
| Rules and use cases | Tasks 3 to 9, 12, 16, 17, 18, against fakes | Seconds | Every change |
| The hammer | Draws fired at the same moment, functions dying | 10 s | Every change to the draw |
| Screens | Playwright on every `?show=`, with axe | A minute | Before every commit to `ui/` |
| A real site | The table below | By hand | At every gate |

## By hand, on a real site

Write date, who, and what was seen into `docs/checks/verified.md`.

| # | Do | See |
|---|---|---|
| 1 | Plan, start, draw, hand over and answer, as three people | R1 to R11 |
| 2 | Two people draw the same item at the same moment | One way, one maker |
| 3 | Look at the network answers as the next person, before answering | No way in them |
| 4 | Keyboard only, from the empty page to a decision | Focus always visible, nothing unreachable |
| 5 | Screen reader (VoiceOver or NVDA): panel and page | Every stick reachable as a table row; the sentence is announced when it changes, politely |
| 6 | Dark mode, 200% zoom, reduced motion, a window 900 px wide | Nothing cut off, nothing moves |
| 7 | A person who has never opened the app | Allow access appears, then the app. Never "no permission" |
| 8 | A person who can see the project but not edit | Sees everything, gets no dead buttons |
| 9 | No network for a minute | "Couldn't check for news." The last view stays. Nothing typed is lost |
| 10 | The sample, from first visit to removal | Nothing left behind |
| 11 | Page and panel, ten openings each, warm | Median under 2 s and 1.5 s |
| 12 | A brand-new site | First opening timed; the waiting sentence appears |

## First, by hand: one week, no software

**The owner can do this while the first phases are being built.** It tests the one thing no code can: whether people will follow a lot.

1. Choose one small thing you and three or four friends repeat, at least ten times in a week. Summaries of lectures or articles, applications, posts, replies.
2. Write down two ways of doing it, one line each.
3. Everyone writes down which way they expect to be quicker, fixing included.
4. Before each piece: write the expected minutes **first**, then toss a coin.
5. Write the minutes spent. Pass it to someone else, who notes "used it as it was", "small fixes" or "redid it", and their minutes. Don't tell them which way it was.
6. Put the rows into a small file and run them through the engine:

```ts
judge(rows, [], { names: { A: '…', B: '…' }, one: 'summary', many: 'summaries', planned: rows.length, closed: true })
```

**Stop and rethink** if people do not follow the coin, if nobody wants to know the answer, or if writing down the minutes annoys them more than once or twice.

## Then: a real team

Two to three weeks, one team of three to eight people who use Jira, 24 or 40 pieces. Not your own project team if you can avoid it.

| Before | During | After |
|---|---|---|
| Ask which way they expect to win, and how sure they are | Watch, don't help. Note every question they ask | Ask: did it surprise you? What will you do now? Would you run another? |
| Agree that you may quote them | Count: pieces answered, pieces done another way, taps, reminders needed | Save the result page and the decision |

Targets are in document 01, "What success looks like". Publish the result whatever it is. "Too close to call" is a good story too, if the team stops arguing.

## Which numbers we may use

Nobody may claim a number that is not in this table, with its source beside it.

| Claim | Where it comes from | How to say it |
|---|---|---|
| 85% use AI; 89% of executives say faster, 6% are sure of a return | S1 | "In Atlassian's own survey" |
| In marketing: 94% use AI, 3% of heads are certain it pays off | S22 | Same. Fits our example, campaign briefs |
| Half say cleaning up after AI takes longer than doing it themselves | S23 | Read the original report before using it. I saw an extract |
| Expected 24% faster, took 19% longer | S2 | "16 experienced developers, early 2025". METR says it describes that moment only |
| When it says 9 in 10, it is right about 93 times in 100 | Simulation | "On made-up teams" |
| Same result as METR's | M4 | "Our engine gives +19% on METR's published data, the figure they report" |
| A forecast before the draw lifts right answers from 81 to 92 in 100 | Simulation | "On made-up teams, 40 pieces, a true saving of 30%" |
| Anything about a real team | The team's own page | With their permission |

Never: "proves", "guarantees", "saves 20%" as a general promise, or the sample team's numbers as if they were real.

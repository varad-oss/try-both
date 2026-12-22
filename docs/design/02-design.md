# 02. Design

The pictures are in `reference/screens/`. Open `screens.html` in a browser to see them live, with text you can copy and CSS you can reuse. The numbers in them come from the sample team through the real engine. Match them closely. Where a picture and the words here disagree, the words win.

| Picture | Shows |
|---|---|
| `1-test-running.png` | The main page, 31 of 40 finished |
| `2-test-finished.png` | The answer, the decision, where the time went, what everyone expected |
| `3-work-item-panel.png` | The nine states of the panel on a work item |
| `4-new-test.png` | Planning a test, with a live preview |
| `5-what-works-here.png` | Decisions so far |
| `6-first-visit.png` | An empty project |
| `7-sample-team.png` | The sample team on day 9, leaning the wrong way |
| `8-test-running-dark.png` | Dark mode |

## Five principles

1. **Position says which way. Colour says whose time.** The two ways are two lanes. Solid ink is the maker's time, hatched brick is the next person's. Colour never means "way A" or "way B", and never means good or bad. This one picture carries the whole product: a short stick with a long hatched tail is work that felt quick and was not.
2. **One sentence leads.** It is the largest thing on the page. Everything below it explains it.
3. **Never look surer than the sentence.** No medals, no green ticks on a winner, no confetti, no score. A careful answer is a good answer.
4. **One question at a time in the panel.** Someone opening a brief wants to work, not to fill in a form.
5. **At home in Jira.** Jira's font, controls, spacing and dark mode. Only the two time colours are ours.

## Tokens

`reference/screens/tokens.css` holds all of them. In Jira, call `view.theme.enable()`, so that Atlassian's own `--ds-…` variables set surfaces, text, borders and dark mode. The fallbacks keep the drawings and local development right.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--making` | `#25476a` | `#8fb9e3` | Solid part of a stick |
| `--fixing` | `#cf4f16` | `#ff9b66` | Hatched part, always with a pattern as well |

Type: five sizes and no more. Sentence 28 px, heading 20, strong 14, body 14, small 12. Every text pair was checked at 4.5 to 1 or better, every graphic at 3 to 1 or better.

## The lanes

- One lane per way, the first way on top. While a test runs, sticks are sorted by length, shortest on top, so the newest cannot be told apart (owner, 21 December 2026). Once it has ended, and in the sample, in order of finishing, oldest on top. 7 px high, 4 px apart. With 80 pieces: 5 px and 2 px.
- One shared time axis from 0, in hours. It ends just after the longest stick. If one of ten or more sticks is over three times as long as the next one, cut the axis and let that stick run off the edge with its time written at the end.
- The average line is the engine's corrected average, labelled "average 1 h 40". It is not the mean of the drawn sticks. The legend says so.
- Hovering over or focusing on a stick shows making, fixing, expected time and "used as it was", "small fixes" or "redone". **Titles come only when the test has ended,** because a title in a lane tells which way a piece drew. Until then: "You will see which brief is which when the test ends." Titles are read as the viewer; without access it says "A brief you can't open". The sample shows titles from the start.
- For screen readers, the lanes are followed by a real table with the same facts ("See every brief and the numbers").
- **When a piece arrives:** the solid part grows from the left, then the hatched part, then the average line slides. 350 ms each. The sentence cross-fades if it changed. With reduced motion, everything is simply there.

## Screens and their states

| Screen | Loading | Empty | Careful or error |
|---|---|---|---|
| Tests | Page frame at once, then "Starting up. The first time on a new site can take up to a minute." after 3 s | `6-first-visit.png` | "Couldn't load your tests. Nothing is lost." **Try again** |
| One test. Someone who has not guessed yet sees the question and the two ways as buttons where the picture says "8 of you guessed" | Title from the list at once, lanes as two quiet empty rows | "No brief has drawn its way yet. New ones will show the panel as soon as someone creates them." | "Couldn't check for news. Showing 14:12." Keeps the last good view |
| New test | Work types load in the field | Too few pieces: "That is too few for a test. Pick work you do more often." | Another test in the way: "“Brief” is already being tested: Should we …? One test at a time for each kind of work." **Open it** |
| What works here | Rows as quiet lines | "Nothing decided yet. When a test ends, its answer lands here." | As above |
| Panel | Nothing but the title for the first second, then a spinner | Not shown at all on items outside a test | "Couldn't save that. Your tap is still here." **Try again** |

No permission: a viewer sees everything but the buttons they can't use. Where a button is missing for a reason, say it once: "Only project admins can start a test. Save it as a draft and ask one of them."

**Allow access.** The first time a person uses the app, Atlassian asks for consent. Let that request through untouched (document 06). Never show it as an error.

## The panel, state by state

The panel is about 300 px wide. Every state has one main action.

| # | State | Who sees it | Main action | Small link |
|---|---|---|---|---|
| 1 | Your first piece in this test: guess | Anyone who has not guessed, before their first draw | The two ways as buttons | Skip |
| 2 | Before you start | Anyone who can edit the item | Expected time, then **Draw my way** | Leave this one out |
| 3 | Your way | The maker | **Hand over** | I will do it another way; This one was cancelled |
| 4 | Handing over | The maker | Time, next person, **Hand over to Asha** | Don't add a comment |
| 5 | Waiting | The maker, and anyone else | None | Maker: Change my time. Others: I used it instead of Asha |
| 6 | The next person | The person named, or someone who used it instead | **Send my answer** | None |
| 7 | Done. Once the test has ended, it adds "This one drew: …" | Everyone | None | Next person: Add fixing time. All: See where the test stands |
| 8 | Someone else's | Everyone but the maker, before hand-over | None | I have taken this over |
| 9 | After the decision | Everyone, on new items | None | See the test |

More states without a picture:

- **Left out:** "This brief was left out of the test: too urgent." Link: "Put it back in", until someone has drawn.
- **Another way:** state 3 stays, with one line added: "You are doing this one another way. It still counts for the way it drew. That keeps the test fair."
- **Test over while you work:** "The test has ended. You can stop counting." Then state 9 if a way was chosen.
- **Sample item:** a line on top, "Sample. You can play both roles."

**Minutes.** Eight chips from 15 min to 4 h, and **Other**, which opens a number with "min" or "h". For fixing, the chips start at 5 min: 5, 10, 15, 30, 45 min, 1 h, 2 h, 4 h. The suggested chip is chosen already; the clock's own number stands below it.

**The label on the closed panel** (a lozenge): Draw, Yours, Waiting, Your answer, Done. No label when there is nothing to do.

## Words on screen

- Plain verbs, sentence case, short sentences. Say "you". No exclamation marks, no em dashes, no jokes about mistakes.
- A button says what happens: **Draw my way**, **Hand over to Asha**, **Send my answer**, **Start the test**. The same thing keeps its name from button to message.
- Never use: winner, loser, proven, significant, experiment, variant, randomise, compliance.
- Never guess someone's gender. "One answer from Asha completes this brief."
- Use the team's own word for a piece everywhere: brief, briefs.
- Times: "45 min", "1 h 30", "2 h". The engine's `minutes()` does this.
- Percentages in steps of five. The engine does this too. Never add digits.

## Set-up helpers

Four starting points fill in the form:

| Button | First way | Second way |
|---|---|---|
| Two ways of using Rovo | Rovo drafts, we fix it | We outline, Rovo fills it in |
| With and without a checklist | With the checklist | From memory |
| One reviewer or two | One reviewer | Two reviewers |
| Start from nothing | | |

If someone writes "without AI", "no AI" or "by hand" into a way, show the hint from the picture: "Two ways of using AI work better than “with” against “without”. People avoid the half they dislike, and that spoils a test." It is advice. They can go on.

## What to avoid

- Cards in a grid, big numbers with small labels, gradients, shadows on everything.
- Blue for one way and orange for the other.
- Pie charts, gauges, speedometers.
- A dashboard. This is one answer with its reasons.
- Anything that makes the app look like a survey.

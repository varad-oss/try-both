# 09. The video and the entry

For Codegeist 2026, or for any other place where you show the app. Rules read on 19 and 20 December 2026 (S20). Read them again before you submit.

## What the judges ask

Five criteria, 20% each. Ties are broken in this order.

| Criterion | Our answer | Where they see it |
|---|---|---|
| Technology | A draw that survives many hands at once (proved on the real store in Task 10). A tested engine with published honesty checks. The way never leaves the server | Panel, repository, "How sure is this?" |
| Design | One sentence, two lanes, two colours. The panel asks one thing at a time | The first ten seconds |
| Impact | 94% of marketers use AI, 3% of marketing heads are certain it pays off (S22). We show one marketing team how to find out | The answer and the decision |
| Idea | A fair comparison of two ways of working, inside the tool where the work is. Assistants obey the lot | The assistant holding back |
| Presentation | A turn in the story: the early answer is wrong | Minute two |

**Category:** Apps for Business Teams. **Bonus:** enter Best Agents and Best app with Atlassian MCP. An entry can win one category prize and one bonus.

## The video

Under 5 minutes; aim for 3:50. Public on YouTube, English, captions checked by a person. Everything shown is the real app. The sample team is called a sample, aloud and on screen.

| Time | Picture | Voice |
|---|---|---|
| 0:00 | Four people tap a guess: "Which way will be quicker?" | Ask any team if AI makes them faster. Nearly everyone says yes. Ask them to show it, and almost nobody can. |
| 0:18 | One stick. The solid part grows, stops. Then the hatched part grows, and grows | Here is why. The person who makes a thing feels the time they saved. The next person pays it back, fixing. Nobody adds the two together. |
| 0:36 | The name, then the "New test" page | Try Both does. Pick one kind of work, and two ways of doing it. |
| 0:50 | The form fills in: briefs, two ways of using Rovo, 40 pieces, about three weeks | Every new brief draws its way by lot. So nobody can pick the easy ones for their favourite. |
| 1:10 | A brief in Jira. Tap "1 h 30". Draw. "We outline, Rovo fills it in" | Ravi says how long it should take, before the draw. Then he gets his way, and gets on with it. |
| 1:35 | Hand over. Asha's notification. "Could you use it as it was?" | Asha gets the brief. One question. She isn't told which way it was, so her answer is fair. |
| 1:58 | The sample team, day 9: "Leaning to ‘Rovo drafts, we fix it’" | This is our sample team after nine days. Letting Rovo draft looks quicker. Most teams would stop here. |
| 2:12 | Play. Sticks drop in. The hatched tails pile up in the first lane. The average lines cross. The sentence changes | Keep counting. The drafts are quick to make, and slow to fix. The answer turns round. |
| 2:38 | The final sentence, then the guesses | Outlining first takes about 20% less time, about 9 in 10 sure. Six of eight had expected the opposite. |
| 2:52 | An assistant outside Jira. "Write the brief for MKT-31." It asks for the time, draws, then asks for the outline | Assistants join in. This one could have written the whole brief. The lot said "we outline", so it asks for the outline. |
| 3:18 | "How sure is this?", then the table of words and hits | We checked its honesty on 8,000 made-up teams. When it says 9 in 10, it was right 93 times in 100. And on METR's real study it gives METR's own result. |
| 3:36 | "What works here", with three decisions | Every answer stays. New work shows the way that works here. |
| 3:46 | Two lanes, the name | Stop guessing. Try both. |

Before recording: real names agreed, no other company's logos in the picture (browser bar, phone, notifications), no music you have no licence for.

## The entry, drafted

**Title:** Try Both
**Tagline:** Does AI really help your team? Try both ways on your own work, and see which one costs less time.

**What inspired us.** In Atlassian's own survey, 89% of executives say AI makes people faster, and 6% can show a return. We think we know why. The maker feels the time saved. The next person pays it back, fixing. Nobody adds the two together.

**What it does.** A team picks one kind of work in Jira and two ways of doing it, such as "Rovo drafts, we fix it" and "We outline, Rovo fills it in". Each new piece draws its way by lot. Try Both counts the maker's time and the next person's fixing time, and gives one honest sentence: which way costs the team less, and how sure it is. The winning way then shows on new work. Assistants follow the lot too: ask Rovo, or any assistant connected through MCP, for help with a piece, and it first looks up which way this one drew.

**What makes it fair.** The expected time comes before the draw. Once a piece has drawn, it counts for that way, whatever happens. The next person is not told the way. And the app is allowed to say "too early to say".

**How we built it.** One Forge app, Jira only, no outside servers. A Custom UI page, a UI Kit panel, a Rovo agent with a skill, five tools through `rovo:mcp`, and Forge's key-value store. The comparison engine is plain TypeScript. *(Add what you really did, and the numbers from verified.md.)*

**What was hard.** *(Candidates: a way that is usually quick but sometimes a disaster; people quietly dropping the pieces that go badly; two people drawing at once.)*

**What we learned.** *(From the by-hand week and the real team. Nothing made up.)*

**What's next.** Fair roll-outs: when a team introduces a new tool, let the lot decide who starts first, and the roll-out itself becomes the test.

**AI tools used.** *(The form asks. List every one: for planning, code, pictures, voice.)*

### Bonus texts, under 150 words each

**Best Agents.** Most agents answer questions about an app. Ours has to follow a rule when that is inconvenient. Ask it to write a brief that drew "we outline", and it asks for your outline, though it could write the whole thing. It never calculates or rounds, and never makes an answer sound surer than it is: results come from tested code, word for word. Its skill teaches other assistants the same habits.

**Best app with Atlassian MCP.** A comparison is worth nothing if half of the work happens in an assistant that does not know about it. Five tools let any assistant ask "which way for this one?", draw the way with the person's own forecast, and read results. The rules hold outside too: no assistant can see a hidden way, start a test or answer for the next person.

## Guide for judges

Put this in the entry, with pictures. Test it on someone who did not build the app (Task 23).

1. Open the install link and choose your site. *(Note who may install, from Task 23.)*
2. Open any Jira project, then **Try Both** in its tabs. It may be under **More**. The first opening on a new site can take up to a minute.
3. Press **Allow access** when Atlassian asks. That lets the app read Jira as you.
4. **See it with a sample team**, then **Play the next two weeks**. This is the heart of it: one minute.
5. **Try it on a work item.** Open the item it creates. The panel is on the right; open it if it is closed. Play both roles.
6. In Rovo chat, choose the agent **Try Both** and ask: "Help me with" and the item's key.
7. Optional, for MCP: how to turn the tools on, and the address. Use the app once first.
8. **Remove the sample** cleans up.

## Checklist

**Rules**
- [ ] Everyone of legal age, one representative named, all have accepted the rules
- [ ] New app, made in the contest period. App ID in the form
- [ ] English throughout. Every AI tool and library listed, with licences
- [ ] Trademark registers searched for "Try Both"
- [ ] Category and bonus prizes chosen, with their texts

**App**
- [ ] Live version deployed, sharing on, licensing off, installed from the link on a clean site
- [ ] Sample works for someone without admin rights
- [ ] `app.rovo` in the manifest
- [ ] No errors in the log during a full run. No keys in code, history or pictures
- [ ] Everything in the video can be done by a judge

**Page**
- [ ] First sentence says what it does. Pictures in the order of the story
- [ ] Every number is in document 08, "Which numbers we may use"
- [ ] Limits said openly: minutes are typed by people; small teams find big differences only
- [ ] Looked at on a phone

**After submitting**
- [ ] Deploy nothing until the results are out
- [ ] Once a week: install from the link, run the sample

## Inspiration

In Atlassian's own survey, 89% of executives say AI makes their people faster, but only 6% are sure they're getting a return. In marketing it's starker: 94% use AI, and 3% of marketing heads are certain it pays off.

We think we know where that gap comes from. Take a campaign brief. Rovo drafts it in two minutes, and whoever made it feels the time they saved. Then it goes to the next person, who spends an hour fixing it. That hour is real, but nobody connects it back to the shortcut. Teams count the saving, miss the cost, and end up arguing from gut feeling.

There's evidence this happens even to careful people. In METR's 2025 study, developers expected AI to save them 24% of their time. They actually took 19% longer, and afterwards still believed they'd saved 20%.

We wanted a way for an ordinary team to find out for themselves, on their own work, without a data scientist.

## What it does

A team picks one kind of work in Jira and two ways of doing it, such as **"Rovo drafts, we fix it"** and **"We outline, Rovo fills it in"**. From then on:

1. **The time comes first.** When someone starts a new piece, they say how long it should take, before they know which way they'll get.
2. **Then the lot.** Each new piece draws its way at random, so nobody can hand the easy ones to their favourite.
3. **Only the maker sees the way.** The next person isn't told which way was used. They answer one question: could they use it as it was, and how long did fixing take?
4. **One plain sentence.** Try Both adds the making time and the fixing time, and says which way costs the team less and how sure it is, for example: *"We outline, Rovo fills it in" is probably quicker for the team, about 9 in 10 sure.* It's also allowed to say "too early to say" or "too close to call".

Assistants follow the lot too. Ask the **Try Both agent in Rovo** to write a brief that drew "we outline", and it asks for your outline first, even though it could write the whole thing. Through **Atlassian's MCP server**, any outside assistant gets the same five tools (get the way for an item, start an item, get a result, list what works, plan a test) under the same rule: nobody sees a hidden way.

A **sample team** with made-up numbers shows the whole thing in a minute. At day 9 it leans the wrong way, then it turns round. That's exactly why you keep counting.

**Try it.** [Install Try Both on your Jira site](https://developer.atlassian.com/console/install/fed3e1ab-8d65-4dac-b289-bf86857bd72a?signature=AYABeBhaVEZUrOeQIfELyeDUADMAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucB2YKVmKwjG%2BFGpQxjcz6mVgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDAzeP9pzST5r7mm%2FRgIBEIA7l1WgmN%2FoOgtV%2BLOYt7aAVippcrcRPO23rYMQddyI3fOLi%2Fv4dQZAaVi0wSVHiytxOzhfcAUDwUMahXYAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgH1iZg5t7qtk7ILwF3nZCz2AAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMa9RduWvOxY%2BKJEifAgEQgDviaZhYicx2TXfI6%2FY%2FObM9a6QqW4NGK6RzOcU704nXwiIIlWRSwIgcA%2F444iMbDBi4L5%2FXfM3wDfuSbAAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAbZ8zGERrBG8fAELUwd1s0EAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAy0OsxFSI4IL2qEzjUCARCAOwsqHNO81HLAJU9kCCXoTiIWyLj56PybTj5%2FhP9v77nVg2jHtmpAcUsCHDYlCh%2FygKOVUiwdYtMOu4tiAgAAAAAMAAAQAAAAAAAAAAAAAAAAAFPnbWR7KkoJwumL5XtkvAn%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADLtJqkNl45FG6WLa8WwMzYzpRjgwbgJD5u6cTG49HrfM1Fk8xHhl3OVS0PqXfWHKFUonBang0r7rRHdKLSlnA38%2B3Y%3D&product=jira) (short link: https://tinyurl.com/2c37fj8r). Then open the **Try Both** tab in any space and press **See it with a sample team**. It takes about a minute.

## How we built it

It's one Forge app, Jira only, with no outside servers and no outside addresses:

- a **Custom UI page** in each space, to plan tests and read results;
- a **UI Kit panel** on each work item, for the forecast, the draw, the hand-over and the next person's answer;
- a **Rovo agent** with a skill, plus a **`rovo:mcp`** module exposing five tools that Rovo and MCP assistants share;
- the **Forge key-value store**, always read by known keys and never queried to decide anything.

**The engine** is about 600 lines of plain TypeScript, with no Forge and no dependencies. The lots come from a seeded generator, so a test always draws the same way, and the analysis has no randomness at all: the same pieces always give the same answer, in any order. It models the log of each piece's total time against the maker's own forecast:

$$
\log\frac{T_i}{F_i} \;=\; \alpha + \beta\log F_i + w_{k(i)} + m_{p(i)} + \varepsilon_i,
\qquad \varepsilon_i \sim \mathcal{N}\!\left(0,\;\sigma_{k(i)}^{2}\right)
$$

Here $T_i$ is making plus fixing time, $F_i$ is the forecast, $w_k$ is the way, $m_p$ is the maker (used only when more than one person makes pieces, and held close to zero unless the data says otherwise), and each way gets its own spread $\sigma_k$. It compares **average** time, not typical time. On a log scale the average is

$$
\mathbb{E}[T] \propto e^{\,w_k + \sigma_k^2/2}
$$

so a way that's usually quick but now and then causes a four-hour redo gets charged for the redo. The engine weighs every plausible combination of spreads and adds up

$$
P\big(\text{way B costs less than way A} \mid \text{data}\big),
$$

which the app turns into words that promise a little *less* than the maths: "about 3 in 4", "about 9 in 10" and so on.

**Are the words honest?** We ran it on 8,000 made-up teams of eight kinds, including teams with rare disasters, teams learning as they go, and everyone speeding up mid-test. When it said "about 9 in 10", it was right **93 times in 100**. On METR's published data of 246 real tasks, it gives METR's own result: AI changed the average time by **+19%**.

We built it with Claude Code, test first: **323 unit tests and 99 browser checks**, with axe accessibility checks on every screen of the page in light, dark, keyboard and 400% zoom (the Jira panel was checked by eye on a real site).

## Challenges we ran into

- **Two people drawing at the same moment.** A lot is only fair if no piece can steal another's place, and Forge's store has no transactions. Each draw claims its place with a write that fails if the place is taken, then walks on. A test store that delays and drops writes found a real race before any site did. Now 3,000 rounds of 36 simultaneous draws, and 1,000 rounds with draws dying halfway, all keep the lot intact. On a real site, twenty draws sent at once got twenty different places.
- **Hiding one fact from everyone.** The panel, the page, Rovo, MCP, comments and logs all had to agree that a piece's way stays hidden from everyone but its maker until the test ends. Every answer is built field by field, never by sending a stored record, and a guard test plays a whole test through checking every response.
- **An agent that wants to help too much.** In our first run of forty hard questions, the agent claimed it had saved a test plan when no tool had run, linked a page that doesn't exist, and reworded a result. We fixed its instructions so results are repeated word for word. In the second run it passed every question about a hidden way.
- **People type the minutes.** No maths can undo shaded numbers, so the app suggests a time from the clock, takes the next person's minutes separately, and warns when typed times fall short of the clock more often for one way.

## Accomplishments that we're proud of

- **The sample's early answer is wrong, and the app shows it turning round** instead of hiding it. "Too early to say" is treated as a real answer.
- On a Jira site that had never seen the app, **the Rovo agent followed the lot without being reminded**: it drew the way first, then asked for the outline.
- **A brand-new Atlassian account, on a brand-new site, followed our judges' guide from install to a finished piece in about seven minutes.** Through Atlassian's MCP server, an outside assistant got the same answers as the page, including the sample team, which it calls made up before giving any number.
- **No number about a result is written by hand or by an AI.** Every sentence on screen comes from one tested engine, and the agent is told to repeat it word for word.
- A security review with Atlassian's Forge rules, the FSRT scanner and a secrets scan of the whole history found nothing. The whole month of building and testing used about 0.1% of Forge's free compute.

## What we learned

- **An honest sentence needs fewer words than a dashboard.** Most of the design work was taking things away.
- **Hiding one fact is harder than showing many.** Every surface, including the agent, had to be checked one by one.
- **Agents follow written rules well when the rule comes with its reason,** and fail where a rule leaves a gap. The forty questions found each gap.
- **Averages, not typical values.** Our first engine compared typical times and missed the occasional disaster. A simulation caught it before any user did.

## What's next for Try Both

- **Fair roll-outs:** when a team brings in a new tool, let the lot decide who starts first, so the roll-out itself becomes the test.
- **Larger tests that learn as they go,** giving more work to the way that's ahead.
- **A view across spaces for admins,** so what one team learns can help the next.
- **A first real team finishing a test.** The sample is made up, and we say so. The next step is real results.

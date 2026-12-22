# 03. Architecture

One Forge app, in Jira only. No server of ours, no outside calls, no scheduled jobs, no queues. Everything is computed when someone looks or taps.

## Modules

The full module plan is `reference/manifest.yml`. It passes Atlassian's own validator.

| Module | What it is | Why this one |
|---|---|---|
| `jira:projectPage` | The Try Both page. Custom UI, React | The lanes and their motion cannot be drawn in UI Kit |
| `jira:issueContext` | The panel on a work item. UI Kit | Loads fast, looks native, needs no build of its own |
| `rovo:agent`, `rovo:skill`, five `action`s | Planning and asking in Rovo chat | Document 05 |
| `rovo:mcp` | The same five actions for outside assistants | Document 05 |

Permissions, five and no more: `storage:app`, `read:jira-work`, `write:jira-work`, `read:jira-user`, `write:app-data:jira`. Adding one later makes every installer approve again, so ask the owner before you touch this list.

### How the panel appears at once

Jira events can take up to three minutes to arrive (S9). That is too slow for someone who creates a brief and starts. So there is no trigger. Instead the panel has a display condition with two halves:

1. **A running test covers this kind of item.** The app keeps a small copy of the running tests in an app property, and the condition is a Jira expression over it:
   `{ "kinds": [{ "p": 10001, "t": 10042, "l": "", "s": 1762041600000 }] }` with `p` project ID, `t` work type ID, `l` label or empty, `s` start in milliseconds. Numbers, not text.
2. **This item has drawn already.** At the draw, the app sets the issue property `try-both` to `{ "in": 1 }`. It keeps the panel on drawn items after the test is full or over. **It never holds the way.**

When the last lot is drawn, the app takes the test out of `kinds`, so new items stay quiet. When a way is chosen, it goes back in with the time of the decision, so new items show the tip.

Other apps use both halves (S10). Nobody I read says they checked the expression on a live site. **Prove it first** (document 06, check 1).

## Code

```
manifest.yml
src/
  engine/        copied from reference/engine. Knows nothing about Jira
  core/          pure rules and all words. Imports only engine
    model.ts       types below, and checks on every input
    time.ts        late, missing, closed, suggested minutes, unusual times
    settle.ts      pieces + answers + now -> rows, missing, open, closed
    panel.ts       what the panel shows, for whom
    page.ts        what the page shows; the lines of "How sure is this?"
    words.ts       every sentence that does not come from the engine
  ports/         what the outside world must offer, and the two versions of each
    store.ts       interface Store        + kvsStore     + memoryStore (tests)
    jira.ts        interface Jira         + forgeJira    + fakeJira (tests)
  service/       the use cases. Take a context, return plain data
    context.ts     Ctx: store, jira, who is asking, now(), random()
    tests.ts       draft, start, stop, decide, draw more, test again, delete
    pieces.ts      draw, leave out, another way, hand over, cancel, take over, answer
    results.ts     rebuild and read the summary
    guesses.ts
    sample.ts
  entry/         thin. Checks who is asking, calls a service, returns
    resolver.ts    functions for page and panel
    actions.ts     the five actions
    label.ts       the lozenge on the closed panel
  panel/         UI Kit screens
ui/              Custom UI source: React + Vite -> static/app
agent/prompts/agent.txt
agent/skills/which-way/SKILL.md
test/            mirrors src
```

Rules: `core` and `engine` never import Forge. `entry` holds no rules. A file over 300 lines is doing too much.

## Data

Everything is in Forge's key-value store, in the customer's own site.

```ts
type Way = 'A' | 'B';
type TestStatus = 'draft' | 'running' | 'ended';

interface Test {
  id: string;                    // 't' + 12 random letters and digits
  projectId: string;
  workType: { id: string; name: string };
  label: string;                 // '' = every item of the type
  question: string;              // 5 to 160 characters
  one: string; many: string;     // "brief", "briefs"
  ways: Record<Way, { name: string; how: string }>;
  planned: number;               // 24, 40 or 80, plus what "draw more" adds
  status: TestStatus;
  seed: string;                  // 32 random letters and digits. NEVER leaves the server
  createdBy: string; createdAt: number;
  startedAt?: number;
  resumedAt?: number;            // set by "draw more"; only items created after it may enter
  ended?: { at: number; how: 'complete' | 'stopped' | 'sure'; finished: number };
  decision?: { choice: Way | 'free'; by: string; at: number; showOnNew: boolean };
  sample?: true;
}

interface Piece {                // written by the maker
  n: number;                     // 0-based place in the lots
  issueId: string; issueKey: string;
  way: Way;
  maker: string;                 // account ID
  expected: number;              // minutes
  drawnAt: number;
  otherWay?: string;             // the reason
  cancelled?: number;            // when
  handed?: { at: number; minutes: number; clock: number | null; to: string };
}

interface Answer {               // written by the next person
  by: string; at: number;
  use: 'asis' | 'fixed' | 'redone';
  minutes: number;               // 0 when 'asis'
}
```

| Key | Holds | Written |
|---|---|---|
| `test:{testId}` | `Test` | By admins |
| `kinds` | The running tests and chosen ways, as in the app property, each with its test ID. Opening a test's page puts its entry back if it is missing | When a test starts, fills up, ends or is decided |
| `in:{projectId}:{testId}` | `{ status, question, at }` for lists | With the test |
| `kind:{projectId}:{workTypeId}` | Test ID. The claim that only one test runs for this kind | **Only if the key is free** |
| `tip:{projectId}:{workTypeId}` | Test ID whose chosen way new items show. Cleared when a new test for this kind starts | With the decision |
| `piece:{testId}:{nnnn}` | `Piece`. `nnnn` is the place in the lots | First time **only if the key is free**, then by its maker |
| `answer:{testId}:{nnnn}` | `Answer` | First time **only if the key is free**, then by the same person |
| `item:{issueId}` | `{ testId, n }`, or `{ testId, out: { reason, by, at } }` | First time **only if the key is free** |
| `guess:{testId}:{accountId}` | `{ way, at }` or `{ skipped: true }` | Once |
| `sum:{testId}` | The finished view: judgement, sticks, counts, `rev` | After every change |
| `rev:{testId}` | `rev` alone, a few bytes. The only thing polling reads | With `sum` |
| `sample:{projectId}` | How far the sample has been played, and the visitor's own pieces | |

"Only if the key is free" is `kvs.set(key, value, { keyPolicy: 'FAIL_IF_EXISTS' })`. The refusal carries the code `KEY_ALREADY_EXISTS`.

**One writer per record.** The maker writes the piece, the next person writes the answer. They never overwrite each other.

**Reading all pieces:** the places are known, so read `piece:…:0000` upward in groups of 25 with `kvs.batchGet` until a group has a gap. Do not use `query()` for anything that decides something: for custom entities the documentation says a query may lag behind (S11), and it makes no promise for plain keys.

## The draw

The heart of the app. It must survive double taps, two tabs, two people and a function that dies half-way.

```mermaid
flowchart TD
  T[Maker taps 'Draw my way'] --> A{item key free?}
  A -->|taken, with a place| R[Return that piece. No new draw]
  A -->|taken, no place yet| L
  A -->|free: now ours| L[Read the places from 0 up to the first empty one]
  L --> O{this item among them?}
  O -->|yes| W
  O -->|no| P{write the first empty place: key free?}
  P -->|taken by this item| W
  P -->|taken by another item| N[Next place]
  N --> P
  P -->|written| W[Write the place into the item key]
  W --> I[Set the issue property, as the app]
  I --> S[Rebuild the summary] --> D[Show the way]
  P -->|no place left| X[Give the item key back. 'All 40 briefs have been drawn.']
```

**Three rules make it safe. Break none of them.**

1. **Start at the first empty place you saw, never at the number of places you counted.** A group read is not one moment: place 6 can look filled while place 5 still looks empty. Counting then skips a place, and one item can end up with two draws. In my trial version that happened; with this rule it did not, in 12,000 rounds of 36 draws at the same moment and 2,000 rounds with functions dying at random.
2. **When a place is taken, look whose it is.** If it is this item's, the draw is done.
3. **A place never becomes free again** while the test exists.

Then a second person, a second tab or a retry after a crash simply finds the piece, or finishes the draw. No locks, no waiting.

- The way of place `n` is `drawLots(test.seed, test.planned)[n]`. Nothing else decides it.
- Whoever writes the place is the maker.
- If setting the issue property fails, the draw still counts. Try again on the next panel visit.
- After the last place, take the kind out of the app property.

## Closed, late, missing

Pure functions of the dates, so no job has to run:

| Word | Rule |
|---|---|
| Open | Drawn, not cancelled, no answer |
| Late | Open for more than 7 days |
| Missing (goes to `judge`) | Cancelled, or late |
| Settled | Answered, cancelled, or open for more than 14 days |
| The test is over | Stopped, or all planned places drawn and settled |

`settle(test, pieces, answers, now)` returns `{ rows, missing, open, closed }`. `judge(rows, missing, words)` does the rest. An answer that comes late still counts until the test is over. When a visit finds that the test is over, the server writes `ended` once and keeps the final summary.

## Functions

Page and panel call the server through one resolver. Who is asking, the project and the item come from Forge's own context, never from what the browser sends. Every function then reads the item or the rights **as that person** and checks what they may do. `getRev` is the one exception: it runs every ten seconds, so it only checks that the test belongs to the project in the context.

| From the page | Who may | Returns |
|---|---|---|
| `listTests` | Can see the project | Title, status, sentence of each |
| `getTest(testId)` | Can see the project | `TestView` |
| `getRev(testId)` | Can see the project | A number |
| `workTypes()`, `countRecent(workTypeId, label)` | Can see the project | Names; count of the last 28 days |
| `saveDraft(draft)` | Can create items | The draft, or errors by field |
| `startTest`, `stopTest`, `decide`, `drawMore`, `showOnNew`, `deleteTest` | Project admin | The new `TestView` |
| `testAgain(testId)` | Can create items | A new draft |
| `guess(testId, way or null)` | Can see the project | Done |
| `openSample`, `playSample`, `trySampleItem`, `removeSample` | Can see the project; the last two need to create or delete items | `TestView`, or the frames to play |

| From the panel | Who may | Returns |
|---|---|---|
| `getPanel()` | Can see the item | `PanelView` for this person |
| `guess(way or null)` | Can see the item | `PanelView` |
| `leaveOut(reason)`, `putBack()`, `draw(expected)` | Can edit the item | `PanelView` |
| `anotherWay(reason)`, `handOver(minutes, to, comment)`, `changeTime(minutes)`, `cancel()` | The maker | `PanelView` |
| `takeOver()` | Can edit the item, before hand-over | `PanelView` |
| `answer(use, minutes)` | Anyone but the maker, after hand-over | `PanelView` |

Every answer is either `{ ok: true, data }` or `{ ok: false, say }` with a plain sentence from `words.ts`.

### What never leaves the server

The seed. Coming lots. The way of a piece, except to its maker, until the test is over. Other people's guesses. Account IDs next to times. Build `PanelView` and `TestView` field by field from an allow-list; never send a stored record as it is.

```ts
interface TestView {
  test: { id; question; one; many; ways; planned; status; startedAt?; ended?; decision?; sample? };
  may: { manage: boolean; create: boolean };
  reading: { sentence; detail; why; verdict; canStop; final };   // word for word from judge()
  lanes: Record<Way, { asIs: number; count: number; average: number; making: number; fixing: number; sticks: Stick[] }>;
  progress: { finished: number; open: number; missing: number; toDraw: number };
  checks: { good: boolean; text: string }[];
  guesses: { mine: Way | 'skipped' | null; count: number; totals?: Record<Way, number> };   // totals only when over
  open: { issueKey: string; since: number; waitingFor: 'maker' | 'next' }[];
  rev: number;
}
interface Stick { expected: number; making: number; fixing: number; use: 'asis' | 'fixed' | 'redone'; issueId?: string }   // issueId only when the test is over, or in the sample
```

A stick stands in a lane, so a stick with a name would give the way away. That is why sticks are nameless while the test runs, and why "the answer rests on one brief" does not say which. Someone who remembers their own minutes may still recognise their own piece after answering. That is accepted: their answer is given.

## Reading and writing Jira

| Need | Call | As |
|---|---|---|
| Item: project, type, labels, created | `GET /rest/api/3/issue/{id}?fields=project,issuetype,labels,created,status` | The person |
| Titles for the sticks | `POST /rest/api/3/issue/bulkfetch`, up to 100 at once | The person |
| What may they do | `GET /rest/api/3/mypermissions?projectId=…&permissions=BROWSE_PROJECTS,EDIT_ISSUES,CREATE_ISSUES,DELETE_ISSUES,ADMINISTER_PROJECTS` | The person |
| How many lately | `POST /rest/api/3/search/approximate-count` with a JQL search | The person |
| Work types of the project | `GET /rest/api/3/project/{id}?expand=issueTypes` | The person |
| Names and pictures | `GET /rest/api/3/user/bulk?accountId=…` | The person |
| Comment at hand-over, with a mention | `POST /rest/api/3/issue/{id}/comment` in Atlassian's document format | The person |
| Mark a drawn item | `PUT /rest/api/3/issue/{id}/properties/try-both` | The app |
| Copy of the running tests | `PUT /rest/forge/1/app/properties/try-both` | The app |
| Sample items | `POST /rest/api/3/issue`, `DELETE /rest/api/3/issue/{id}` | The person |

Write project and label into JQL only after checking them: IDs are digits; labels have no quotes or backslashes. Build paths with Forge's `route` template.

**Allow access.** The first call as a person throws `NEEDS_AUTHENTICATION_ERR` until they have consented. Let it pass through every `catch`. Forge then shows its own request.

## Staying up to date

- The page asks `getRev` every 10 seconds while its tab is visible, and reads the full view only when the number changed. After a failure it waits 20, then 40 seconds, and says so. After five minutes with nothing new it asks every 30 seconds, until the number moves (decided in task 21, to cut calls from pages left open).
- A rebuild that finds nothing new leaves the summary and the number alone and only writes `checked:{testId}`, the time it looked, so open pages do not reload for nothing and the next check waits another 2 minutes (task 21).
- The panel listens for `JIRA_ISSUE_CHANGED` and asks again when it opens.
- The summary is rebuilt after every change, and when a page opens and the summary was last built or checked more than 2 minutes ago. Two changes in the same instant may lose one for a moment; the next rebuild heals it.

**What it costs.** A page visit reads about 10 KB, a poll a few bytes, a rebuild about 20 KB for 40 pieces. Forge gives 100 MB of reads a month for free (S12), which is room for roughly 1,000 finished pieces a month with people watching. An estimate. Check the usage page after the first real test.

## Building the page

One classic script, because Forge runs the bundle as one (S13). Vite settings that a running app uses: output format `iife`, `inlineDynamicImports: true`, `base: './'`, no module preload, and a small plugin that puts a plain `<script src="./assets/app.js">` at the end of the body. React, and nothing else. Aim under 120 KB compressed.

`ui/src/bridge.ts` wraps `@forge/bridge`. In development it is swapped for a fake that serves the sample team, so every screen and state can be seen in a browser without deploying.

## When things go wrong

| What | The app does | People read |
|---|---|---|
| Two people draw at once | The second gets the first one's piece | "Ravi just started this one." |
| Function dies in the middle of a draw | The next visit finishes it (see the chart) | Nothing |
| Jira says no to an item | No guess | "You can't open this item." |
| Comment could not be added | The hand-over counts | "Handed over. The comment could not be added, so tell Asha yourself." |
| The next person cannot see the item | Checks with `GET /rest/api/3/user/viewissue/search` before handing over | "Asha can't open this item. Pick someone who can." |
| Storage or Jira is slow | One retry after a second | "Couldn't save that. Your tap is still here." |
| Work type was deleted | The test goes on with what it has | "This work type no longer exists, so no new briefs will enter." |
| Item moved to another project or type | It stays in the test | Nothing |
| Item deleted | Counts as missing once late | Nothing |
| The expression in the display condition fails | The panel still shows on drawn items; the page offers "Draw from here" for any item of that kind | Document 06, check 1 |

## Privacy and safety

- All data stays in the customer's Atlassian site. No outside address is declared. This should qualify for the "Runs on Atlassian" badge; check with the CLI.
- Stored about people: account IDs of makers, next persons and guessers, with times. Names are read when needed. Nobody's own results are shown to anyone.
- Not stored: titles, descriptions, comments, files.
- Text that people type (question, ways, reasons) is shown as plain text, never as HTML.
- Logs hold IDs and timings. No questions, no names, no minutes.
- Before a Marketplace listing: add Atlassian's personal-data reporting, which clears closed accounts.

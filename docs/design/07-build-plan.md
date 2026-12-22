# Try Both: build plan

> **For the agent who builds this.** Work through the tasks in order. Tick a step only after you have seen its result. If you have the superpowers plugin, use `superpowers:executing-plans`; if not, this file is enough.

**Goal:** A Jira app in which a team compares two ways of doing the same kind of work, by lot, counting the maker's time and the next person's fixing time, and gets one honest sentence as the answer.

**Architecture:** One Forge app in Jira. Pure rules (`engine`, `core`) know nothing about Forge. Use cases (`service`) talk to the outside through two small interfaces (`Store`, `Jira`), each with a fake for tests, and take the time as an argument. The panel is UI Kit; the page is one Custom UI bundle.

**Tech stack:** TypeScript (strict), Forge CLI 16.2.0 or later, `@forge/api`, `@forge/kvs`, `@forge/resolver`, `@forge/react`, `@forge/bridge`, React, Vite, Vitest, Playwright with axe.

**Spec:** documents 01 to 06 in this folder. They win over this plan. If you find a conflict, say so and ask.

## Global constraints

- Node 22.23.4+, 24.22.1+ or 26.12.1+.
- Permissions exactly: `storage:app`, `read:jira-work`, `write:jira-work`, `read:jira-user`, `write:app-data:jira`. No outside addresses.
- Runtime packages: `@forge/*`, `react`, `react-dom`. Ask before adding any other.
- `src/engine` is copied, not written. Change nothing in it except import paths.
- Every sentence about a result comes from `judge()`. No other file formats a chance, a percentage or a comparison.
- The seed, coming lots, and the way of a piece never leave the server, except the way to its maker, or to all once the test is over.
- No name next to a time.
- Words as in document 01, "Words we use", and document 02, "Words on screen". No em dashes.
- `NEEDS_AUTHENTICATION_ERR` passes through every `catch`.
- A draw is final. After it, a piece counts for the way it drew.

## Review focus

Five things people will run into that are easy to forget. Each has a test in the task named.

1. The same person has the item open in two tabs and draws in both: one way, the same in both (Task 6).
2. Work drawn yesterday evening and handed over this morning: no silly suggestion of 14 hours (Task 7).
3. A question or way name with quotes, emoji, `<b>` or a 40-letter word: shown as typed, nothing breaks (Task 15).
4. A hand-over or answer that arrives after the test was stopped: a kind sentence, and the result does not move (Task 7).
5. Someone who may not open some of the items: sticks stay, titles become "A brief you can't open" (Task 16).

## Where each requirement is built

| Requirements | Task | Requirements | Task |
|---|---|---|---|
| R1, R3 | 3, 5, 15 | R16, R17, R29 | 8, 16 |
| R2 | 10, 15 | R18 | 16 |
| R4 | 2, 5 | R19 | 9, 12, 21 |
| R5, R6 | 6 | R20 | 7, 11 |
| R7, R8, R9 | 7, 11 | R21, R22 | 17 |
| R10 | 9, 12, 18, 21 | R23, R24 | 18, 19 |
| R11 | 8, 12, 14, 16 | R25 | 16 |
| R12 | 16 | R26 | 13 |
| R13 | 9, 12, 16 | R27, R28 | 20 |
| R14, R15 | 8, 12 | | |

## Phase gates

Stop at the end of each phase. Show the owner what is listed, wait for their word, then go on.

| Phase | Tasks | The owner sees |
|---|---|---|
| 0 Ground | 1, 2 | `docs/checks/verified.md` with ten answers |
| 1 Rules | 3 to 8 | All tests green; a printed story of one test from draft to answer |
| 2 Panel | 9 to 11 | Two people play maker and next person on a real site |
| 3 Page | 12 to 16 | A real test, planned, running, finished and decided |
| 4 Sample | 17 | First visit to turning point in two clicks |
| 5 Assistants | 18, 19 | Rovo asks for the outline instead of writing a draft |
| 6 Quality | 20, 21 | Both audits, with what was fixed |
| 7 Real use and release | 22, 23, 24 | One real team's result; a clean install; the video |

---

## Phase 0: Ground

### Task 1: Repository with a working engine

**Files:** create `package.json`, `tsconfig.json`, `vitest.config.ts`, `.gitignore`, `src/engine/*` (copy), `test/engine/*` (copy), `test/sample/sample-team.json` (copy), `docs/progress.md`

**Interfaces:** Produces everything exported by `src/engine/index.ts`: `judge`, `analyse`, `read`, `drawLots`, `minutes`, `weeksFor`, `AHEAD`, `SIZES`, `RULES` and the types `Way`, `Finished`, `Missing`, `TestWords`, `Judgement`.

- [ ] Start a git repository. `.gitignore`: `node_modules`, `static/app`, `.env*`, `*.log`. Development packages: `typescript`, `vitest`, `tsx`, `@types/node`.
- [ ] Copy `reference/engine` to `src/engine` and `reference/tests` to `test/engine`; `reference/sample` to `test/sample`. Remove `.ts` from import paths in the copies, and point the tests to `../../src/engine/index` and `../sample/sample-team.json`.
- [ ] TypeScript: `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `moduleResolution: bundler`, `noEmit`, `jsx: react-jsx`.
- [ ] Run `npx vitest run`. Expected: 33 passed.
- [ ] Break one thing on purpose (`speakFrom: 4` in `read.ts`), see tests fail, put it back.
- [ ] Commit: `engine: copy the tested engine`.

### Task 2: First deploy and the ten checks

**Files:** create `manifest.yml`, `src/index.ts`, `src/panel.tsx`, a tiny `ui/`, `docs/checks/verified.md`

- [ ] The owner runs `forge login` and, if they have no site, `forge site provision`, in their own terminal.
- [ ] `forge register` (or `forge create` in an empty folder and bring its app ID over). Build the manifest from `reference/manifest.yml`, keep the app ID and runtime that Forge wrote, add the `app.rovo` block. Copy `reference/try-both.svg` to `static/icons/`. Work on a branch of throwaway code.
- [ ] `forge lint`. Expected: no errors. Then `forge deploy` and `forge install` on the owner's site.
- [ ] Do the ten checks of document 06, in order, with throwaway code. Write each into `docs/checks/verified.md`: date, steps, what happened, pass or fallback.
- [ ] If check 1 or 2 fails, stop and talk to the owner before going on.
- [ ] Keep only the manifest and `docs/checks/verified.md`. Drop the throwaway code. Commit: `platform: ten checks on a real site`.

---

## Phase 1: The rules

No Forge in this phase. Everything runs in milliseconds.

### Task 3: Model and input checks

**Files:** create `src/core/model.ts`, test `test/core/model.test.ts`

**Interfaces:** Produces the types `Test`, `Piece`, `Answer`, `Draft` (document 03) and:

```ts
type Checked<T> = { ok: true; value: T } | { ok: false; errors: Record<string, string> };
function checkDraft(input: unknown): Checked<Draft>;
function checkMinutes(input: unknown): Checked<number>;   // whole minutes, 1 to 6000
function newId(prefix: string, length: number, random: () => number): string;
```

- [ ] **Failing test**

```ts
const good = {
  question: 'Should Rovo write the first draft of our campaign briefs?',
  workType: { id: '10042', name: 'Brief' }, label: '', one: 'brief', many: 'briefs', planned: 40,
  ways: { A: { name: 'Rovo drafts, we fix it', how: 'Ask Rovo for a full first draft.' },
          B: { name: 'We outline, Rovo fills it in', how: 'Write the outline yourself.' } },
};
it('accepts a good draft and trims it', () => {
  expect(checkDraft({ ...good, one: ' brief ' })).toEqual({ ok: true, value: good });
});
it.each([
  [{ question: 'AI?' }, 'question', 'Use at least 5 characters.'],
  [{ question: 'x'.repeat(161) }, 'question', 'Use at most 160 characters.'],
  [{ planned: 41 }, 'planned', 'Choose 24, 40 or 80.'],
  [{ label: 'two words' }, 'label', 'A label has no spaces or quotes.'],
  [{ ways: { ...good.ways, B: good.ways.A } }, 'ways.B.name', 'Give the two ways different names.'],
  [{ ways: { ...good.ways, A: { name: '', how: 'x' } } }, 'ways.A.name', 'Give this way a short name.'],
  [{ ways: { ...good.ways, A: { name: 'x'.repeat(41), how: 'x' } } }, 'ways.A.name', 'Use at most 40 characters.'],
  [{ ways: { ...good.ways, A: { name: 'Fast', how: 'x'.repeat(201) } } }, 'ways.A.how', 'Use at most 200 characters.'],
])('explains what is wrong: %j', (change, field, text) => {
  const r = checkDraft({ ...good, ...change });
  expect(r.ok).toBe(false);
  if (!r.ok) expect(r.errors[field]).toBe(text);
});
it('takes only sensible minutes', () => {
  for (const bad of [0, -5, 6001, 1.5, '30', null, NaN]) expect(checkMinutes(bad).ok).toBe(false);
  expect(checkMinutes(90)).toEqual({ ok: true, value: 90 });
});
```

- [ ] Run, see it fail. Implement by hand, no schema library. Run, see it pass.
- [ ] Commit: `core: model and input checks`.

### Task 4: Ports and their fakes

**Files:** create `src/ports/store.ts`, `src/ports/jira.ts`, `src/service/context.ts`, tests `test/ports/store.test.ts`, `test/helpers.ts`

**Interfaces:** Produces

```ts
interface Store {
  get<T>(key: string): Promise<T | undefined>;
  getMany<T>(keys: readonly string[]): Promise<(T | undefined)[]>;   // any number, same order
  set(key: string, value: unknown): Promise<void>;
  setNew(key: string, value: unknown): Promise<boolean>;             // false when the key is taken
  delete(key: string): Promise<void>;
  list<T>(prefix: string): Promise<{ key: string; value: T }[]>;     // may lag; only for lists on screen
}
function memoryStore(): Store & { keys(): string[] };

interface Kind { p: number; t: number; l: string; s: number }
interface Item { id: string; key: string; projectId: string; workTypeId: string; labels: string[]; created: number }
interface Rights { see: boolean; edit: boolean; create: boolean; delete: boolean; manage: boolean }
interface Jira {                                   // as the person who asks, except the last two
  item(idOrKey: string): Promise<Item | null>;
  rights(projectId: string): Promise<Rights>;
  workTypes(projectId: string): Promise<{ id: string; name: string }[]>;
  countCreated(q: { projectId: string; workTypeId: string; label: string; since: number }): Promise<number>;
  countDone(q: { projectId: string; workTypeId: string; label: string; since: number }): Promise<number>;
  titles(ids: readonly string[]): Promise<Record<string, string>>;
  names(accountIds: readonly string[]): Promise<Record<string, string>>;
  canSee(accountId: string, itemKey: string): Promise<boolean>;
  comment(itemId: string, to: { id: string; name: string }, text: string): Promise<boolean>;
  createItem(projectId: string, workTypeId: string, title: string, label: string): Promise<Item | null>;
  deleteItem(itemId: string): Promise<boolean>;
  markDrawn(itemId: string): Promise<boolean>;     // as the app
  publishKinds(kinds: readonly Kind[]): Promise<boolean>;   // as the app
}
interface Ctx { store: Store; jira: Jira; me: string; now: () => number; random: () => number }
type Result<T> = { ok: true; data: T } | { ok: false; say: string; errors?: Record<string, string> };
```

`test/helpers.ts` is used by every test that follows. It exports `good` (the draft of Task 3), `sample` (the sample file), `fail()` (throws) and `world()`:

| `w.` | Gives |
|---|---|
| `store`, `now()`, `later({ days?, hours?, minutes? })` | The memory store; a clock you move by hand, starting 2 November 2026, 09:00 UTC |
| `jira.comments`, `jira.published` | What the fake Jira was told: `{ item, to, text }[]` and one `Kind[]` per publishing |
| `as(person)` | A `Ctx`. People: `owner` (project admin), `ravi`, `mina`, `asha` |
| `newItem({ type?, label? })` | An item in project `10001`, created now. Types: Brief `10042` (default), Task `10043` |
| `draft(input)`, `running(input)`, `finished(input)` | A saved draft by ravi; a started test; a test with every piece answered |
| `drawMany(n)`, `finish(itemId, making, use, fixing)` | Shortcuts through the services |
| `hand(to, minutes)` | `{ to, minutes, comment: true, timeZone: 'UTC' }` |
| `dyingAfter(writes)` | ravi's `Ctx`, whose store and app calls throw `died` after that many writes |
| `pieces(testId?)`, `lots(testId)` | All pieces in order; `drawLots` for that test |
| `playSample(n)` | Puts the first `n` sample pieces into a running test and returns its ID |

- [ ] **Failing test**

```ts
it('lets exactly one of many writers have a free key', async () => {
  const s = memoryStore();
  const won = await Promise.all(Array.from({ length: 20 }, (_, i) => s.setNew('piece:t1:0000', i)));
  expect(won.filter(Boolean)).toHaveLength(1);
});
it('hands out copies, never the stored object itself', async () => {
  const s = memoryStore();
  await s.set('a', { n: 1 });
  (await s.get<{ n: number }>('a'))!.n = 2;
  expect(await s.get('a')).toEqual({ n: 1 });
});
it('refuses what Forge would refuse', async () => {
  const s = memoryStore();
  await expect(s.set('a/b', 1)).rejects.toThrow('key');
  await expect(s.set('big', 'x'.repeat(240 * 1024 + 1))).rejects.toThrow('240');
});
```

- [ ] Run, fail, implement, pass. Make the fake rough on purpose, or it will hide races: every call waits a random number of ticks, from 0 to 60, mostly few; and `getMany` reads each key at its own moment.
- [ ] Commit: `ports: store and Jira with fakes`.

### Task 5: Plan and start a test

**Files:** create `src/service/tests.ts`, `src/core/words.ts`, test `test/service/tests.test.ts`

**Interfaces:** Consumes Tasks 3, 4. Produces

```ts
saveDraft(ctx, projectId: string, input: unknown, testId?: string): Promise<Result<Test>>
startTest(ctx, testId: string): Promise<Result<Test>>
publish(ctx): Promise<void>     // rewrites the app property from the record `kinds`
```

The record `kinds` holds `(Kind & { testId: string })[]`. Opening a running test checks that its kind is in there and puts it back if not.

- [ ] **Failing test**

```ts
it('starts a test, claims the kind and publishes it as numbers', async () => {
  const w = world();
  const draft = await saveDraft(w.as('ravi'), '10001', good);
  const t = draft.ok ? draft.data : fail();
  expect(await startTest(w.as('ravi'), t.id)).toMatchObject({ ok: false, say: 'Only project admins can start a test. Save it as a draft and ask one of them.' });
  expect(await startTest(w.as('owner'), t.id)).toMatchObject({ ok: true, data: { status: 'running' } });
  expect(w.jira.published.at(-1)).toEqual([{ p: 10001, t: 10042, l: '', s: w.now() }]);
});
it('lets one test run for each kind of work', async () => {
  const w = world();
  const [one, two] = await Promise.all([w.draft(good), w.draft({ ...good, question: 'Is one reviewer enough?' })]);
  const r = await Promise.all([startTest(w.as('owner'), one.id), startTest(w.as('owner'), two.id)]);
  expect(r.filter((x) => x.ok)).toHaveLength(1);
  expect(r.find((x) => !x.ok)).toMatchObject({ say: expect.stringContaining('is already being tested') });
});
it('never gives the seed away', async () => {
  const w = world();
  const t = await w.running(good);
  expect(JSON.stringify(publicTest(t))).not.toContain(t.seed);
});
```

- [ ] Run, fail, implement, pass. `publicTest(test)` builds the part of a test that may leave the server, field by field.
- [ ] Commit: `service: plan and start a test`.

### Task 6: The draw

The most important task. Read "The draw" in document 03 first.

**Files:** create `src/service/pieces.ts`, test `test/service/draw.test.ts`

**Interfaces:** Produces `draw(ctx, itemId: string, expected: number): Promise<Result<Piece>>`, `leaveOut(ctx, itemId, reason: string)`, `putBack(ctx, itemId)`, both `Promise<Result<null>>`.

- [ ] **Failing test**

```ts
it('gives one way to one item, however often and by whoever it is drawn', async () => {
  const w = world(); await w.running(good); const item = w.newItem();
  const r = await Promise.all([...Array(10)].map((_, i) => draw(w.as(i % 2 ? 'ravi' : 'mina'), item.id, 60)));
  const ways = r.map((x) => (x.ok ? `${x.data.n}${x.data.way}${x.data.maker}` : 'error'));
  expect(new Set(ways).size).toBe(1);
});
it('hands out exactly the planned lots, each once, to forty items at once', async () => {
  const w = world(); const t = await w.running(good);
  const items = [...Array(40)].map(() => w.newItem());
  const r = await Promise.all(items.map((i) => draw(w.as('ravi'), i.id, 60)));
  const got = r.map((x) => (x.ok ? x.data : fail())).sort((a, b) => a.n - b.n);
  expect(got.map((p) => p.n)).toEqual([...Array(40).keys()]);
  expect(got.map((p) => p.way)).toEqual(drawLots(t.seed, 40));
});
it('says so when all lots are gone, and frees the item again', async () => {
  const w = world(); await w.running(good); await w.drawMany(40);
  const extra = w.newItem();
  expect(await draw(w.as('ravi'), extra.id, 60)).toEqual({ ok: false, say: 'All 40 briefs have been drawn. This one is not part of the test.' });
  expect(await w.store.get(`item:${extra.id}`)).toBeUndefined();
  expect(w.jira.published.at(-1)).toEqual([]);
});
it.each([1, 2, 3])('recovers when the function dies after write %i, also for two people at once', async (writes) => {
  const w = world(); await w.running(good); const item = w.newItem();
  await expect(draw(w.dyingAfter(writes), item.id, 60)).rejects.toThrow('died');
  const again = await Promise.all([draw(w.as('ravi'), item.id, 60), draw(w.as('mina'), item.id, 60)]);
  for (const r of again) expect(r).toMatchObject({ ok: true, data: { n: 0 } });
  expect((await w.pieces()).length).toBe(1);
});
it('takes only items that belong', async () => {
  const w = world(); const old = w.newItem(); w.later({ hours: 1 }); await w.running(good);
  expect((await draw(w.as('ravi'), old.id, 60)).ok).toBe(false);
  expect((await draw(w.as('ravi'), w.newItem({ type: '10043' }).id, 60)).ok).toBe(false);
});
it('a piece left out takes no lot', async () => {
  const w = world(); await w.running(good); const a = w.newItem(), b = w.newItem();
  await leaveOut(w.as('ravi'), a.id, 'Too urgent');
  expect(await draw(w.as('ravi'), b.id, 60)).toMatchObject({ ok: true, data: { n: 0 } });
  expect((await draw(w.as('ravi'), a.id, 60)).ok).toBe(false);
  await putBack(w.as('ravi'), a.id);
  expect(await draw(w.as('ravi'), a.id, 60)).toMatchObject({ ok: true, data: { n: 1 } });
});
```

- [ ] **The hammer**, in its own file `test/service/hammer.test.ts`, with a long time limit:

```ts
it('never gives an item two draws, or a lot two items', async () => {
  for (let round = 0; round < 3000; round++) {
    const w = world(); const t = await w.running(good);
    const items = [...Array(12)].map(() => w.newItem());
    await Promise.all(items.flatMap((i) => ['ravi', 'mina', 'asha'].map((p) => draw(w.as(p), i.id, 60))));
    const pieces = await w.pieces();
    expect(new Set(pieces.map((p) => p.issueId)).size).toBe(12);
    expect(pieces.map((p) => p.way)).toEqual(drawLots(t.seed, 40).slice(0, 12));
  }
}, 120_000);
```

  And once more with `w.dyingAfter(random 0 to 4)` for the first wave, followed by a second wave that must succeed for every item.
- [ ] Run, fail, implement, pass. To be sure the hammer works, start the walk at the number of places counted instead of the first empty one: it must fail. Put it back.
- [ ] Commit: `service: the draw`.

### Task 7: The life of a piece

**Files:** extend `src/service/pieces.ts`; create `src/core/time.ts`; tests `test/core/time.test.ts`, `test/service/life.test.ts`

**Interfaces:** Produces

```ts
// core/time.ts
const LATE_DAYS = 7; const SETTLED_DAYS = 14;
const MAKING_CHIPS = [15, 30, 45, 60, 90, 120, 180, 240]; const FIXING_CHIPS = [5, 10, 15, 30, 45, 60, 120, 240];
clockMinutes(drawnAt: number, now: number, timeZone: string): number | null   // same day there, and 240 or less
nearestChip(minutes: number, chips: readonly number[]): number
isUnusual(minutes: number, expected: number): boolean                          // over 8 times, or under an eighth
// service/pieces.ts, all Promise<Result<Piece>>
anotherWay(ctx, itemId, reason)      handOver(ctx, itemId, { minutes, to, comment, timeZone })
changeTime(ctx, itemId, minutes)     cancel(ctx, itemId)     takeOver(ctx, itemId)
answer(ctx, itemId, { use, minutes }): Promise<Result<null>>
```

- [ ] **Failing tests**

```ts
const at = (s: string) => Date.parse(s);
it('suggests time only when the clock makes sense', () => {
  const z = 'Europe/Copenhagen';
  expect(clockMinutes(at('2026-12-01T10:42:00+01:00'), at('2026-12-01T11:32:00+01:00'), z)).toBe(50);
  expect(clockMinutes(at('2026-12-01T18:10:00+01:00'), at('2026-12-02T08:10:00+01:00'), z)).toBeNull();
  expect(clockMinutes(at('2026-12-01T09:00:00+01:00'), at('2026-12-01T13:01:00+01:00'), z)).toBeNull();
  expect(nearestChip(50, MAKING_CHIPS)).toBe(45);
  expect([isUnusual(600, 60), isUnusual(480, 60), isUnusual(7, 60), isUnusual(8, 60)]).toEqual([true, false, true, false]);
});
it('goes from draw to answer, and the comment gives nothing away', async () => {
  const w = world(); const t = await w.running(good); const item = w.newItem();
  const p = await draw(w.as('ravi'), item.id, 60);
  expect((await handOver(w.as('mina'), item.id, w.hand('asha', 45))).ok).toBe(false);
  expect((await handOver(w.as('ravi'), item.id, w.hand('ravi', 45)))).toMatchObject({ ok: false, say: 'Pick someone else. The next person has to judge this for you.' });
  expect((await handOver(w.as('ravi'), item.id, w.hand('asha', 45))).ok).toBe(true);
  const said = w.jira.comments.at(-1)!;
  expect(said.to).toBe('asha');
  for (const way of [t.ways.A, t.ways.B]) expect(said.text).not.toContain(way.name);
  expect(await answer(w.as('ravi'), item.id, { use: 'asis', minutes: 0 })).toEqual({ ok: false, say: 'Someone else has to answer this.' });
  expect((await answer(w.as('asha'), item.id, { use: 'fixed', minutes: 30 })).ok).toBe(true);
  expect((await answer(w.as('asha'), item.id, { use: 'redone', minutes: 90 })).ok).toBe(true);   // may correct it
});
it('another way changes what the maker does, not what the piece counts for', async () => {
  const w = world(); await w.running(good); const item = w.newItem();
  const p = await draw(w.as('ravi'), item.id, 60);
  const q = await anotherWay(w.as('ravi'), item.id, 'It was too urgent');
  expect(q).toMatchObject({ ok: true, data: { way: p.ok && p.data.way, otherWay: 'It was too urgent' } });
});
it('kindly refuses what comes after the end', async () => {
  const w = world(); const t = await w.running(good); const item = w.newItem();
  await draw(w.as('ravi'), item.id, 60); await stopTest(w.as('owner'), t.id);
  expect(await handOver(w.as('ravi'), item.id, w.hand('asha', 45))).toEqual({ ok: false, say: 'The test has ended. You can stop counting.' });
});
```

- [ ] Run, fail, implement (with `stopTest` in `tests.ts`), pass. An answer of "as it was" always stores 0 minutes; "small fixes" and "redo" need at least 1.
- [ ] Commit: `service: the life of a piece`.

### Task 8: From pieces to the answer

**Files:** create `src/core/settle.ts`, `src/service/results.ts`; extend `tests.ts`; tests `test/core/settle.test.ts`, `test/service/results.test.ts`, `scripts/story.ts`

**Interfaces:** Produces

```ts
settle(test: Test, pieces: readonly Piece[], answers: readonly (Answer | undefined)[], now: number):
  { rows: Finished[]; missing: Missing[]; open: { issueKey: string; since: number; waitingFor: 'maker' | 'next' }[]; closed: boolean }
rebuild(ctx, testId: string): Promise<Summary>
summary(ctx, testId: string): Promise<Summary>        // rebuilds when older than 2 minutes
interface Summary { rev: number; at: number; judgement: Omit<Judgement, 'analysis'>; analysis: Analysis; pieces: SettledPiece[]; progress: { finished: number; open: number; missing: number; toDraw: number } }
stopTest, decide(ctx, testId, choice: Way | 'free', showOnNew: boolean), drawMore(ctx, testId, count: 24 | 40 | 80), testAgain(ctx, testId), deleteTest(ctx, testId)
```

- [ ] **Failing tests**

```ts
it('sorts pieces by their dates alone', () => {
  const s = settle(t, [drawn(0, 1), drawn(1, 8), drawn(2, 15), cancelled(3, 1), handed(4, 3)], [], now);   // place, days ago
  expect(s.open.map((o) => o.issueKey)).toEqual(['MKT-0', 'MKT-1', 'MKT-2', 'MKT-4']);
  expect(s.missing.map((m) => m.id)).toEqual(['0001', '0002', '0003']);
  expect(s.open.at(-1)!.waitingFor).toBe('next');
});
it('is over when the last lot is settled, and not before', () => {
  expect(settle(t, fortyAnsweredBut(1, { daysAgo: 13 }), fortyAnswers, now).closed).toBe(false);
  expect(settle(t, fortyAnsweredBut(1, { daysAgo: 15 }), fortyAnswers, now).closed).toBe(true);
});
it('plays the sample team to the same sentences as the engine', async () => {
  const w = world(); const testId = await w.playSample(40);
  const s = await summary(w.as('mina'), testId);
  expect(s.judgement.sentence).toBe(sample.check.at(-1).sentence);
  expect(s.judgement.detail).toBe(sample.check.at(-1).detail);
});
it('drawing more goes on with the same lots', async () => {
  const w = world(); const t = await w.finished(good);
  await drawMore(w.as('owner'), t.id, 40);
  expect((await w.lots(t.id)).slice(0, 40)).toEqual(drawLots(t.seed, 40));
  expect(await w.lots(t.id)).toHaveLength(80);
});
it('deletes everything', async () => {
  const w = world(); const t = await w.finished(good);
  await deleteTest(w.as('owner'), t.id);
  expect(w.store.keys().filter((k) => k.includes(t.id))).toEqual([]);
});
```

- [ ] Run, fail, implement, pass. Row IDs for the engine are the places, four digits, so the order is stable.
- [ ] `npx tsx scripts/story.ts` (add `tsx` as a development package) plays the sample through the services and prints the sentence after every fifth piece. Show it to the owner.
- [ ] Commit: `service: results`. **Gate 1.**

---

## Phase 2: The panel

### Task 9: What the panel shows

**Files:** create `src/core/panel.ts`, `src/service/guesses.ts`, test `test/core/panel.test.ts`

**Interfaces:** Produces `panelView(input: PanelInput): PanelView`, a union over `state`: `none`, `guess`, `start`, `leftOut`, `yours`, `waiting`, `answer`, `done`, `someoneElses`, `over`, `tip`, each with exactly the fields document 02 needs, and `label(view): { text: string; type: LozengeType } | null`. `guess(ctx, testId, way: Way | null): Promise<Result<null>>`.

- [ ] **Failing tests:** one for each state in document 02, plus the two below. Write `situation(moment, person)` beside them: the same piece, made by ravi and handed to asha, at that moment, seen by that person.

```ts
it('shows the way to its maker and to nobody else', () => {
  for (const moment of ['drawn', 'handed', 'answered'] as const) {
    for (const person of ['asha', 'mina', 'owner']) {
      const text = JSON.stringify(panelView(situation(moment, person)));
      expect(text).not.toContain(piece.way === 'A' ? test.ways.A.name : test.ways.B.name);
      expect(text).not.toMatch(/"way"/);
    }
    expect(JSON.stringify(panelView(situation('drawn', 'ravi')))).toContain(test.ways[piece.way].how);
  }
});
it('asks for a guess once, before the first draw, and never shows other guesses', () => { /* guess → start; skipped → start; after a draw → no question */ });
```

- [ ] Run, fail, implement, pass. Commit: `core: the panel`.

### Task 10: Forge behind the ports, and the resolver

**Files:** create `kvsStore` in `src/ports/store.ts`, `forgeJira` in `src/ports/jira.ts`, `src/entry/resolver.ts`, `src/entry/label.ts`, `src/index.ts`; tests `test/entry/resolver.test.ts`

**Interfaces:** Consumes everything above. Produces the handlers named in the manifest: `resolver`, `panelLabel`. Function names for `invoke` are those in document 03, "Functions".

- [ ] `setNew` is `kvs.set(key, value, { keyPolicy: 'FAIL_IF_EXISTS' })`; it returns `false` on code `KEY_ALREADY_EXISTS` and throws everything else. `getMany` splits into groups of 25 and keeps the order.
- [ ] **Failing tests** against the fakes: a person without `manage` cannot start, stop, decide or delete by calling the function directly; an item ID from another project is refused; an unknown function name gives a plain error; `NEEDS_AUTHENTICATION_ERR` thrown by the fake Jira comes out unchanged.
- [ ] Implement. One function `who(req)` reads the account ID from the context, never from the payload.
- [ ] Deploy to the development site and run a short script that draws 20 items at the same moment. Expected: places 0 to 19, each once. Add the result to `verified.md`.
- [ ] Commit: `entry: resolver on real Jira and storage`.

### Task 11: The panel on a work item

**Files:** create `src/panel/index.tsx`, `src/panel/Minutes.tsx`, `src/panel/states.tsx`; point the `panel` resource in `manifest.yml` to `src/panel/index.tsx`

**Interfaces:** Consumes `PanelView`. `Minutes` takes `{ chips: number[]; value: number | null; onChange(minutes: number): void; hint?: string }`.

- [ ] Build the nine states of `3-work-item-panel.png` and the four without a picture. One component for each state; the state comes from the server, never worked out here.
- [ ] Every button shows that it is working, and cannot be pressed twice. After an error the choice is still there.
- [ ] Unusual time: ask once inside the panel, "You expected 1 h. Is 10 h right?"
- [ ] With the owner, on a real site, as two people: draw, hand over, answer. Take a picture of each state into `docs/images/panel/`.
- [ ] Count the taps for one piece, maker and next person together. Goal: 8 or fewer. Write the number down.
- [ ] Commit: `panel: from draw to answer`. **Gate 2.**

---

## Phase 3: The page

### Task 12: What the page shows

**Files:** create `src/core/page.ts`, test `test/core/page.test.ts`

**Interfaces:** Produces `testView(input): TestView` (document 03) and `checkLines(input): { good: boolean; text: string }[]`.

- [ ] **Failing tests:** every line of "How sure is this?" in document 01 in its good and its careful version, with these limits. Write `factsWith(changes)` (a finished test of 40 with nothing odd, plus the changes) and `runningTest` (the sample at 32 drawn) beside the test.

```ts
it.each([
  [{ finished: 39, missing: 1, verdict: 'probably' }, false, '1 brief never got an answer. That does not change who is ahead.'],
  [{ finished: 39, missing: 1, verdict: 'too-close' }, false, '1 brief never got an answer.'],
  [{ finished: 30, missing: 10, verdict: 'not-safe' }, false, '10 briefs never got an answer. That is why no way is named.'],
  [{ finished: 40, missing: 0 }, true, 'Every brief got an answer.'],
  [{ otherWay: 1, finished: 39 }, false, '1 brief was done another way. It still counts for the way it drew.'],
  [{ otherWay: 11, finished: 40 }, false, 'Many were done another way, so the real difference may be bigger than it looks.'],
  [{ coverage: { through: 28, done: 30 } }, true, '28 of the 30 briefs finished since the start went through the test.'],
  [{ coverage: { through: 18, done: 30 } }, false, 'Only 18 of the 30 briefs finished since the start went through the test. The rest may be different.'],
  [{ clock: { A: { short: 2, of: 11 }, B: { short: 7, of: 12 } } }, false, 'People typed less than the clock showed more often for “We outline, Rovo fills it in” (7 of 12) than for “Rovo drafts, we fix it” (2 of 11). Its times may be a little too kind.'],
  [{ clock: { A: { short: 1, of: 4 }, B: { short: 7, of: 12 } } }, null, 'typed less'],   // too few: no line at all
])('%j', (facts, good, text) => {
  const line = checkLines(factsWith(facts)).find((l) => l.text.includes(text));
  if (good === null) expect(line).toBeUndefined(); else expect(line).toEqual({ good, text });
});
it('sends no person, seed or coming lot to the browser, and no name for a stick while the test runs', () => {
  const text = JSON.stringify(testView(runningTest));
  for (const secret of ['ravi', 'mina', 'asha', runningTest.test.seed]) expect(text).not.toContain(secret);
  const sticks = [...testView(runningTest).lanes.A.sticks, ...testView(runningTest).lanes.B.sticks];
  expect(sticks).toHaveLength(31);
  for (const s of sticks) expect(Object.keys(s).sort()).toEqual(['expected', 'fixing', 'making', 'use']);
});
it('passes the engine’s words on untouched', () => {
  expect(testView(runningTest).reading).toMatchObject(pick(runningTest.summary.judgement, ['sentence', 'detail', 'why', 'verdict', 'canStop', 'final']));
});
```

- [ ] Run, fail, implement, pass. Commit: `core: the page`.

### Task 13: Frame of the page

**Files:** create `ui/index.html`, `ui/vite.config.ts`, `ui/src/main.tsx`, `ui/src/bridge.ts`, `ui/src/fakeBridge.ts`, `ui/src/App.tsx`, `ui/src/styles/tokens.css` (copy), `ui/src/styles/app.css`, test `test/ui/frame.spec.ts` (Playwright)

**Interfaces:** Produces `call<K extends keyof PageFunctions>(name: K, ...args): Promise<PageFunctions[K]>` in `bridge.ts`, typed from one shared file `src/core/functions.ts`. `fakeBridge` serves the sample team and takes a state from the address: `?show=running|finished|empty|loading|error|cannot-manage|dark`.

- [ ] Vite as in document 03, "Building the page". Expected after `npm run build`: one script without `type="module"`, one style file, under 120 KB compressed. Make the build fail above that.
- [ ] Tabs **Tests** and **What works here**, the list of tests, and the empty, loading and error states of document 02. After 3 seconds of loading: "Starting up. The first time on a new site can take up to a minute."
- [ ] **Test:** Playwright opens every `?show=` and finds its sentence, no console errors, and no sideways scrolling at 390, 900 and 1280 px.
- [ ] Commit: `ui: frame and states`.

### Task 14: The lanes

**Files:** create `ui/src/parts/Lanes.tsx`, `ui/src/parts/lanes.ts` (pure), `ui/src/parts/lanes.css`, tests `test/ui/lanes.test.ts`, `test/ui/lanes.spec.ts`

**Interfaces:** Produces `<Lanes lanes={TestView['lanes']} names titles />` and pure `axis(sticks: Stick[]): { end: number; ticks: number[]; cut: boolean }`.

- [ ] **Failing tests**

```ts
it('ends the axis just after the longest stick, on whole hours', () => {
  expect(axis(sticksOf(300, 270, 45))).toEqual({ end: 320, ticks: [0, 60, 120, 180, 240, 300], cut: false });
});
it('cuts the axis when one of ten or more sticks dwarfs the rest', () => {
  const nine = [300, 120, 60, 60, 60, 60, 60, 60, 60];
  expect(axis(sticksOf(1500, ...nine))).toMatchObject({ end: 320, cut: true });
  expect(axis(sticksOf(1500, 300, 60))).toMatchObject({ end: 1600, cut: false });
});
it('chooses wider steps for long work', () => {
  expect(axis(sticksOf(1200, 1100)).ticks).toEqual([0, 240, 480, 720, 960, 1200]);
});
```

- [ ] The rule: the end is the longest stick times 16/15. Ticks use the smallest step of 15, 30, 60, 120, 240, 480, 960 or 1920 minutes that gives at most six steps. Cut when there are ten or more sticks and the longest is over three times the next; then the next one sets the end.
- [ ] Implement with plain HTML and CSS, as in `screens.html`. No chart library.
- [ ] Playwright compares the running and finished pages with the pictures by eye first, then keeps its own pictures as a baseline. Hover and keyboard focus show a stick's facts. The table below holds the same numbers.
- [ ] Motion as in document 02. With reduced motion, nothing moves.
- [ ] Commit: `ui: the lanes`.

### Task 15: Planning a test

**Files:** create `ui/src/screens/NewTest.tsx`, `ui/src/parts/PanelPreview.tsx`, test `test/ui/new-test.spec.ts`

- [ ] Build `4-new-test.png`: four questions, four starting points, the team's own pace, the three sizes with `weeksFor` and `AHEAD`, the live preview.
- [ ] Errors stand beside their fields, in the words of Task 3. Nothing typed is ever lost.
- [ ] **Tests:** keyboard only, from empty form to saved draft; someone who is no admin sees the sentence instead of the button; these names appear as typed and break nothing: `"Fast" & <b>loose</b>`, `🚀 Rovo`, `Donaudampfschifffahrtsgesellschaftskapitän`.
- [ ] Commit: `ui: plan a test`.

### Task 16: Watching, deciding, remembering

**Files:** create `ui/src/screens/TestPage.tsx`, `ui/src/screens/WhatWorks.tsx`, `ui/src/live.ts`, tests `test/ui/test-page.spec.ts`, `test/ui/live.test.ts`

**Interfaces:** Produces `follow({ rev, load, visible, wait }): () => void`, the polling loop, with the waiting passed in so it can be tested.

- [ ] **Failing test** for `follow`: asks every 10 s while visible and not at all while hidden; loads the full view only when the number changed; after failures waits 20 s, then 40 s; returns to 10 s after a success.
- [ ] Build the running and finished pages with guesses, "How sure is this?", the table of pieces, **Stop the test** (with the question inside the page, and the warning of R16), **Use …**, **Let people choose**, **Draw 40 more**, **Copy result**.
- [ ] **What works here** as in `5-what-works-here.png`, with **Test again**, the switch "Show on new briefs", and the note after six months.
- [ ] While the test runs, sticks have no titles. When it has ended, titles are read as the viewer; someone who may not open an item sees "A brief you can't open".
- [ ] On a real site, two browsers: one answers, the other shows the new stick within about 10 seconds. Write the time down.
- [ ] Commit: `ui: from watching to deciding`. **Gate 3.**

---

## Phase 4: The sample

### Task 17: The sample team

**Files:** create `src/service/sample.ts`, `src/sample/team.json` (copy), `ui/src/screens/Sample.tsx`, test `test/service/sample.test.ts`

**Interfaces:** Produces `openSample`, `playSample(): { frames: TestView[] }`, `trySampleItem(): { key: string }`, `removeSample()`. The sample lives in `sample:{projectId}` and never mixes with real tests. Sample items carry the label `try-both-sample` and a title that starts with "[Sample]".

- [ ] **Failing tests:** opens with 17 finished and "Leaning to “Rovo drafts, we fix it”, about 3 in 4 sure."; playing gives 23 frames and ends on the last sentence in the sample file; a visitor's own piece is added and counted; on sample items the maker may answer, with the note "In real use someone else answers"; removing leaves no key and no item behind; a person who may not delete items is told which one to delete.
- [ ] Build `7-sample-team.png`. **Play the next two weeks** shows a frame every 350 ms, can be paused, and can be skipped to the end. Every screen of the sample says that the numbers are made up.
- [ ] First visit to turning point: two clicks. Commit: `sample: a made-up team`. **Gate 4.**

---

## Phase 5: Assistants

### Task 18: Five actions, the agent, the skill, MCP

**Files:** create `src/entry/actions.ts`, `agent/prompts/agent.txt` (copy), `agent/skills/which-way/SKILL.md` (copy); test `test/entry/actions.test.ts`

**Interfaces:** Produces the handlers `actionGetWay`, `actionStart`, `actionResult`, `actionWhatWorks`, `actionPlan`, returning the shapes in document 05.

- [ ] **Failing tests:** the seven states of `get-way-for-item`, each with the exact `say` of document 05; `start-item` twice gives the same way; minutes 0 and 6,001 are refused; a person in the input is ignored; `get-result` with two matches asks which one; `plan-test` never starts anything; no answer for anyone but the maker contains a way name while the test runs.
- [ ] Implement on top of the services. No new rules here.
- [ ] Deploy, then in Rovo chat on the real site: questions 1 to 4 of document 05.
- [ ] Turn the tools on in administration and repeat 1 to 4 from one outside assistant.
- [ ] Commit: `assistants: agent, skill and MCP`.

### Task 19: Forty questions

- [ ] Run the list in document 05 twice. Save everything in `test/agent/results.md`. Change the instructions, not the rules, until 38 of 40 pass and none of 25 to 34 fails.
- [ ] Commit: `assistants: forty questions`. **Gate 5.**

---

## Phase 6: Quality

### Task 20: Everyone can use it

- [ ] Document 08, "By hand": keyboard only, screen reader, dark, 200% zoom, reduced motion. axe on every `?show=`: no violations.
- [ ] Measure the warm page and panel (R28). If the page is over 2 seconds, look at the number of calls first.
- [ ] Commit fixes one by one.

### Task 21: Nobody gets what they should not

- [ ] As a person without rights, call every function directly, with other people's IDs, other projects' items, and text instead of numbers. Write a table: call, expected, seen.
- [ ] Read the raw answers of every function during a running test. Look for a way, a seed, a guess, an account ID next to a time.
- [ ] Read the logs of a full run: no names, questions or minutes.
- [ ] If the `forge-skills` plugin is there, run its security and cost reviews. Fix what is real.
- [ ] Look at the usage page after a full sample and one real test. Compare with document 03.
- [ ] Commit: `quality: both audits`. **Gate 6.**

---

## Phase 7: Real use and release

### Task 22: One real team

- [ ] Document 08, "A real team". The owner runs it; you fix what they report, smallest first.

### Task 23: Release

- [ ] Settle the permission list, then `forge deploy -e production`. Sharing on, licensing off.
- [ ] Install from the link on a site that has never seen the app, in a private window. Write down every step and every wait. That text becomes the judges' guide (document 09).
- [ ] Someone who did not build it follows the guide without help. Fix the guide, then the app.

### Task 24: Show it

- [ ] Record the video and fill in the entry from document 09. Every claim must point to something a judge can click or a file in the repository.
- [ ] **Gate 7.** After the deadline, deploy nothing until the results are out.

---

## Afterwards

In this order, when real teams use it: tests of 80 with more work for the way that is ahead; a list for admins across projects; personal-data reporting and a Marketplace listing (a separate copy of the app); METR's study as a second sample, if METR agrees; starting a new tool in a team by lot, so that a slow roll-out becomes a fair test.

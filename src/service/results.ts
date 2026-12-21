import { judge, SIZES, type Analysis, type Judgement, type TestWords, type Way } from '../engine/index';
import { settle } from '../core/settle';
import type { Piece, Test, Use } from '../core/model';
import { SAY } from '../core/words';
import { done, refuse, type Ctx, type Result } from './context';
import { placeKeys, readAll, readPlaces, undoIfGone, type ItemMark } from './places';
import { claimKind, ensureKind, keys, letGo, loadTest, publish, removeKind, saveDraft, saveTest, setKind } from './tests';

/** One piece as the summary keeps it. Who made it is not kept here. */
export interface SettledPiece {
  n: number;
  issueId: string;
  issueKey: string;
  way: Way;
  expected: number;
  making?: number;
  fixing?: number;
  use?: Use;
  otherWay: boolean;
  state: 'finished' | 'open' | 'missing';
}

export interface Summary {
  rev: number;
  at: number;
  judgement: Omit<Judgement, 'analysis'>;
  analysis: Analysis;
  pieces: SettledPiece[];
  progress: { finished: number; open: number; missing: number; toDraw: number };
}

export const sumKeys = {
  sum: (testId: string) => `sum:${testId}`,
  rev: (testId: string) => `rev:${testId}`,
};

const STALE = 2 * 60_000;

export function wordsOf(t: Test, closed: boolean): TestWords {
  return { names: { A: t.ways.A.name, B: t.ways.B.name }, one: t.one, many: t.many, planned: t.planned, closed };
}

/** Reads every piece, settles them by their dates, asks the engine, and keeps the result. Ends the test once it is over. */
export async function rebuild(ctx: Ctx, testId: string): Promise<Summary> {
  const t = await loadTest(ctx, testId);
  if (!t) throw new Error(`No test ${testId}`);
  const { pieces, answers } = await readAll(ctx, t);
  const s = settle(t, pieces, answers, t.ended?.at ?? ctx.now());
  const { analysis, ...judgement } = judge(s.rows, s.missing, wordsOf(t, s.closed));

  if (t.status === 'running' && s.closed && (await loadTest(ctx, testId))?.status === 'running') {
    t.status = 'ended';
    t.ended = { at: ctx.now(), how: 'complete', finished: s.rows.length };
    await saveTest(ctx, t);
    await letGo(ctx, t);
  }

  // Heals the app property: puts back a lost entry, drops one that should have gone.
  await ensureKind(ctx, t, false);

  const finished = new Map(s.rows.map((r) => [r.id, r]));
  const missing = new Set(s.missing.map((m) => m.id));
  const rev = ((await ctx.store.get<number>(sumKeys.rev(t.id))) ?? 0) + 1;
  const summary: Summary = {
    rev,
    at: ctx.now(),
    judgement,
    analysis,
    pieces: pieces.filter((p) => p.drawnAt <= (t.ended?.at ?? Infinity)).map((p) => settledPiece(p, finished.get(rowIdOf(p)), missing.has(rowIdOf(p)))),
    progress: { finished: s.rows.length, open: s.open.length, missing: s.missing.length, toDraw: Math.max(0, t.planned - s.drawn) },
  };
  await ctx.store.set(sumKeys.sum(t.id), summary);
  await ctx.store.set(sumKeys.rev(t.id), rev);
  await undoIfGone(ctx, t.id, [sumKeys.sum(t.id), sumKeys.rev(t.id)]);
  return summary;
}

const rowIdOf = (p: Piece) => String(p.n).padStart(4, '0');

function settledPiece(p: Piece, row: { making: number; fixing: number; use: Use } | undefined, missing: boolean): SettledPiece {
  const base = { n: p.n, issueId: p.issueId, issueKey: p.issueKey, way: p.way, expected: p.expected, otherWay: p.otherWay !== undefined };
  if (row) return { ...base, making: row.making, fixing: row.fixing, use: row.use, state: 'finished' };
  return { ...base, state: missing ? 'missing' : 'open' };
}

/** The kept summary, rebuilt when it is older than two minutes. An ended test's summary stays as it is. */
export async function summary(ctx: Ctx, testId: string): Promise<Summary> {
  const kept = await ctx.store.get<Summary>(sumKeys.sum(testId));
  if (kept) {
    const t = await loadTest(ctx, testId);
    if (t?.ended && kept.at >= t.ended.at) return kept;
    if (ctx.now() - kept.at <= STALE) return kept;
  }
  return rebuild(ctx, testId);
}

async function managed(ctx: Ctx, testId: string): Promise<Result<Test>> {
  const t = await loadTest(ctx, testId);
  if (!t) return refuse(SAY.noTest);
  if (!(await ctx.jira.rights(t.projectId)).manage) return refuse(SAY.onlyAdminsChange);
  return done(t);
}

/** Ends a running test now. "sure" when the engine had offered to stop, else "stopped". */
export async function stopTest(ctx: Ctx, testId: string): Promise<Result<Test>> {
  const m = await managed(ctx, testId);
  if (!m.ok) return m;
  if (m.data.status === 'draft') return refuse(SAY.notRunning);
  if (m.data.status === 'running') {
    const s = await rebuild(ctx, testId);
    const t = await loadTest(ctx, testId);
    if (t?.status === 'running') {
      t.status = 'ended';
      t.ended = { at: ctx.now(), how: s.judgement.canStop ? 'sure' : 'stopped', finished: s.progress.finished };
      await saveTest(ctx, t);
      await letGo(ctx, t);
      await rebuild(ctx, testId);
    }
  }
  const t = await loadTest(ctx, testId);
  return t ? done(t) : refuse(SAY.noTest);
}

/** After the end: use one way, or let people choose. A chosen way can show on new items. */
export async function decide(ctx: Ctx, testId: string, choice: Way | 'free', showOnNew: boolean): Promise<Result<Test>> {
  const m = await managed(ctx, testId);
  if (!m.ok) return m;
  const t = m.data;
  if (t.status !== 'ended') return refuse(SAY.notEnded);
  if (choice !== 'A' && choice !== 'B' && choice !== 'free') return refuse(SAY.chooseWay);
  t.decision = { choice, by: ctx.me, at: ctx.now(), showOnNew: showOnNew === true };
  await saveTest(ctx, t);

  const tip = keys.tip(t.projectId, t.workType.id);
  const holder = await ctx.store.get<string>(keys.kind(t.projectId, t.workType.id));
  if (choice !== 'free' && t.decision.showOnNew && holder === undefined) {
    await ctx.store.set(tip, t.id);
    await setKind(ctx, { p: Number(t.projectId), t: Number(t.workType.id), l: t.label, s: ctx.now(), testId: t.id });
  } else {
    if ((await ctx.store.get(tip)) === t.id) await ctx.store.delete(tip);
    await removeKind(ctx, t.id);
  }
  return done(t);
}

/** Opens an ended test again with more lots from the same seed. Only items created from now may enter. */
export async function drawMore(ctx: Ctx, testId: string, count: number): Promise<Result<Test>> {
  const m = await managed(ctx, testId);
  if (!m.ok) return m;
  const t = m.data;
  if (!SIZES.some((s) => s === count)) return refuse(SAY.chooseSize);
  if (t.status !== 'ended') return refuse(t.status === 'running' ? SAY.stillRunning : SAY.notRunning);
  const claimed = await claimKind(ctx, t);
  if (!claimed.ok) return claimed;
  const { ended: _ended, decision: _decision, ...rest } = t;
  const again: Test = { ...rest, status: 'running', planned: t.planned + count, resumedAt: ctx.now() };
  await saveTest(ctx, again);
  await ensureKind(ctx, again);
  await rebuild(ctx, testId);
  return done(again);
}

/** A new draft with the same question and ways. */
export async function testAgain(ctx: Ctx, testId: string): Promise<Result<Test>> {
  const t = await loadTest(ctx, testId);
  if (!t) return refuse(SAY.noTest);
  const planned = SIZES.some((s) => s === t.planned) ? t.planned : 40;
  return saveDraft(ctx, t.projectId, { question: t.question, workType: t.workType, label: t.label, one: t.one, many: t.many, planned, ways: t.ways });
}

/**
 * Deletes the test and everything it wrote. It ends the test first, so no new draw can enter. The
 * test record goes before the last sweep: any writer still under way checks afterwards and removes
 * what it wrote (`undoIfGone`), and the sweep catches what landed before.
 */
export async function deleteTest(ctx: Ctx, testId: string): Promise<Result<null>> {
  const m = await managed(ctx, testId);
  if (!m.ok) return m;
  const t = m.data;
  if (t.status !== 'ended') {
    t.status = 'ended';
    t.ended = { at: ctx.now(), how: 'stopped', finished: 0 };
    await saveTest(ctx, t);
  }
  await letGo(ctx, t);
  await sweep(ctx, t);
  const tip = keys.tip(t.projectId, t.workType.id);
  if ((await ctx.store.get(tip)) === t.id) await ctx.store.delete(tip);
  await ctx.store.delete(keys.listed(t.projectId, t.id));
  await ctx.store.delete(keys.test(t.id));
  await sweep(ctx, t);
  await publish(ctx);
  return done(null);
}

/** Removes every piece, answer, item mark, guess and summary of a test. */
async function sweep(ctx: Ctx, t: Test): Promise<void> {
  const { seen } = await readPlaces(ctx, t);
  const placed = [...Array(seen.length).keys()];
  const keysToGo = new Set([
    ...placed.flatMap((n) => [placeKeys.piece(t.id, n), placeKeys.answer(t.id, n)]),
    ...seen.flatMap((p) => (p ? [placeKeys.item(p.issueId)] : [])),
    sumKeys.sum(t.id), sumKeys.rev(t.id),
  ]);
  // Listing is used here only to find what to clean up, never to decide anything. It may lag:
  // a left-out mark it misses points at a test that no longer exists, which reads as "not in a test".
  for (const { key, value } of await ctx.store.list<ItemMark>('item:')) if (value.testId === t.id) keysToGo.add(key);
  for (const { key } of await ctx.store.list(`guess:${t.id}:`)) keysToGo.add(key);
  for (const key of keysToGo) await ctx.store.delete(key);
  // The item property keeps the panel on drawn items; with the test gone it would show an empty panel.
  for (const p of seen) if (p) await ctx.jira.unmarkDrawn(p.issueId);
}

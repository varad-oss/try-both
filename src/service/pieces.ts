import { drawLots } from '../engine/index';
import { checkMinutes, type Piece, type Test } from '../core/model';
import { SAY } from '../core/words';
import type { Item } from '../ports/jira';
import { done, refuse, type Ctx, type Result } from './context';
import { keys as testKeys, loadTest, publish, type KindEntry } from './tests';

/** What the key `item:{issueId}` holds. Without `n` and `out`, a draw has begun but has no place yet. */
export interface ItemMark { testId: string; n?: number; out?: { reason: string; by: string; at: number } }

export const keys = {
  item: (issueId: string) => `item:${issueId}`,
  piece: (testId: string, n: number) => `piece:${testId}:${String(n).padStart(4, '0')}`,
};

const GROUP = 25;
const REASON = 200;

/**
 * Reads the places from 0 up, in groups, until a group has a gap. Returns the pieces seen and the
 * first empty place seen. A group read is not one moment, so places after that one may be filled:
 * the walk must start at the first empty place, never at the number counted.
 */
export async function readPlaces(ctx: Ctx, t: Test): Promise<{ seen: (Piece | undefined)[]; firstEmpty: number }> {
  const seen: (Piece | undefined)[] = [];
  for (let from = 0; from < t.planned; from += GROUP) {
    const places = [...Array(Math.min(GROUP, t.planned - from)).keys()].map((i) => from + i);
    const group = await ctx.store.getMany<Piece>(places.map((n) => keys.piece(t.id, n)));
    seen.push(...group);
    const gap = group.indexOf(undefined);
    if (gap >= 0) return { seen, firstEmpty: from + gap };
  }
  return { seen, firstEmpty: t.planned };
}

/** Whether an item may enter this test: its kind, its label, and created after the start. */
export function belongs(t: Test, item: Item): boolean {
  const from = t.resumedAt ?? t.startedAt;
  return (
    t.status === 'running' && from !== undefined &&
    item.projectId === t.projectId && item.workTypeId === t.workType.id &&
    (t.label === '' || item.labels.includes(t.label)) && item.created >= from
  );
}

/** The running test this item could enter, if any. */
async function testFor(ctx: Ctx, item: Item): Promise<Test | undefined> {
  const id = await ctx.store.get<string>(testKeys.kind(item.projectId, item.workTypeId));
  const t = id === undefined ? undefined : await loadTest(ctx, id);
  return t && belongs(t, item) ? t : undefined;
}

/** The item as this person sees it, if they may edit it. */
async function editable(ctx: Ctx, itemId: string): Promise<Result<Item>> {
  const item = await ctx.jira.item(itemId);
  if (!item) return refuse(SAY.cantOpen);
  if (!(await ctx.jira.rights(item.projectId)).edit) return refuse(SAY.mayNotDraw);
  return done(item);
}

export async function draw(ctx: Ctx, itemId: string, expected: number): Promise<Result<Piece>> {
  const minutes = checkMinutes(expected);
  if (!minutes.ok) return refuse(minutes.errors.minutes ?? '', minutes.errors);
  const got = await editable(ctx, itemId);
  if (!got.ok) return got;
  const item = got.data;

  let mark = await ctx.store.get<ItemMark>(keys.item(item.id));
  let t: Test | undefined;
  if (!mark) {
    t = await testFor(ctx, item);
    if (!t) return refuse(SAY.notInTest);
    if (!(await ctx.store.setNew(keys.item(item.id), { testId: t.id } satisfies ItemMark))) {
      mark = await ctx.store.get<ItemMark>(keys.item(item.id));
    }
  }
  if (mark) {
    t = await loadTest(ctx, mark.testId);
    if (!t) return refuse(SAY.notInTest);
    if (mark.out) return refuse(SAY.leftOut(t.one, mark.out.reason));
    if (mark.n !== undefined) {
      const piece = await ctx.store.get<Piece>(keys.piece(t.id, mark.n));
      if (piece) return done(piece);
    }
    if (t.status !== 'running') return refuse(SAY.notRunning);
  }
  if (!t) return refuse(SAY.notInTest);

  const { seen, firstEmpty } = await readPlaces(ctx, t);
  let piece = seen.find((p) => p?.issueId === item.id);
  for (let n = firstEmpty; !piece && n < t.planned; n++) {
    const mine: Piece = {
      n, issueId: item.id, issueKey: item.key, way: drawLots(t.seed, t.planned)[n]!,
      maker: ctx.me, expected: minutes.value, drawnAt: ctx.now(),
    };
    if (await ctx.store.setNew(keys.piece(t.id, n), mine)) piece = mine;
    else {
      const theirs = await ctx.store.get<Piece>(keys.piece(t.id, n));
      if (theirs?.issueId === item.id) piece = theirs;
    }
  }
  if (!piece) {
    await ctx.store.delete(keys.item(item.id));
    await removeKind(ctx, t.id);
    return refuse(SAY.allDrawn(t.planned, t.many));
  }

  await ctx.store.set(keys.item(item.id), { testId: t.id, n: piece.n } satisfies ItemMark);
  await ctx.jira.markDrawn(item.id);
  if (piece.n === t.planned - 1) await removeKind(ctx, t.id);
  return done(piece);
}

/** Takes a test out of the app property: its lots are gone, or it has ended. */
export async function removeKind(ctx: Ctx, testId: string): Promise<void> {
  const kinds = (await ctx.store.get<KindEntry[]>(testKeys.kinds)) ?? [];
  if (kinds.some((k) => k.testId === testId)) {
    await ctx.store.set(testKeys.kinds, kinds.filter((k) => k.testId !== testId));
  }
  await publish(ctx);
}

export async function leaveOut(ctx: Ctx, itemId: string, reason: string): Promise<Result<null>> {
  const why = typeof reason === 'string' ? reason.trim() : '';
  if (why === '') return refuse(SAY.sayWhy, { reason: SAY.sayWhy });
  if (why.length > REASON) return refuse(SAY.checkFields, { reason: `Use at most ${REASON} characters.` });
  const got = await editable(ctx, itemId);
  if (!got.ok) return got;
  const item = got.data;

  const before = await ctx.store.get<ItemMark>(keys.item(item.id));
  const t = before ? await loadTest(ctx, before.testId) : await testFor(ctx, item);
  if (!t) return refuse(SAY.notInTest);
  const out: ItemMark = { testId: t.id, out: { reason: why, by: ctx.me, at: ctx.now() } };
  if (!before && (await ctx.store.setNew(keys.item(item.id), out))) return done(null);

  const now = await ctx.store.get<ItemMark>(keys.item(item.id));
  if (now?.out) return done(null);
  return refuse(SAY.stays(t.one));
}

export async function putBack(ctx: Ctx, itemId: string): Promise<Result<null>> {
  const got = await editable(ctx, itemId);
  if (!got.ok) return got;
  const mark = await ctx.store.get<ItemMark>(keys.item(got.data.id));
  const t = mark ? await loadTest(ctx, mark.testId) : undefined;
  if (!mark || !t) return refuse(SAY.notInTest);
  if (!mark.out) return refuse(mark.n === undefined ? SAY.notLeftOut(t.one) : SAY.stays(t.one));
  await ctx.store.delete(keys.item(got.data.id));
  return done(null);
}

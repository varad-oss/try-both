import { checkMinutes, type Answer, type Piece, type Test, type Use } from '../core/model';
import { clockMinutes } from '../core/time';
import { SAY } from '../core/words';
import { skipGuess } from './guesses';
import type { Item } from '../ports/jira';
import { done, refuse, type Ctx, type Result } from './context';
import { placeKeys, undoIfGone, type ItemMark } from './places';
import { loadTest } from './tests';

const REASON = 200;

interface Found { item: Item; t: Test; piece: Piece }

/** The drawn piece of an item this person can open. */
async function found(ctx: Ctx, itemId: string): Promise<Result<Found>> {
  const item = await ctx.jira.item(itemId);
  if (!item) return refuse(SAY.cantOpen);
  const mark = await ctx.store.get<ItemMark>(placeKeys.item(item.id));
  const t = mark ? await loadTest(ctx, mark.testId) : undefined;
  if (!mark || !t) return refuse(SAY.notInTest);
  const piece = mark.n === undefined ? undefined : await ctx.store.get<Piece>(placeKeys.piece(t.id, mark.n));
  if (!piece) return refuse(SAY.notDrawn(t.one));
  return done({ item, t, piece });
}

/** The maker's own piece, in a running test, not cancelled. */
async function mine(ctx: Ctx, itemId: string): Promise<Result<Found>> {
  const f = await found(ctx, itemId);
  if (!f.ok) return f;
  const { t, piece } = f.data;
  if (t.status !== 'running') return refuse(SAY.ended);
  if (piece.maker !== ctx.me) return refuse(SAY.onlyMaker);
  if (piece.cancelled !== undefined) return refuse(SAY.cancelled(t.one));
  return f;
}

async function save(ctx: Ctx, t: Test, piece: Piece): Promise<Result<Piece>> {
  await ctx.store.set(placeKeys.piece(t.id, piece.n), piece);
  if (await undoIfGone(ctx, t.id, [placeKeys.piece(t.id, piece.n)])) return refuse(SAY.notInTest);
  return done(piece);
}

function reasonOf(reason: unknown): Result<string> {
  const why = typeof reason === 'string' ? reason.trim() : '';
  if (why === '') return refuse(SAY.sayWhy, { reason: SAY.sayWhy });
  if (why.length > REASON) return refuse(SAY.checkFields, { reason: `Use at most ${REASON} characters.` });
  return done(why);
}

/** The maker works another way. The piece still counts for the way it drew. */
export async function anotherWay(ctx: Ctx, itemId: string, reason: string): Promise<Result<Piece>> {
  const why = reasonOf(reason);
  if (!why.ok) return why;
  const f = await mine(ctx, itemId);
  if (!f.ok) return f;
  return save(ctx, f.data.t, { ...f.data.piece, otherWay: why.data });
}

export interface HandOver { minutes: number; to: string; comment: boolean; timeZone: string }

export async function handOver(ctx: Ctx, itemId: string, h: HandOver): Promise<Result<Piece>> {
  const f = await mine(ctx, itemId);
  if (!f.ok) return f;
  const { item, t, piece } = f.data;
  if (piece.handed) return piece.handed.to === (t.sample ? ctx.me : h.to) ? done(piece) : refuse(SAY.handedAlready(t.one));
  const minutes = checkMinutes(h.minutes);
  if (!minutes.ok) return refuse(minutes.errors.minutes ?? '', minutes.errors);
  // In the sample one person plays both roles: it goes to the maker, with no comment.
  const to = t.sample ? ctx.me : h.to;
  if (!t.sample && (typeof to !== 'string' || to === '' || to === ctx.me)) return refuse(SAY.notMine);
  const name = (await ctx.jira.names([to]))[to] ?? 'They';
  if (!t.sample && !(await ctx.jira.canSee(to, item.key))) return refuse(SAY.cantSee(name));

  const timeZone = typeof h.timeZone === 'string' ? h.timeZone : 'UTC';
  const handed = { at: ctx.now(), minutes: minutes.value, clock: clockMinutes(piece.drawnAt, ctx.now(), timeZone), to };
  const r = await save(ctx, t, { ...piece, handed });
  if (r.ok && !t.sample && h.comment === true && !(await ctx.jira.comment(item.id, { id: h.to, name }, SAY.handOverNote(t.one)))) {
    return { ...r, note: SAY.commentFailed(name) };
  }
  return r;
}

/** The maker corrects the time they spent, after hand-over. */
export async function changeTime(ctx: Ctx, itemId: string, minutes: number): Promise<Result<Piece>> {
  const f = await mine(ctx, itemId);
  if (!f.ok) return f;
  const { t, piece } = f.data;
  if (!piece.handed) return refuse(SAY.notHanded(t.one));
  const m = checkMinutes(minutes);
  if (!m.ok) return refuse(m.errors.minutes ?? '', m.errors);
  return save(ctx, t, { ...piece, handed: { ...piece.handed, minutes: m.value } });
}

/** The work was cancelled before hand-over. The piece then counts as missing. */
export async function cancel(ctx: Ctx, itemId: string): Promise<Result<Piece>> {
  const f = await mine(ctx, itemId);
  if (!f.ok) return f;
  const { t, piece } = f.data;
  if (piece.handed) return refuse(SAY.handedAlready(t.one));
  return save(ctx, t, { ...piece, cancelled: ctx.now() });
}

/** Someone who may edit the item becomes its maker, before hand-over. The way stays. */
export async function takeOver(ctx: Ctx, itemId: string): Promise<Result<Piece>> {
  const f = await found(ctx, itemId);
  if (!f.ok) return f;
  const { item, t, piece } = f.data;
  if (t.status !== 'running') return refuse(SAY.ended);
  if (!(await ctx.jira.rights(item.projectId)).edit) return refuse(SAY.mayNotDraw);
  if (piece.maker === ctx.me) return refuse(SAY.yoursAlready);
  if (piece.cancelled !== undefined) return refuse(SAY.cancelled(t.one));
  if (piece.handed) return refuse(SAY.handedAlready(t.one));
  const r = await save(ctx, t, { ...piece, maker: ctx.me });
  // The new maker now knows the way, so a guess from them would no longer be a guess.
  // In the sample nobody guesses, and its removal clears no guesses.
  if (r.ok && !t.sample) await skipGuess(ctx, t.id);
  return r;
}

const USES: readonly Use[] = ['asis', 'fixed', 'redone'];

/** The next person says how they could use it. They may correct their own answer later. */
export async function answer(ctx: Ctx, itemId: string, a: { use: Use; minutes: number }): Promise<Result<null>> {
  const f = await found(ctx, itemId);
  if (!f.ok) return f;
  const { t, piece } = f.data;
  if (t.status !== 'running') return refuse(SAY.endedAnswer);
  if (piece.maker === ctx.me && !t.sample) return refuse(SAY.someoneElse);
  if (piece.cancelled !== undefined) return refuse(SAY.cancelled(t.one));
  if (!piece.handed) return refuse(SAY.notHanded(t.one));
  if (!USES.includes(a.use)) return refuse(SAY.chooseUse, { use: SAY.chooseUse });
  let minutes = 0;
  if (a.use !== 'asis') {
    const m = checkMinutes(a.minutes);
    if (!m.ok) return refuse(m.errors.minutes ?? '', m.errors);
    minutes = m.value;
  }
  const mineNow: Answer = { by: ctx.me, at: ctx.now(), use: a.use, minutes };
  const key = placeKeys.answer(t.id, piece.n);
  if (!(await ctx.store.setNew(key, mineNow))) {
    const before = await ctx.store.get<Answer>(key);
    if (before?.by !== ctx.me) return refuse(SAY.answeredAlready);
    await ctx.store.set(key, mineNow);
  }
  return (await undoIfGone(ctx, t.id, [key])) ? refuse(SAY.notInTest) : done(null);
}

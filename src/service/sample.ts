import { newId, type Answer, type Piece, type Test } from '../core/model';
import { testView } from '../core/page';
import { ALL, OPENS, SAMPLE_LABEL, SAMPLE_TEST, sampleAt, type Own, type SampleFrame, type SampleMoment, type SampleView } from '../core/sample';
import { SAY } from '../core/words';
import { done, refuse, type Ctx, type Result } from './context';
import { placeKeys, readPlaces, type ItemMark } from './places';
import { sumKeys } from './results';
import { keys as testKeys, loadTest } from './tests';

export { SAMPLE_LABEL };
const PROJECT = /^\d{1,11}$/;
/** The sample's own test, one per project. It holds only the visitor's pieces and is never listed. */
export const sampleId = (projectId: string) => `ts${projectId.padStart(11, '0')}`;
const stateKey = (projectId: string) => `sample:${projectId}`;

/** How far the sample has been played, and the items made to try it. */
interface SampleState { played: boolean; items: { id: string; key: string }[] }


/** The project's sample test, if someone has tried the sample on an item. */
async function sampleTest(ctx: Ctx, projectId: string): Promise<Test | undefined> {
  const t = await loadTest(ctx, sampleId(projectId));
  return t?.sample && t.projectId === projectId ? t : undefined;
}

async function stateOf(ctx: Ctx, projectId: string): Promise<SampleState> {
  return (await ctx.store.get<SampleState>(stateKey(projectId))) ?? { played: false, items: [] };
}

/** The visitor's own pieces, with their answers, as the store holds them. */
async function ownPieces(ctx: Ctx, t: Test | undefined): Promise<Own[]> {
  if (!t) return [];
  const pieces = (await readPlaces(ctx, t)).seen.filter((p): p is Piece => p !== undefined);
  const answers = await ctx.store.getMany<Answer>(pieces.map((p) => placeKeys.answer(t.id, p.n)));
  return pieces.map((piece, i) => ({ piece, ...(answers[i] && { answer: answers[i] }) }));
}

async function momentsOf(ctx: Ctx, projectId: string, ns: readonly number[]): Promise<Result<{ moments: SampleMoment[]; own: Own[]; create: boolean }>> {
  if (!PROJECT.test(projectId)) return refuse(SAY.noProject);
  const rights = await ctx.jira.rights(projectId);
  if (!rights.see) return refuse(SAY.noProject);
  const own = await ownPieces(ctx, await sampleTest(ctx, projectId));
  const moments = ns.map((n) => sampleAt(n, {
    own, realNow: ctx.now(), id: sampleId(projectId), projectId, workType: { id: '', name: SAMPLE_TEST.one },
    may: { manage: false, create: rights.create }, me: ctx.me, mine: null, coverage: null,
  }));
  return done({ moments, own, create: rights.create });
}

async function titlesOf(ctx: Ctx, base: Record<string, string>, own: readonly Own[]): Promise<Record<string, string>> {
  return { ...base, ...(own.length > 0 ? await ctx.jira.titles(own.map((o) => o.piece.issueId)) : {}) };
}

/** The sample team as it stands: on day 9 at first, at the end once played. Made-up numbers, the real engine. */
export async function openSample(ctx: Ctx, projectId: string): Promise<Result<SampleView>> {
  const state = PROJECT.test(projectId) ? await stateOf(ctx, projectId) : { played: false, items: [] };
  const got = await momentsOf(ctx, projectId, [state.played ? ALL : OPENS]);
  if (!got.ok) return got;
  const m = got.data.moments[0]!;
  return done({ day: m.day, view: testView(m.input), titles: await titlesOf(ctx, m.titles, got.data.own), items: state.items.map((i) => ({ key: i.key })) });
}

/** The sample as the page shows it, but only where someone here played it or tried it on an item, and has not removed it. */
export async function sampleIfOut(ctx: Ctx, projectId: string): Promise<Result<SampleView> | undefined> {
  if (!PROJECT.test(projectId)) return undefined;
  const state = await stateOf(ctx, projectId);
  return state.played || state.items.length > 0 ? openSample(ctx, projectId) : undefined;
}

/** The next two weeks, one view for each piece that comes in. One call; the page shows them in turn. */
export async function playSample(ctx: Ctx, projectId: string): Promise<Result<{ frames: SampleFrame[]; titles: Record<string, string> }>> {
  const ns = Array.from({ length: ALL - OPENS }, (_, i) => OPENS + 1 + i);
  const got = await momentsOf(ctx, projectId, ns);
  if (!got.ok) return got;
  const state = await stateOf(ctx, projectId);
  if (!state.played) await ctx.store.set(stateKey(projectId), { ...state, played: true } satisfies SampleState);
  const last = got.data.moments[got.data.moments.length - 1]!;
  return done({
    frames: got.data.moments.map((m) => ({ day: m.day, view: testView(m.input) })),
    titles: await titlesOf(ctx, last.titles, got.data.own),
  });
}

/** Where the sample stands, for the panel of a sample item. */
export async function sampleProgress(ctx: Ctx, projectId: string): Promise<{ finished: number; planned: number }> {
  const state = await stateOf(ctx, projectId);
  const got = await momentsOf(ctx, projectId, [state.played ? ALL : OPENS]);
  if (!got.ok) return { finished: 0, planned: ALL };
  const s = got.data.moments[0]!.input;
  return { finished: s.summary.progress.finished, planned: s.test.planned };
}

/** Makes one labelled sample item that one person can play as maker and as next person. */
export async function trySampleItem(ctx: Ctx, projectId: string): Promise<Result<{ key: string }>> {
  if (!PROJECT.test(projectId)) return refuse(SAY.noProject);
  if (!(await ctx.jira.rights(projectId)).create) return refuse(SAY.maySample);
  const types = await ctx.jira.workTypes(projectId);
  const type = types.find((t) => t.name.toLowerCase() === 'task') ?? types[0];
  if (!type) return refuse(SAY.failed);
  const item = await ctx.jira.createItem(projectId, type.id, `[Sample] A ${SAMPLE_TEST.one} to try Try Both on`, SAMPLE_LABEL);
  if (!item) return refuse(SAY.failed);

  const id = sampleId(projectId);
  if (!(await sampleTest(ctx, projectId))) {
    const t: Test = {
      id, projectId, question: SAMPLE_TEST.question, workType: { id: type.id, name: type.name }, label: SAMPLE_LABEL,
      ways: { A: { ...SAMPLE_TEST.ways.A }, B: { ...SAMPLE_TEST.ways.B } }, one: SAMPLE_TEST.one, many: SAMPLE_TEST.many,
      planned: ALL, status: 'running', seed: newId('', 32, ctx.random), createdBy: ctx.me, createdAt: ctx.now(), startedAt: ctx.now(), sample: true,
    };
    // Not listed: the sample never shows among the project's tests.
    await ctx.store.setNew(testKeys.test(id), t);
  }
  await ctx.store.setNew(placeKeys.item(item.id), { testId: id } satisfies ItemMark);
  await ctx.jira.markDrawn(item.id);
  const state = await stateOf(ctx, projectId);
  await ctx.store.set(stateKey(projectId), { ...state, items: [...state.items, { id: item.id, key: item.key }] } satisfies SampleState);
  return done({ key: item.key });
}

/** Takes the sample away: its items, where this person may delete them, and every key it wrote. */
export async function removeSample(ctx: Ctx, projectId: string): Promise<Result<{ left: string[] }>> {
  if (!PROJECT.test(projectId)) return refuse(SAY.noProject);
  const rights = await ctx.jira.rights(projectId);
  if (!rights.create && !rights.delete) return refuse(SAY.maySample);
  const id = sampleId(projectId);
  const state = await stateOf(ctx, projectId);
  const t = await sampleTest(ctx, projectId);
  const own = await ownPieces(ctx, t);
  const items = new Map(state.items.map((i) => [i.id, i.key]));
  for (const { piece } of own) items.set(piece.issueId, piece.issueKey);

  const left: string[] = [];
  for (const [itemId, key] of items) {
    if (!(rights.delete && (await ctx.jira.deleteItem(itemId)))) {
      await ctx.jira.unmarkDrawn(itemId);
      left.push(key);
    }
    await ctx.store.delete(placeKeys.item(itemId));
    await ctx.store.delete(testKeys.out(id, itemId));
  }
  for (const { piece } of own) {
    await ctx.store.delete(placeKeys.piece(id, piece.n));
    await ctx.store.delete(placeKeys.answer(id, piece.n));
  }
  for (const key of [sumKeys.sum(id), sumKeys.rev(id), sumKeys.checked(id), testKeys.test(id), stateKey(projectId)]) await ctx.store.delete(key);
  return left.length === 0 ? done({ left }) : { ok: true, data: { left }, note: SAY.deleteYourself(left) };
}

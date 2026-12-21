import type { Test } from '../core/model';
import type { DraftView } from '../core/functions';
import { testView, type PageInput, type TestList, type TestRow, type TestView } from '../core/page';
import { SHAPE, type Summary } from '../core/summary';
import { SAY } from '../core/words';
import { done, refuse, type Ctx, type Result } from './context';
import { guessKey, type GuessRecord } from './guesses';
import { placeKeys, type ItemMark } from './places';
import { rebuild, summary, sumKeys } from './results';
import { keys, loadTest, publicTest } from './tests';

const RECENT_DAYS = 28;
const DAY = 86_400_000;

/** A test is reached only from its own project's page. */
export async function inProject(ctx: Ctx, projectId: string, testId: unknown): Promise<boolean> {
  return (await loadTest(ctx, testId, projectId)) !== undefined;
}

/** The summary's number, so an open page knows when to read again. */
export async function getRev(ctx: Ctx, projectId: string, testId: unknown): Promise<Result<number>> {
  const t = await loadTest(ctx, testId, projectId);
  if (!t || !(await ctx.jira.rights(projectId)).see) return refuse(SAY.noTest);
  return done((await ctx.store.get<number>(sumKeys.rev(t.id))) ?? 0);
}

/** How many items of one kind were created in the last 28 days, for planning a test's size. */
export async function countRecent(ctx: Ctx, projectId: string, workTypeId: string, label: string): Promise<Result<{ count: number }>> {
  if (!(await ctx.jira.rights(projectId)).see) return refuse(SAY.cantOpen);
  const count = await ctx.jira.countCreated({ projectId, workTypeId, label, since: ctx.now() - RECENT_DAYS * DAY });
  return done({ count });
}

export async function workTypes(ctx: Ctx, projectId: string): Promise<Result<{ id: string; name: string }[]>> {
  if (!(await ctx.jira.rights(projectId)).see) return refuse(SAY.cantOpen);
  return done(await ctx.jira.workTypes(projectId));
}

/** After a change on an item: the summary of its test is rebuilt, so pages and the label follow. */
export async function afterItemChange(ctx: Ctx, itemId: string): Promise<void> {
  const mark = await ctx.store.get<ItemMark>(placeKeys.item(itemId));
  if (mark && (await loadTest(ctx, mark.testId))) await rebuild(ctx, mark.testId);
}

/** The tests of the project in the context. Listing may lag a few seconds; it only fills the screen. */
export async function listTests(ctx: Ctx, projectId: string): Promise<Result<TestList>> {
  const rights = await ctx.jira.rights(projectId);
  if (!rights.see) return refuse(SAY.cantOpen);
  const ids = (await ctx.store.list(`in:${projectId}:`)).map((e) => e.key.slice(`in:${projectId}:`.length));
  const tests = await ctx.store.getMany<Test>(ids.map((id) => keys.test(id)));
  const sums = await ctx.store.getMany<Summary>(ids.map((id) => sumKeys.sum(id)));
  const rows: TestRow[] = [];
  for (const [i, t] of tests.entries()) {
    if (!t || t.projectId !== projectId) continue;
    // A started test without a kept summary gets one now, once.
    const sum = t.status === 'draft' ? undefined : (sums[i]?.v === SHAPE ? sums[i] : await summary(ctx, t.id));
    rows.push({
      id: t.id, question: t.question, status: t.status, one: t.one, many: t.many, workTypeId: t.workType.id,
      ways: { A: { name: t.ways.A.name }, B: { name: t.ways.B.name } },
      ...(t.startedAt !== undefined && { startedAt: t.startedAt }),
      ...(t.ended && { ended: { at: t.ended.at } }),
      ...(t.decision && { decision: { choice: t.decision.choice, at: t.decision.at, showOnNew: t.decision.showOnNew } }),
      planned: t.planned,
      ...(sum && { verdict: sum.judgement.verdict }),
      sentence: sum?.judgement.sentence ?? null,
    });
  }
  // Drafts first, then newest started; ties keep a fixed order by id.
  const started = (r: TestRow) => r.startedAt ?? Number.MAX_SAFE_INTEGER;
  rows.sort((a, b) => started(b) - started(a) || a.id.localeCompare(b.id));
  return done({ tests: rows, may: { manage: rights.manage, create: rights.create } });
}

/** One test as this person may see it. */
export async function getTest(ctx: Ctx, projectId: string, testId: unknown): Promise<Result<TestView>> {
  const t = await loadTest(ctx, testId, projectId);
  if (!t) return refuse(SAY.noTest);
  const rights = await ctx.jira.rights(projectId);
  if (!rights.see) return refuse(SAY.noTest);
  const s = await summary(ctx, t.id);
  const input: PageInput = {
    test: (await loadTest(ctx, t.id)) ?? t,
    summary: s,
    may: { manage: rights.manage, create: rights.create },
    guesses: await guesses(ctx, t.id),
    coverage: await coverage(ctx, t, s),
    me: ctx.me,
  };
  const view = testView(input);
  // A title in a lane tells which way its item drew, so titles come only once that is no secret.
  if (input.test.status === 'ended' || input.test.sample) {
    const ids = [...view.lanes.A.sticks, ...view.lanes.B.sticks].flatMap((st) => (st.issueId ? [st.issueId] : []));
    view.titles = ids.length > 0 ? await ctx.jira.titles(ids) : {};
  }
  return done(view);
}

/** This person's own guess, and how many named a way. The split is passed on only once the test has ended. */
async function guesses(ctx: Ctx, testId: string): Promise<PageInput['guesses']> {
  const mine = await ctx.store.get<GuessRecord>(guessKey(testId, ctx.me));
  // Counting for the screen only; the listing decides nothing.
  const all = (await ctx.store.list<GuessRecord>(`guess:${testId}:`)).map((e) => e.value);
  const totals = { A: 0, B: 0 };
  for (const g of all) if ('way' in g) totals[g.way]++;
  return { mine: mine === undefined ? null : 'way' in mine ? mine.way : 'skipped', count: totals.A + totals.B, totals };
}

/** Items of the kind finished in Jira since the start, and how many of them drew a way. */
async function coverage(ctx: Ctx, t: Test, s: Summary): Promise<PageInput['coverage']> {
  if (t.startedAt === undefined) return null;
  const q = { projectId: t.projectId, workTypeId: t.workType.id, label: t.label, since: t.startedAt, ...(t.ended && { until: t.ended.at }) };
  const doneCount = await ctx.jira.countDone(q);
  if (doneCount === 0) return null;
  const through = await ctx.jira.countDone({ ...q, among: s.pieces.map((p) => p.issueId) });
  return { through, done: doneCount };
}

/** A draft as its form needs it, for people who may plan tests here. */
export async function getDraft(ctx: Ctx, projectId: string, testId: unknown): Promise<Result<DraftView>> {
  const t = await loadTest(ctx, testId, projectId);
  if (!t) return refuse(SAY.noTest);
  if (!(await ctx.jira.rights(projectId)).create) return refuse(SAY.mayNotPlan);
  if (t.status !== 'draft') return refuse(SAY.started);
  return done(publicTest(t));
}

import type { Use, Way } from '../core/model';
import { SAY } from '../core/words';
import { refuse, type Ctx, type Result } from '../service/context';
import { guess } from '../service/guesses';
import { answer, anotherWay, cancel, changeTime, handOver, takeOver } from '../service/life';
import { afterItemChange, countRecent, getDraft, getRev, getTest, inProject, listTests, workTypes } from '../service/page';
import { getPanel } from '../service/panel';
import { draw, leaveOut, putBack } from '../service/pieces';
import { decide, deleteTest, drawMore, rebuild, stopTest, testAgain } from '../service/results';
import { openSample, playSample, removeSample, trySampleItem } from '../service/sample';
import { publicTest, saveDraft, startTest } from '../service/tests';
import type { Test } from '../core/model';

/** What Forge hands a resolver function. Only the context says who asks and where. */
export interface Req {
  payload?: unknown;
  context: {
    accountId?: string;
    timezone?: string;
    extension?: { issue?: { id?: string | number }; project?: { id?: string | number } };
  };
}

interface Input { p: Record<string, unknown>; itemId: string; projectId: string; timeZone: string }
type Fn = (ctx: Ctx, i: Input) => Promise<Result<unknown>>;

/** Who asks, from Forge's context. Never from the payload. */
export function who(req: Req): string | null {
  const id = req.context?.accountId;
  return typeof id === 'string' && id.length > 0 ? id : null;
}

const str = (v: unknown): string => (typeof v === 'string' ? v : '');
const num = (v: unknown): number => (typeof v === 'number' ? v : Number.NaN);
/** The services check these values; anything else becomes a value they refuse. */
const asWay = (v: unknown): Way | null => (v === null ? null : (str(v) as Way));
const asUse = (v: unknown): Use => str(v) as Use;

const shown = async (r: Result<Test>): Promise<Result<unknown>> => (r.ok ? { ok: true, data: publicTest(r.data) } : r);

/** After a saved change on an item. A summary that fails to rebuild now heals at the next read, so it is no failure. */
export async function settle(ctx: Ctx, itemId: string): Promise<void> {
  try {
    await afterItemChange(ctx, itemId);
  } catch (e) {
    if (isConsent(e)) throw e;
    console.error('Try Both: summary after a change failed', describe(e));
  }
}

/** A change on the item in the context; on success the summary is rebuilt and the new panel returned. */
const onItem = (change: (ctx: Ctx, i: Input) => Promise<Result<unknown>>): Fn => async (ctx, i) => {
  const r = await change(ctx, i);
  if (!r.ok) return r;
  await settle(ctx, i.itemId);
  const view = await getPanel(ctx, i.itemId, i.timeZone);
  return view.ok && r.note !== undefined ? { ...view, note: r.note } : view;
};

/** A change to a test, from its own project's page; on success its summary is rebuilt. */
const onTest = (change: (ctx: Ctx, testId: string, i: Input) => Promise<Result<Test>>): Fn => async (ctx, i) => {
  const testId = str(i.p.testId);
  if (!(await inProject(ctx, i.projectId, testId))) return refuse(SAY.noTest);
  const r = await change(ctx, testId, i);
  if (r.ok) await rebuild(ctx, r.data.id);
  return shown(r);
};

const FUNCTIONS: [string, Fn][] = [
  ['getPanel', (ctx, i) => getPanel(ctx, i.itemId, i.timeZone)],
  ['guess', async (ctx, i) => {
    if (!(await inProject(ctx, i.projectId, i.p.testId))) return refuse(SAY.noTest);
    const r = await guess(ctx, str(i.p.testId), asWay(i.p.way));
    // From the page there is no item, so there is no panel to give back.
    return r.ok && i.itemId !== '' ? getPanel(ctx, i.itemId, i.timeZone) : r;
  }],
  ['draw', onItem((ctx, i) => draw(ctx, i.itemId, num(i.p.expected)))],
  ['anotherWay', onItem((ctx, i) => anotherWay(ctx, i.itemId, str(i.p.reason)))],
  ['handOver', onItem((ctx, i) => handOver(ctx, i.itemId, { minutes: num(i.p.minutes), to: str(i.p.to), comment: i.p.comment === true, timeZone: i.timeZone }))],
  ['changeTime', onItem((ctx, i) => changeTime(ctx, i.itemId, num(i.p.minutes)))],
  ['cancel', onItem((ctx, i) => cancel(ctx, i.itemId))],
  ['takeOver', onItem((ctx, i) => takeOver(ctx, i.itemId))],
  ['answer', onItem((ctx, i) => answer(ctx, i.itemId, { use: asUse(i.p.use), minutes: num(i.p.minutes) }))],
  ['leaveOut', onItem((ctx, i) => leaveOut(ctx, i.itemId, str(i.p.reason)))],
  ['putBack', onItem((ctx, i) => putBack(ctx, i.itemId))],

  ['saveDraft', async (ctx, i) => {
    const testId = i.p.testId === undefined ? undefined : str(i.p.testId);
    return shown(await saveDraft(ctx, i.projectId, i.p.draft, testId));
  }],
  ['startTest', onTest((ctx, id) => startTest(ctx, id))],
  ['stopTest', onTest((ctx, id) => stopTest(ctx, id))],
  ['decide', onTest((ctx, id, i) => decide(ctx, id, asWay(i.p.choice) ?? 'free', i.p.showOnNew === true))],
  ['drawMore', onTest((ctx, id, i) => drawMore(ctx, id, num(i.p.count)))],
  ['testAgain', async (ctx, i) => (await inProject(ctx, i.projectId, i.p.testId)) ? shown(await testAgain(ctx, str(i.p.testId))) : refuse(SAY.noTest)],
  ['deleteTest', async (ctx, i) => (await inProject(ctx, i.projectId, i.p.testId)) ? deleteTest(ctx, str(i.p.testId)) : refuse(SAY.noTest)],
  ['getRev', (ctx, i) => getRev(ctx, i.projectId, i.p.testId)],
  ['listTests', (ctx, i) => listTests(ctx, i.projectId)],
  ['getTest', (ctx, i) => getTest(ctx, i.projectId, i.p.testId)],
  ['getDraft', (ctx, i) => getDraft(ctx, i.projectId, i.p.testId)],
  ['countRecent', (ctx, i) => countRecent(ctx, i.projectId, str(i.p.workTypeId), str(i.p.label))],
  ['workTypes', (ctx, i) => workTypes(ctx, i.projectId)],
  ['openSample', (ctx, i) => openSample(ctx, i.projectId)],
  ['playSample', (ctx, i) => playSample(ctx, i.projectId)],
  ['trySampleItem', (ctx, i) => trySampleItem(ctx, i.projectId)],
  ['removeSample', (ctx, i) => removeSample(ctx, i.projectId)],
];

export interface Table { ctxFor: (me: string) => Ctx; fns: Map<string, Fn> }

export function handlers(ctxFor: (me: string) => Ctx): Table {
  return { ctxFor, fns: new Map(FUNCTIONS) };
}

/** For the developer's log: what failed, cut short. Holds no payload and no stored record. */
export const describe = (e: unknown): string => {
  const err = e as { name?: unknown; code?: unknown; message?: unknown };
  return `${String(err?.name)} ${String(err?.code ?? '')} ${String(err?.message ?? '')}`.slice(0, 300);
};

/** Functions that only read. When one fails, nothing the person did was lost. */
const READS = new Set(['getPanel', 'getRev', 'listTests', 'getTest', 'getDraft', 'countRecent', 'workTypes', 'openSample']);

export const isConsent = (e: unknown): boolean =>
  e instanceof Error && (e.name === 'NEEDS_AUTHENTICATION_ERR' || e.message.includes('NEEDS_AUTHENTICATION_ERR'));

/**
 * Runs one function as the person in the context. The request for consent goes on to Forge
 * untouched; any other failure becomes one plain sentence that gives nothing away.
 */
export async function call(table: Table, name: string, req: Req): Promise<Result<unknown>> {
  const fn = table.fns.get(name);
  if (!fn) return refuse(SAY.unknown);
  const me = who(req);
  if (!me) return refuse(SAY.signIn);
  const ext = req.context.extension;
  const p = req.payload !== null && typeof req.payload === 'object' ? (req.payload as Record<string, unknown>) : {};
  const input: Input = { p, itemId: String(ext?.issue?.id ?? ''), projectId: String(ext?.project?.id ?? ''), timeZone: str(req.context.timezone) || 'UTC' };
  try {
    return await fn(table.ctxFor(me), input);
  } catch (e) {
    if (isConsent(e)) throw e;
    console.error(`Try Both: ${name} failed`, describe(e));
    return refuse(READS.has(name) ? SAY.notLoaded : SAY.failed);
  }
}

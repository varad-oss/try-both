import { checkDraft, newId, type Test } from '../core/model';
import { SAY } from '../core/words';
import type { Kind } from '../ports/jira';
import { done, refuse, type Ctx, type Result } from './context';

/** The running tests and chosen ways, each with its test. The app property is a copy of this. */
export type KindEntry = Kind & { testId: string };

export const keys = {
  test: (id: string) => `test:${id}`,
  listed: (projectId: string, id: string) => `in:${projectId}:${id}`,
  kind: (projectId: string, workTypeId: string) => `kind:${projectId}:${workTypeId}`,
  tip: (projectId: string, workTypeId: string) => `tip:${projectId}:${workTypeId}`,
  kinds: 'kinds',
};

const TEST_ID = /^t[0-9a-z]{12}$/;
const DIGITS = /^\d+$/;

export async function loadTest(ctx: Ctx, testId: unknown, projectId?: string): Promise<Test | undefined> {
  if (typeof testId !== 'string' || !TEST_ID.test(testId)) return undefined;
  const t = await ctx.store.get<Test>(keys.test(testId));
  return t && (projectId === undefined || t.projectId === projectId) ? t : undefined;
}

export async function saveTest(ctx: Ctx, t: Test): Promise<void> {
  await ctx.store.set(keys.test(t.id), t);
  await ctx.store.set(keys.listed(t.projectId, t.id), { status: t.status, question: t.question, at: ctx.now() });
}

export async function saveDraft(ctx: Ctx, projectId: string, input: unknown, testId?: string): Promise<Result<Test>> {
  if (!DIGITS.test(projectId)) return refuse(SAY.noTest);
  if (!(await ctx.jira.rights(projectId)).create) return refuse(SAY.mayNotPlan);
  const before = testId === undefined ? undefined : await loadTest(ctx, testId, projectId);
  if (testId !== undefined && !before) return refuse(SAY.noTest);
  if (before && before.status !== 'draft') return refuse(SAY.started);

  const checked = checkDraft(input);
  const errors = checked.ok ? {} : { ...checked.errors };
  if (checked.ok) {
    const types = await ctx.jira.workTypes(projectId);
    if (!types.some((t) => t.id === checked.value.workType.id)) errors.workType = 'Choose a work type.';
  }
  if (!checked.ok || Object.keys(errors).length > 0) return refuse(SAY.checkFields, errors);

  const t: Test = before
    ? { ...before, ...checked.value }
    : {
        ...checked.value,
        id: newId('t', 12, ctx.random),
        projectId,
        status: 'draft',
        seed: newId('', 32, ctx.random),
        createdBy: ctx.me,
        createdAt: ctx.now(),
      };
  await saveTest(ctx, t);
  return done(t);
}

export async function startTest(ctx: Ctx, testId: string): Promise<Result<Test>> {
  const t = await loadTest(ctx, testId);
  if (!t) return refuse(SAY.noTest);
  if (!(await ctx.jira.rights(t.projectId)).manage) return refuse(SAY.onlyAdmins);
  if (t.status === 'ended') return refuse(SAY.notRunning);

  if (t.status === 'draft') {
    const claimed = await claimKind(ctx, t);
    if (!claimed.ok) return claimed;
    t.status = 'running';
    t.startedAt = ctx.now();
    await saveTest(ctx, t);
  }
  await ensureKind(ctx, t);
  return done(t);
}

/** After the end: frees the kind's claim, if it is still this test's, and takes the kind out of the app property. */
export async function letGo(ctx: Ctx, t: Test): Promise<void> {
  const claim = keys.kind(t.projectId, t.workType.id);
  if ((await ctx.store.get<string>(claim)) === t.id) await ctx.store.delete(claim);
  await removeKind(ctx, t.id);
}

/** Claims the kind of work for this test. Only an ended or deleted test gives its claim up. */
export async function claimKind(ctx: Ctx, t: Test): Promise<Result<null>> {
  const claim = keys.kind(t.projectId, t.workType.id);
  if (await ctx.store.setNew(claim, t.id)) return done(null);
  const holderId = await ctx.store.get<string>(claim);
  if (holderId === t.id) return done(null);
  const holder = holderId === undefined ? undefined : await loadTest(ctx, holderId);
  // A holder that is still a draft is half-way through its own start: it is in the way too.
  if (holder && holder.status !== 'ended') return refuse(SAY.inTheWay(holder.workType.name, holder.question));
  // The claim of a test that ended or was deleted, left by a function that died half-way.
  await ctx.store.delete(claim);
  if (await ctx.store.setNew(claim, t.id)) return done(null);
  return refuse(SAY.inTheWay(t.workType.name, '(another test)'));
}

/**
 * Puts a running test's kind into the record `kinds`, replacing any other entry for the same kind
 * (a way chosen by an earlier test), then publishes. Opening a running test calls it to heal.
 */
export async function ensureKind(ctx: Ctx, t: Test): Promise<void> {
  const from = t.resumedAt ?? t.startedAt;
  if (t.status !== 'running' || from === undefined) return;
  const entry: KindEntry = { p: Number(t.projectId), t: Number(t.workType.id), l: t.label, s: from, testId: t.id };
  await setKind(ctx, entry);
  const tip = keys.tip(t.projectId, t.workType.id);
  if ((await ctx.store.get(tip)) !== undefined) await ctx.store.delete(tip);
}

/** Makes `entry` the only entry for its kind, and publishes. */
export async function setKind(ctx: Ctx, entry: KindEntry): Promise<void> {
  const kinds = (await ctx.store.get<KindEntry[]>(keys.kinds)) ?? [];
  const others = kinds.filter((k) => k.testId !== entry.testId && !(k.p === entry.p && k.t === entry.t));
  const same = kinds.find((k) => k.testId === entry.testId);
  if (!same || same.s !== entry.s || same.l !== entry.l || others.length !== kinds.length - 1) {
    await ctx.store.set(keys.kinds, [...others, entry]);
  }
  await publish(ctx);
}

/** Takes a test out of the app property: its lots are gone, or it has ended. */
export async function removeKind(ctx: Ctx, testId: string): Promise<void> {
  const kinds = (await ctx.store.get<KindEntry[]>(keys.kinds)) ?? [];
  if (kinds.some((k) => k.testId === testId)) {
    await ctx.store.set(keys.kinds, kinds.filter((k) => k.testId !== testId));
  }
  await publish(ctx);
}

/** Rewrites the app property from the record `kinds`. */
export async function publish(ctx: Ctx): Promise<void> {
  const kinds = (await ctx.store.get<KindEntry[]>(keys.kinds)) ?? [];
  await ctx.jira.publishKinds(kinds.map(({ p, t, l, s }) => ({ p, t, l, s })));
}

/** The part of a test that may leave the server, built field by field. */
export function publicTest(t: Test) {
  return {
    id: t.id,
    question: t.question,
    workType: { id: t.workType.id, name: t.workType.name },
    label: t.label,
    one: t.one,
    many: t.many,
    ways: { A: { ...t.ways.A }, B: { ...t.ways.B } },
    planned: t.planned,
    status: t.status,
    ...(t.startedAt !== undefined && { startedAt: t.startedAt }),
    ...(t.ended && { ended: { ...t.ended } }),
    ...(t.decision && { decision: { choice: t.decision.choice, at: t.decision.at, showOnNew: t.decision.showOnNew } }),
    ...(t.sample && { sample: true as const }),
  };
}
export type PublicTest = ReturnType<typeof publicTest>;

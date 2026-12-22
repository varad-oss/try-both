import type { DraftView, PageFunction, PageFunctions, Reply } from '../../../src/core/functions';
import { checkDraft, type Test, type Way } from '../../../src/core/model';
import { testView, type PageInput, type TestRow } from '../../../src/core/page';
import { SIZES } from '../../../src/engine/index';
import { sampleAt } from '../../../test/sample/sample-at';
import { ALL, OPENS, sampleAt as sampleMoment } from '../../../src/core/sample';
import sample from '../../../test/sample/sample-team.json';
import { scenes } from './scenes';

/**
 * Stands in for the server while developing. Serves the sample team (made-up data) through the real
 * engine, in the state the address asks for (`?show=`, one of the scenes, or loading and error).
 * What is done during a visit (guess, stop, decide, draw more, plan) is kept until the page reloads.
 */
const show = new URLSearchParams(location.search).get('show') ?? 'running';
const lag = new URLSearchParams(location.search).has('lag');

type Out<K extends PageFunction> = Reply<PageFunctions[K]['out']>;

/** Drafts saved in this visit, so a saved draft shows in the list. */
const saved = new Map<string, DraftView>();
/** What was done to a scene's test in this visit. */
const changed = new Map<string, { test: Partial<Test>; guess?: Way | 'skipped'; rev: number }>();
const TYPES = [{ id: '10042', name: 'Brief' }, { id: '10043', name: 'Task' }, { id: '10044', name: 'Story' }];
const RECENT: Record<string, number> = { '10042': 56, '10043': 3, '10044': 21 };

const draftRow = (d: DraftView): TestRow => ({ id: d.id, question: d.question, status: d.status, one: d.one, many: d.many, workTypeId: d.workType.id, ways: { A: { name: d.ways.A.name }, B: { name: d.ways.B.name } }, planned: d.planned, ...(d.startedAt !== undefined && { startedAt: d.startedAt }), sentence: d.status === 'draft' ? null : 'Too close to call so far.' });

const row = (i: PageInput): TestRow => ({
  id: i.test.id, question: i.test.question, status: i.test.status, one: i.test.one, many: i.test.many, workTypeId: i.test.workType.id,
  ways: { A: { name: i.test.ways.A.name }, B: { name: i.test.ways.B.name } }, planned: i.test.planned,
  ...(i.test.startedAt !== undefined && { startedAt: i.test.startedAt }),
  ...(i.test.ended && { ended: { at: i.test.ended.at } }),
  ...(i.test.decision && { decision: { choice: i.test.decision.choice, at: i.test.decision.at, showOnNew: i.test.decision.showOnNew } }),
  ...(i.test.status !== 'draft' && { verdict: i.summary.judgement.verdict }),
  sentence: i.test.status === 'draft' ? null : i.summary.judgement.sentence,
});

/** A scene's test with what was done to it in this visit. */
function apply(i: PageInput): PageInput {
  const c = changed.get(i.test.id);
  if (!c) return i;
  const test = { ...i.test, ...c.test } as Test;
  if (c.test.status === 'running') { delete test.ended; delete test.decision; }
  const guesses = c.guess === undefined ? i.guesses
    : { ...i.guesses, mine: c.guess, count: i.guesses.count + (c.guess === 'skipped' ? 0 : 1), totals: { ...i.guesses.totals, ...(c.guess !== 'skipped' && { [c.guess]: i.guesses.totals[c.guess] + 1 }) } };
  return { ...i, test, guesses, summary: { ...i.summary, rev: i.summary.rev + c.rev } };
}

function change(id: string, test: Partial<Test>, guess?: Way | 'skipped') {
  const c = changed.get(id) ?? { test: {}, rev: 0 };
  changed.set(id, { test: { ...c.test, ...test }, rev: c.rev + 1, ...(guess !== undefined ? { guess } : c.guess !== undefined && { guess: c.guess }) });
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const never = new Promise<never>(() => undefined);
const gone = { ok: false as const, say: 'This test no longer exists.' };

export async function call<K extends PageFunction>(name: K, payload: PageFunctions[K]['in']): Promise<Out<K>> {
  if (show === 'loading') return never;
  await wait(120);
  if (show === 'error' || (show === 'flaky' && name === 'getRev')) throw new Error('The fake server is down, as asked.');
  const all = (scenes[show] ?? scenes.running!)().map(apply);
  const p = payload as { testId?: string };
  const found = all.find((i) => i.test.id === p.testId);
  const may = { manage: show !== 'cannot-manage' && show !== 'planner', create: show !== 'cannot-manage' };
  const answers: { [N in PageFunction]?: () => Out<N> } = {
    // `?lag` acts like Forge's listing, which may lag a few seconds behind a save.
    listTests: () => ({ ok: true, data: { tests: [...(lag ? [] : [...saved.values()].map(draftRow)), ...all.map(row)], may } }),
    getTest: () => {
      const mine = saved.get(p.testId ?? '');
      // A test started in this visit: nothing drawn yet.
      const base = sampleAt(0, 'running');
      const { decision: _d, ...plain } = mine ?? {};
      const i = mine ? { ...base, test: { ...base.test, ...plain, seed: '', createdBy: '', createdAt: 0 } } : found;
      if (!i) return gone;
      const view = testView(i);
      // As the server does: titles only once the test has ended. The sample's titles are made up.
      if (i.test.status === 'ended') view.titles = Object.fromEntries(sample.pieces.map((sp) => [`s${sp.n}`, sp.title]));
      return { ok: true, data: view };
    },
    getRev: () => (found ? { ok: true, data: found.summary.rev } : gone),
    workTypes: () => ({ ok: true, data: TYPES }),
    countRecent: () => ({ ok: true, data: { count: RECENT[(payload as { workTypeId: string }).workTypeId] ?? 0 } }),
    getDraft: () => {
      const t = saved.get(p.testId ?? '') ?? found?.test;
      if (!t || !p.testId) return gone;
      const { question, workType, label, one, many, ways, planned, status } = t;
      return { ok: true, data: { id: p.testId, question, workType, label, one, many, ways, planned, status } };
    },
    saveDraft: () => {
      const q = payload as { draft: unknown; testId?: string };
      const checked = checkDraft(q.draft);
      if (!checked.ok) return { ok: false, say: 'Some fields need a look.', errors: checked.errors };
      const d: DraftView = { ...checked.value, id: q.testId ?? `tnew${String(saved.size).padStart(9, '0')}`, status: 'draft' };
      saved.set(d.id, d);
      return { ok: true, data: d };
    },
    startTest: () => {
      const d = saved.get(p.testId ?? '');
      const busy = d && all.find((i) => i.test.status === 'running' && i.test.workType.id === d.workType.id);
      if (busy) return { ok: false, say: `“${busy.test.workType.name}” is already being tested: ${busy.test.question} One test at a time for each kind of work.` };
      if (!may.manage) return { ok: false, say: 'Only project admins can start a test. Save it as a draft and ask one of them.' };
      if (!d) return gone;
      const started: DraftView = { ...d, status: 'running', startedAt: Date.now() };
      saved.set(d.id, started);
      return { ok: true, data: started };
    },
    guess: () => {
      const way = (payload as { way: Way | null }).way;
      if (!found || found.test.status !== 'running') return { ok: false, say: 'This test is not running.' };
      change(found.test.id, {}, way ?? 'skipped');
      return { ok: true, data: null };
    },
    stopTest: () => {
      if (!found || !may.manage) return { ok: false, say: 'Only project admins can do that.' };
      change(found.test.id, { status: 'ended', ended: { at: Date.now(), how: found.summary.judgement.canStop ? 'sure' : 'stopped', finished: found.summary.progress.finished } });
      return { ok: true, data: view(found.test.id) };
    },
    decide: () => {
      const q = payload as { choice: Way | null; showOnNew: boolean };
      if (!found || !may.manage) return { ok: false, say: 'Only project admins can do that.' };
      change(found.test.id, { decision: { choice: q.choice ?? 'free', by: 'you', at: Date.now(), showOnNew: q.showOnNew } });
      return { ok: true, data: view(found.test.id) };
    },
    drawMore: () => {
      const count = (payload as { count: number }).count;
      if (!found || !may.manage) return { ok: false, say: 'Only project admins can do that.' };
      if (!SIZES.some((s) => s === count)) return { ok: false, say: 'Choose 24, 40 or 80.' };
      change(found.test.id, { status: 'running', planned: found.test.planned + count });
      return { ok: true, data: view(found.test.id) };
    },
    openSample: () => {
      const m = moment(sampleState.played ? ALL : OPENS);
      return { ok: true, data: { day: m.day, view: testView(m.input), titles: m.titles, items: sampleState.items.map((key) => ({ key })) } };
    },
    playSample: () => {
      sampleState.played = true;
      const ms = Array.from({ length: ALL - OPENS }, (_, i) => moment(OPENS + 1 + i));
      return { ok: true, data: { frames: ms.map((m) => ({ day: m.day, view: testView(m.input) })), titles: ms[ms.length - 1]!.titles } };
    },
    trySampleItem: () => {
      const key = `MKT-${ALL + 1 + sampleState.items.length}`;
      sampleState.items.push(key);
      return { ok: true, data: { key } };
    },
    removeSample: () => {
      sampleState.played = false; sampleState.items = [];
      return { ok: true, data: { left: [] } };
    },
    testAgain: () => {
      if (!found) return gone;
      const t = found.test;
      const d: DraftView = { id: `tnew${String(saved.size).padStart(9, '0')}`, status: 'draft', question: t.question, workType: t.workType, label: t.label, one: t.one, many: t.many, ways: t.ways, planned: SIZES.some((s) => s === t.planned) ? t.planned : 40 };
      saved.set(d.id, d);
      return { ok: true, data: d };
    },
  };
  const answer = answers[name] as (() => Out<K>) | undefined;
  return answer ? answer() : { ok: false, say: 'The fake server cannot do that yet.' };

  function view(id: string): DraftView {
    const t = (scenes[show] ?? scenes.running!)().map(apply).find((i) => i.test.id === id)!.test;
    const { question, workType, label, one, many, ways, planned, status } = t;
    return { id, question, workType, label, one, many, ways, planned, status };
  }
}

/** The sample as this visit has played it. */
const sampleState = { played: false, items: [] as string[] };
const moment = (n: number) => sampleMoment(n, {
  id: 'ts00000010001', projectId: '10001', workType: { id: '', name: 'brief' }, may: { manage: false, create: true }, me: 'you', mine: null, coverage: null,
});

/** In development nothing opens; the item exists only in the fake. */
export async function openItem(_key: string): Promise<void> {}

export async function start(): Promise<void> {
  if (show === 'dark') document.documentElement.dataset.colorMode = 'dark';
}

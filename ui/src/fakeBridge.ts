import type { DraftView, PageFunction, PageFunctions, Reply } from '../../src/core/functions';
import { checkDraft } from '../../src/core/model';
import { testView, type PageInput, type TestRow } from '../../src/core/page';
import { sampleAt } from '../../test/sample/sample-at';
import sample from '../../test/sample/sample-team.json';

/**
 * Stands in for the server while developing. Serves the sample team (made-up data) through the real
 * engine, in the state the address asks for: ?show=running|finished|empty|loading|error|cannot-manage|planner|dark|list
 */
const show = new URLSearchParams(location.search).get('show') ?? 'running';

// The point of reference picture 1: 31 finished, 2 being worked on, 1 missing.
const running = (): PageInput => sampleAt(34, 'running', 32);
const inputs: Record<string, () => PageInput[]> = {
  running: () => [running()],
  dark: () => [running()],
  finished: () => [sampleAt(40, 'ended')],
  'cannot-manage': () => [{ ...running(), may: { manage: false, create: false } }],
  list: () => {
    const draft = sampleAt(0, 'draft');
    draft.test = { ...draft.test, id: 'tdraft0000001', question: 'Should we pair on reviews of event pages?' };
    const { startedAt: _s, ...noStart } = draft.test;
    return [running(), { ...draft, test: noStart }];
  },
  empty: () => [],
  planner: () => [],
};

const row = (i: PageInput): TestRow => ({
  id: i.test.id, question: i.test.question, status: i.test.status, one: i.test.one, many: i.test.many, workTypeId: i.test.workType.id,
  ways: { A: { name: i.test.ways.A.name }, B: { name: i.test.ways.B.name } },
  ...(i.test.startedAt !== undefined && { startedAt: i.test.startedAt }),
  ...(i.test.ended && { ended: { at: i.test.ended.at } }),
  ...(i.test.decision && { decision: { choice: i.test.decision.choice, at: i.test.decision.at, showOnNew: i.test.decision.showOnNew } }),
  sentence: i.test.status === 'draft' ? null : i.summary.judgement.sentence,
});

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const never = new Promise<never>(() => undefined);

type Out<K extends PageFunction> = Reply<PageFunctions[K]['out']>;

/** Drafts saved in this visit, so a saved draft shows in the list. */
const saved = new Map<string, DraftView>();
const TYPES = [{ id: '10042', name: 'Brief' }, { id: '10043', name: 'Task' }, { id: '10044', name: 'Story' }];
const RECENT: Record<string, number> = { '10042': 56, '10043': 3, '10044': 21 };
const draftRow = (d: DraftView): TestRow => ({ id: d.id, question: d.question, status: d.status, one: d.one, many: d.many, workTypeId: d.workType.id, ways: { A: { name: d.ways.A.name }, B: { name: d.ways.B.name } }, ...(d.startedAt !== undefined && { startedAt: d.startedAt }), sentence: d.status === 'draft' ? null : 'Too close to call so far.' });

export async function call<K extends PageFunction>(name: K, payload: PageFunctions[K]['in']): Promise<Out<K>> {
  if (show === 'loading') return never;
  await wait(120);
  if (show === 'error') throw new Error('The fake server is down, as asked.');
  const all = (inputs[show] ?? inputs.running!)();
  const answers: { [N in PageFunction]?: () => Out<N> } = {
    listTests: () => ({ ok: true, data: { tests: [...[...saved.values()].map(draftRow), ...all.map(row)], may: { manage: show !== 'cannot-manage' && show !== 'planner', create: show !== 'cannot-manage' } } }),
    getTest: () => {
      const id = (payload as { testId?: string }).testId ?? '';
      const mine = saved.get(id);
      // A test started in this visit: nothing drawn yet.
      const base = sampleAt(0, 'running');
      const { decision: _d, ...plain } = mine ?? {};
      const fresh = mine && { ...base, test: { ...base.test, ...plain, seed: '', createdBy: '', createdAt: 0 } };
      const found = fresh ?? all.find((i) => i.test.id === id);
      if (!found) return { ok: false, say: 'This test no longer exists.' };
      const view = testView(found);
      // As the server does: titles only once the test has ended. The sample's titles are made up.
      if (found.test.status === 'ended') view.titles = Object.fromEntries(sample.pieces.map((p) => [String(20000 + p.n), p.title]));
      return { ok: true, data: view };
    },
    getRev: () => ({ ok: true, data: 7 }),
    workTypes: () => ({ ok: true, data: TYPES }),
    countRecent: () => ({ ok: true, data: { count: RECENT[(payload as { workTypeId: string }).workTypeId] ?? 0 } }),
    getDraft: () => {
      const id = (payload as { testId: string }).testId;
      const found = saved.get(id) ?? all.find((i) => i.test.id === id)?.test;
      if (!found) return { ok: false, say: 'This test no longer exists.' };
      const { id: _i, question, workType, label, one, many, ways, planned, status } = found;
      return { ok: true, data: { id, question, workType, label, one, many, ways, planned, status } };
    },
    saveDraft: () => {
      const p = payload as { draft: unknown; testId?: string };
      const checked = checkDraft(p.draft);
      if (!checked.ok) return { ok: false, say: 'Some fields need a look.', errors: checked.errors };
      const d: DraftView = { ...checked.value, id: p.testId ?? `tnew${String(saved.size).padStart(9, '0')}`, status: 'draft' };
      saved.set(d.id, d);
      return { ok: true, data: d };
    },
    startTest: () => {
      const d = saved.get((payload as { testId: string }).testId);
      const busy = d && all.find((i) => i.test.status === 'running' && i.test.workType.id === d.workType.id);
      if (busy) return { ok: false, say: `“${busy.test.workType.name}” is already being tested: ${busy.test.question} One test at a time for each kind of work.` };
      if (show === 'cannot-manage') return { ok: false, say: 'Only project admins can start a test. Save it as a draft and ask one of them.' };
      if (!d) return { ok: false, say: 'This test no longer exists.' };
      const started: DraftView = { ...d, status: 'running', startedAt: Date.now() };
      saved.set(d.id, started);
      return { ok: true, data: started };
    },
  };
  const answer = answers[name] as (() => Out<K>) | undefined;
  return answer ? answer() : { ok: false, say: 'The fake server cannot do that yet.' };
}

export async function start(): Promise<void> {
  if (show === 'dark') document.documentElement.dataset.colorMode = 'dark';
}

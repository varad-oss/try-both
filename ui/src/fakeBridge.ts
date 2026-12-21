import type { PageFunction, PageFunctions, Reply } from '../../src/core/functions';
import { testView, type PageInput, type TestRow } from '../../src/core/page';
import { sampleAt } from '../../test/sample/sample-at';
import sample from '../../test/sample/sample-team.json';

/**
 * Stands in for the server while developing. Serves the sample team (made-up data) through the real
 * engine, in the state the address asks for: ?show=running|finished|empty|loading|error|cannot-manage|dark|list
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
};

const row = (i: PageInput): TestRow => ({
  id: i.test.id, question: i.test.question, status: i.test.status, one: i.test.one, many: i.test.many,
  ways: { A: { name: i.test.ways.A.name }, B: { name: i.test.ways.B.name } },
  ...(i.test.startedAt !== undefined && { startedAt: i.test.startedAt }),
  ...(i.test.ended && { ended: { at: i.test.ended.at } }),
  ...(i.test.decision && { decision: { choice: i.test.decision.choice, at: i.test.decision.at, showOnNew: i.test.decision.showOnNew } }),
  sentence: i.test.status === 'draft' ? null : i.summary.judgement.sentence,
});

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const never = new Promise<never>(() => undefined);

type Out<K extends PageFunction> = Reply<PageFunctions[K]['out']>;

export async function call<K extends PageFunction>(name: K, payload: PageFunctions[K]['in']): Promise<Out<K>> {
  if (show === 'loading') return never;
  await wait(120);
  if (show === 'error') throw new Error('The fake server is down, as asked.');
  const all = (inputs[show] ?? inputs.running!)();
  const answers: { [N in PageFunction]?: () => Out<N> } = {
    listTests: () => ({ ok: true, data: { tests: all.map(row), may: show === 'cannot-manage' ? { manage: false, create: false } : { manage: true, create: true } } }),
    getTest: () => {
      const found = all.find((i) => i.test.id === (payload as { testId?: string }).testId);
      if (!found) return { ok: false, say: 'This test no longer exists.' };
      const view = testView(found);
      // As the server does: titles only once the test has ended. The sample's titles are made up.
      if (found.test.status === 'ended') view.titles = Object.fromEntries(sample.pieces.map((p) => [String(20000 + p.n), p.title]));
      return { ok: true, data: view };
    },
    getRev: () => ({ ok: true, data: 7 }),
  };
  const answer = answers[name] as (() => Out<K>) | undefined;
  return answer ? answer() : { ok: false, say: 'The fake server cannot do that yet.' };
}

export async function start(): Promise<void> {
  if (show === 'dark') document.documentElement.dataset.colorMode = 'dark';
}

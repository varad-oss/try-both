import type { Test } from '../../../src/core/model';
import type { PageInput } from '../../../src/core/page';
import { sampleAt } from '../../../test/sample/sample-at';

/** Made-up states of the page for development, all from the sample team through the real engine. */
const DAY = 86_400_000;

// The point of reference picture 1: 31 finished, 2 being worked on, 1 missing.
const running = (): PageInput => sampleAt(34, 'running', 32);

/** The same sample under another name, as another test of the project. */
function as(i: PageInput, id: string, question: string, workTypeId: string, change: Partial<Test> = {}): PageInput {
  return { ...i, test: { ...i.test, id, question, workType: { id: workTypeId, name: 'Brief' }, ...change } };
}

const loadedAt = Date.now();
/** A running test that gains a finished piece every 8 seconds, to watch the page keep up. */
export function liveCount(): number {
  return Math.min(40, 30 + Math.floor((Date.now() - loadedAt) / 8000));
}

export const scenes: Record<string, () => PageInput[]> = {
  running: () => [running()],
  dark: () => [running()],
  guess: () => [{ ...running(), guesses: { mine: null, count: 8, totals: { A: 6, B: 2 } } }],
  live: () => { const n = liveCount(); const i = sampleAt(n, 'running', n - 2); return [{ ...i, summary: { ...i.summary, rev: n } }]; },
  finished: () => [sampleAt(40, 'ended')],
  stopped: () => {
    const i = sampleAt(23, 'ended');
    return [{ ...i, test: { ...i.test, ended: { ...i.test.ended!, how: 'stopped' } } }];
  },
  'cannot-manage': () => [{ ...running(), may: { manage: false, create: false } }],
  list: () => {
    const draft = sampleAt(0, 'draft');
    draft.test = { ...draft.test, id: 'tdraft0000001', question: 'Should we pair on reviews of event pages?' };
    const { startedAt: _s, ...noStart } = draft.test;
    return [running(), { ...draft, test: noStart }];
  },
  works: () => {
    const done = sampleAt(40, 'ended');
    const at = done.test.ended!.at;
    const early = sampleAt(12, 'ended');
    const old = sampleAt(40, 'ended');
    return [
      as(done, 'tworks0000001', 'Should Rovo write the first draft of our campaign briefs?', '10042', { decision: { choice: 'B', by: 'asha', at, showOnNew: true } }),
      as(early, 'tworks0000002', 'Do job ads go faster when Rovo writes the first lines?', '10043', { decision: { choice: 'free', by: 'jonas', at: early.test.ended!.at, showOnNew: false } }),
      as(old, 'tworks0000003', 'Is one reviewer enough for event pages?', '10044', {
        ended: { ...old.test.ended!, at: at - 200 * DAY }, startedAt: old.test.startedAt! - 200 * DAY,
        decision: { choice: 'B', by: 'asha', at: at - 199 * DAY, showOnNew: true },
      }),
    ];
  },
  // One finished piece: the average sits at the right end of the axis.
  one: () => [sampleAt(1, 'ended')],
  empty: () => [],
  planner: () => [],
};

import type { Answer, Piece, Test } from '../../src/core/model';
import type { PageInput } from '../../src/core/page';
import { summarise } from '../../src/core/summary';
import sample from './sample-team.json' with { type: 'json' };

const DAY = 86_400_000;
const HOUR = 3_600_000;
/** The sample team's first day. */
export const T0 = Date.UTC(2026, 10, 2, 9);

/**
 * The sample team (made-up data) with its first n pieces drawn, read on the day after the last one.
 * Pieces after `doneUpTo` are still open. Used by the tests and by the page's fake bridge.
 */
/** The last day on which one of the first n pieces finished. */
const lastDay = (n: number) => Math.max(0, ...sample.pieces.filter((p) => p.n <= n).map((p) => p.finishDay ?? p.startDay));

export function sampleAt(n: number, status: Test['status'] = 'running', doneUpTo = n): PageInput {
  const test: Test = {
    ...sample.test, id: 'tsample000001', projectId: '10001', workType: { id: '10042', name: 'Brief' }, label: '',
    status, seed: 'S'.repeat(32), createdBy: 'mina', createdAt: T0 - DAY, startedAt: T0,
    ...(status === 'ended' && { ended: { at: T0 + lastDay(n) * DAY + HOUR, how: 'complete' as const, finished: 0 } }),
  };
  const pieces: Piece[] = [];
  const answers: (Answer | undefined)[] = [];
  for (const sp of sample.pieces.filter((p) => p.n <= n)) {
    const drawnAt = T0 + sp.startDay * DAY;
    const piece: Piece = { n: sp.n - 1, issueId: String(20000 + sp.n), issueKey: `MKT-${sp.n}`, way: sp.way as 'A' | 'B', maker: sp.maker, expected: sp.expected, drawnAt };
    if (sp.otherWay) piece.otherWay = 'Sample';
    if (sp.cancelled) piece.cancelled = drawnAt + 1;
    else if (sp.finishDay !== null && sp.n <= doneUpTo) piece.handed = { at: T0 + sp.finishDay * DAY, minutes: sp.making, clock: null, to: sp.next };
    pieces.push(piece);
    answers.push(piece.handed ? { by: sp.next, at: piece.handed.at, use: sp.use as Answer['use'], minutes: sp.fixing } : undefined);
  }
  const last = Math.max(...pieces.map((p) => p.handed?.at ?? p.drawnAt));
  const { closed: _closed, ...sum } = summarise(test, pieces, answers, last + DAY);
  if (test.ended) test.ended.finished = sum.progress.finished;
  return {
    test, summary: { rev: 7, at: last + DAY, ...sum },
    may: { manage: true, create: true },
    guesses: { mine: 'A', count: 8, totals: sample.guesses },
    coverage: { through: 30, done: 32 },
    me: 'nobody',
  };
}

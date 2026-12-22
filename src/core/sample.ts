import team from '../sample/team.json' with { type: 'json' };
import type { Way } from '../engine/index';
import type { Answer, Piece, Test, Use } from './model';
export { SAMPLE_LABEL } from './model';
import type { PageInput, TestView } from './page';
import { summarise } from './summary';

const DAY = 86_400_000;
const HOUR = 3_600_000;
/** The sample team's first day. Its numbers are made up. */
export const T0 = Date.UTC(2026, 10, 2, 9);
/** The sample opens with this many pieces drawn, leaning the wrong way. */
export const OPENS = team.opensWithDrawn;
/** All the sample team's pieces. */
export const ALL = team.pieces.length;
/** The work the sample team compares, in its own words. */
export const SAMPLE_TEST = team.test;

/** A visitor's own piece, from a sample item, as the store holds it. */
export interface Own { piece: Piece; answer?: Answer }

export interface SampleOptions {
  status?: Test['status'];
  /** Pieces after this one are drawn but still open. */
  doneUpTo?: number;
  own?: readonly Own[];
  /** The real time now; the visitor's pieces are moved by the same distance into the sample's days. */
  realNow?: number;
  id: string; projectId: string; workType: { id: string; name: string };
  may: PageInput['may']; me: string;
  mine: Way | 'skipped' | null;
  coverage: PageInput['coverage'];
}

/** The sample as the page opens it. `items`: the sample items made here, to try and to remove. */
export interface SampleView { day: number; view: TestView; titles: Record<string, string>; items: { key: string }[] }
/** One step of playing the next two weeks. */
export interface SampleFrame { day: number; view: TestView }

/** One moment of the sample: what the page shows, the day it is, and the titles of its sticks. */
export interface SampleMoment { input: PageInput; day: number; titles: Record<string, string> }

/** The last day on which one of the first n pieces finished. */
const lastDay = (n: number) => Math.max(0, ...team.pieces.filter((p) => p.n <= n).map((p) => p.finishDay ?? p.startDay));

const sampleId = (n: number) => `s${n}`;

/** The sample team with its first n pieces drawn, read on the day after the last one, plus the visitor's own pieces. */
export function sampleAt(n: number, o: SampleOptions): SampleMoment {
  const status = o.status ?? 'running';
  const doneUpTo = o.doneUpTo ?? n;
  const own = o.own ?? [];
  const test: Test = {
    ...team.test, id: o.id, projectId: o.projectId, workType: { ...o.workType }, label: '',
    planned: ALL + own.length, status, seed: 'S'.repeat(32), createdBy: 'sample', createdAt: T0 - DAY, startedAt: T0, sample: true,
    ...(status === 'ended' && { ended: { at: T0 + lastDay(n) * DAY + HOUR, how: 'complete' as const, finished: 0 } }),
  };
  const pieces: Piece[] = [];
  const answers: (Answer | undefined)[] = [];
  const titles: Record<string, string> = {};
  for (const sp of team.pieces.filter((p) => p.n <= n)) {
    const drawnAt = T0 + sp.startDay * DAY;
    const piece: Piece = { n: sp.n - 1, issueId: sampleId(sp.n), issueKey: `MKT-${sp.n}`, way: sp.way as Way, maker: sp.maker, expected: sp.expected, drawnAt };
    if (sp.otherWay) piece.otherWay = 'Sample';
    if (sp.cancelled) piece.cancelled = drawnAt + 1;
    else if (sp.finishDay !== null && sp.n <= doneUpTo) piece.handed = { at: T0 + sp.finishDay * DAY, minutes: sp.making, clock: null, to: sp.next };
    pieces.push(piece);
    answers.push(piece.handed ? { by: sp.next, at: piece.handed.at, use: sp.use as Use, minutes: sp.fixing } : undefined);
    titles[piece.issueId] = sp.title;
  }
  const last = Math.max(...pieces.map((p) => p.handed?.at ?? p.drawnAt));
  const shift = (last + DAY) - (o.realNow ?? last + DAY);
  for (const { piece, answer } of own) {
    pieces.push(moved(piece, ALL + piece.n, shift));
    answers.push(answer && { ...answer, at: answer.at + shift });
  }
  const now = Math.max(last + DAY, ...own.map((x) => (x.answer?.at ?? x.piece.drawnAt) + shift));
  const { closed: _closed, ...sum } = summarise(test, pieces, answers, now);
  if (test.ended) test.ended.finished = sum.progress.finished;
  return {
    input: {
      test, summary: { rev: n, at: now, ...sum },
      may: { ...o.may },
      guesses: { mine: o.mine, count: team.guesses.A + team.guesses.B, totals: { ...team.guesses } as Record<Way, number> },
      coverage: o.coverage,
      me: o.me,
    },
    day: lastDay(n),
    titles,
  };
}

/** A visitor's piece placed after the made-up ones and moved into the sample's days. */
function moved(p: Piece, n: number, shift: number): Piece {
  return {
    ...p, n, drawnAt: p.drawnAt + shift,
    ...(p.cancelled !== undefined && { cancelled: p.cancelled + shift }),
    ...(p.handed && { handed: { ...p.handed, at: p.handed.at + shift } }),
  };
}

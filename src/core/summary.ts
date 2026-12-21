import { judge, type Analysis, type Judgement, type TestWords, type Way } from '../engine/index';
import type { Answer, Piece, Test, Use } from './model';
import { rowId, settle, type Open } from './settle';

/** One piece as the summary keeps it. Who made it is not kept here. */
export interface SettledPiece {
  n: number;
  issueId: string;
  issueKey: string;
  way: Way;
  expected: number;
  making?: number;
  fixing?: number;
  use?: Use;
  /** Minutes the clock showed between draw and hand-over, when it could tell. */
  clock?: number;
  /** When the answer came, for finished pieces: the order of finishing. */
  answeredAt?: number;
  otherWay: boolean;
  state: 'finished' | 'open' | 'missing';
}

/** The shape of a kept summary. Raise it when the shape changes: older ones are then rebuilt, not trusted. */
export const SHAPE = 2;

export interface Summary {
  /** The shape it was kept in; see SHAPE. */
  v: number;
  rev: number;
  at: number;
  judgement: Omit<Judgement, 'analysis'>;
  analysis: Analysis;
  pieces: SettledPiece[];
  progress: { finished: number; open: number; missing: number; toDraw: number };
  /** Pieces still waiting, by item key, with their maker. Never sent as it is. */
  open: Open[];
  /** Items left out of the test before their draw. */
  leftOut: number;
}

export function wordsOf(t: Test, closed: boolean): TestWords {
  return { names: { A: t.ways.A.name, B: t.ways.B.name }, one: t.one, many: t.many, planned: t.planned, closed };
}

/** Settles the pieces by their dates and asks the engine. Pure: the caller keeps the result. */
export function summarise(t: Test, pieces: readonly Piece[], answers: readonly (Answer | undefined)[], now: number, leftOut = 0): Omit<Summary, 'rev' | 'at'> & { closed: boolean } {
  const s = settle(t, pieces, answers, t.ended?.at ?? now);
  const { analysis, ...judgement } = judge(s.rows, s.missing, wordsOf(t, s.closed));
  const finished = new Map(s.rows.map((r) => [r.id, r]));
  const missing = new Set(s.missing.map((m) => m.id));
  return {
    v: SHAPE,
    closed: s.closed,
    judgement,
    analysis,
    pieces: pieces.flatMap((p, i) => (p.drawnAt <= (t.ended?.at ?? Infinity) ? [settledPiece(p, finished.get(rowId(p.n)), missing.has(rowId(p.n)), answers[i]?.at)] : [])),
    progress: { finished: s.rows.length, open: s.open.length, missing: s.missing.length, toDraw: Math.max(0, t.planned - s.drawn) },
    open: s.open,
    leftOut,
  };
}

function settledPiece(p: Piece, row: { making: number; fixing: number; use: Use } | undefined, missing: boolean, answeredAt: number | undefined): SettledPiece {
  const base = { n: p.n, issueId: p.issueId, issueKey: p.issueKey, way: p.way, expected: p.expected, otherWay: p.otherWay !== undefined };
  if (row) {
    const clock = p.handed?.clock;
    return { ...base, making: row.making, fixing: row.fixing, use: row.use, ...(typeof clock === 'number' && { clock }), ...(answeredAt !== undefined && { answeredAt }), state: 'finished' };
  }
  return { ...base, state: missing ? 'missing' : 'open' };
}

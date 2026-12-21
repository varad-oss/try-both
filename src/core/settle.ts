import type { Finished, Missing } from '../engine/types';
import type { Answer, Piece, Test } from './model';
import { LATE_DAYS, SETTLED_DAYS } from './time';

const DAY = 86_400_000;

export interface Open { issueKey: string; since: number; waitingFor: 'maker' | 'next' }
export interface Settled { rows: Finished[]; missing: Missing[]; open: Open[]; closed: boolean }

/** The engine's ID for a piece: its place, four digits, so the order is stable. */
export const rowId = (n: number) => String(n).padStart(4, '0');

/**
 * Sorts the pieces by their dates alone, so no job has to run.
 * Open: drawn, not cancelled, no answer. Late: open for more than 7 days. Missing: cancelled or late.
 * Settled: answered, cancelled, or open for more than 14 days.
 * Over: ended, or every planned place drawn and settled.
 * `answers[i]` belongs to `pieces[i]`.
 */
export function settle(test: Test, pieces: readonly Piece[], answers: readonly (Answer | undefined)[], now: number): Settled {
  const rows: Finished[] = [];
  const missing: Missing[] = [];
  const open: Open[] = [];
  let settled = 0;
  pieces.forEach((p, i) => {
    const a = answers[i];
    const lost: Missing = { id: rowId(p.n), way: p.way, maker: p.maker, expected: p.expected };
    if (p.cancelled !== undefined) {
      missing.push(lost);
      settled++;
    } else if (a && p.handed) {
      rows.push({ ...lost, making: p.handed.minutes, fixing: a.use === 'asis' ? 0 : a.minutes, use: a.use });
      settled++;
    } else {
      const age = now - p.drawnAt;
      if (age > LATE_DAYS * DAY) missing.push(lost);
      if (age > SETTLED_DAYS * DAY) settled++;
      open.push(p.handed ? { issueKey: p.issueKey, since: p.handed.at, waitingFor: 'next' } : { issueKey: p.issueKey, since: p.drawnAt, waitingFor: 'maker' });
    }
  });
  const closed = test.status === 'ended' || (pieces.length >= test.planned && settled === pieces.length);
  return { rows, missing, open, closed };
}

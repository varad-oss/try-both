import type { Finished, Missing } from '../engine/types';
import type { Answer, Piece, Test } from './model';
import { LATE_DAYS, SETTLED_DAYS } from './time';

const DAY = 86_400_000;

/** `maker` stays on the server: the page shows an open piece only to its maker while the test runs. */
export interface Open { issueKey: string; since: number; waitingFor: 'maker' | 'next'; maker: string }
export interface Settled { rows: Finished[]; missing: Missing[]; open: Open[]; closed: boolean; drawn: number }

/** The engine's ID for a piece: its place, four digits, so the order is stable. */
export const rowId = (n: number) => String(n).padStart(4, '0');

/**
 * Sorts the pieces by their dates alone, so no job has to run.
 * Open: drawn, not cancelled, no answer. Late: open for more than 7 days. Missing: cancelled or late.
 * Settled: answered, cancelled, or open for more than 14 days.
 * Over: ended, or every planned place drawn and settled.
 * Once the test has ended, nothing dated after the end counts: a draw, hand-over, cancel or answer
 * that passed its checks just before the end and landed just after it cannot move the answer.
 * `answers[i]` belongs to `pieces[i]`.
 */
export function settle(test: Test, pieces: readonly Piece[], answers: readonly (Answer | undefined)[], now: number): Settled {
  const rows: Finished[] = [];
  const missing: Missing[] = [];
  const open: Open[] = [];
  let settled = 0;
  let drawn = 0;
  const end = test.ended?.at ?? Infinity;
  pieces.forEach((whole, i) => {
    if (whole.drawnAt > end) return;
    drawn++;
    const p = { ...whole };
    if (p.handed && p.handed.at > end) delete p.handed;
    if (p.cancelled !== undefined && p.cancelled > end) delete p.cancelled;
    const given = answers[i];
    const a = given && given.at <= end ? given : undefined;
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
      open.push(p.handed ? { issueKey: p.issueKey, since: p.handed.at, waitingFor: 'next', maker: p.maker } : { issueKey: p.issueKey, since: p.drawnAt, waitingFor: 'maker', maker: p.maker });
    }
  });
  const closed = test.status === 'ended' || (drawn >= test.planned && settled === drawn);
  return { rows, missing, open, closed, drawn };
}

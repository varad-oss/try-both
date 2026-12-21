import { describe, expect, it } from 'vitest';
import { settle } from '../../src/core/settle';
import type { Answer, Piece, Test } from '../../src/core/model';
import { good } from '../helpers';

const DAY = 86_400_000;
const now = Date.parse('2026-12-01T09:00:00Z');
const t: Test = { ...good, id: 'tabcdefabcdef', projectId: '10001', status: 'running', seed: 's'.repeat(32), createdBy: 'ravi', createdAt: now - 30 * DAY, startedAt: now - 30 * DAY };

const drawn = (n: number, daysAgo: number, way: 'A' | 'B' = n % 2 ? 'B' : 'A'): Piece =>
  ({ n, issueId: String(20000 + n), issueKey: `MKT-${n}`, way, maker: 'ravi', expected: 60, drawnAt: now - daysAgo * DAY });
const cancelled = (n: number, daysAgo: number): Piece => ({ ...drawn(n, daysAgo + 1), cancelled: now - daysAgo * DAY });
const handed = (n: number, daysAgo: number): Piece => ({ ...drawn(n, daysAgo + 1), handed: { at: now - daysAgo * DAY, minutes: 50, clock: null, to: 'asha' } });
const answered = (n: number): [Piece, Answer] =>
  [handed(n, 2), { by: 'asha', at: now - DAY, use: n % 3 ? 'asis' : 'fixed', minutes: n % 3 ? 0 : 20 }];

const fortyAnsweredBut = (open: number, { daysAgo }: { daysAgo: number }) => {
  const pieces: Piece[] = [], answers: (Answer | undefined)[] = [];
  for (let n = 0; n < 40; n++) {
    if (n >= 40 - open) { pieces.push(drawn(n, daysAgo)); answers.push(undefined); continue; }
    const [p, a] = answered(n); pieces.push(p); answers.push(a);
  }
  return { pieces, answers };
};

describe('settle', () => {
  it('sorts pieces by their dates alone', () => {
    const s = settle(t, [drawn(0, 1), drawn(1, 8), drawn(2, 15), cancelled(3, 1), handed(4, 3)], [], now);
    expect(s.open.map((o) => o.issueKey)).toEqual(['MKT-0', 'MKT-1', 'MKT-2', 'MKT-4']);
    expect(s.missing.map((m) => m.id)).toEqual(['0001', '0002', '0003']);
    expect(s.open.at(-1)!.waitingFor).toBe('next');
    expect(s.open.at(-1)!.since).toBe(now - 3 * DAY);
    expect(s.open[0]).toMatchObject({ issueKey: 'MKT-0', since: now - DAY, waitingFor: 'maker' });
    expect(s.rows).toEqual([]);
  });
  it('is over when the last lot is settled, and not before', () => {
    const a = fortyAnsweredBut(1, { daysAgo: 13 });
    expect(settle(t, a.pieces, a.answers, now).closed).toBe(false);
    const b = fortyAnsweredBut(1, { daysAgo: 15 });
    expect(settle(t, b.pieces, b.answers, now).closed).toBe(true);
    expect(settle(t, b.pieces.slice(0, 39), b.answers.slice(0, 39), now).closed).toBe(false);
  });
  it('makes rows from answers: the maker\'s minutes, the fixing, and how it could be used', () => {
    const [p, a] = answered(3);
    const s = settle(t, [p], [a], now);
    expect(s.rows).toEqual([{ id: '0003', way: 'B', maker: 'ravi', expected: 60, making: 50, fixing: 20, use: 'fixed' }]);
    expect(s.missing).toEqual([]);
    expect(s.open).toEqual([]);
  });
  it('counts a piece done another way under the way it drew', () => {
    const [p, a] = answered(1);
    expect(settle(t, [{ ...p, otherWay: 'Too urgent' }], [a], now).rows[0]!.way).toBe('B');
  });
  it('an ended test is over, and pieces still open at the end are not counted as missing unless late', () => {
    const ended: Test = { ...t, status: 'ended', ended: { at: now, how: 'stopped', finished: 0 } };
    const s = settle(ended, [drawn(0, 2), drawn(1, 9)], [], now);
    expect(s.closed).toBe(true);
    expect(s.missing.map((m) => m.id)).toEqual(['0001']);
  });
  it('a cancelled piece with an answer still counts as missing', () => {
    const [p, a] = answered(0);
    expect(settle(t, [{ ...p, cancelled: now }], [a], now)).toMatchObject({ rows: [], missing: [{ id: '0000' }] });
  });
});

import { expect, it } from 'vitest';
import { clockMinutes, FIXING_CHIPS, isUnusual, MAKING_CHIPS, nearestChip } from '../../src/core/time';

const at = (s: string) => Date.parse(s);
it('suggests time only when the clock makes sense', () => {
  const z = 'Europe/Copenhagen';
  expect(clockMinutes(at('2026-12-01T10:42:00+01:00'), at('2026-12-01T11:32:00+01:00'), z)).toBe(50);
  expect(clockMinutes(at('2026-12-01T18:10:00+01:00'), at('2026-12-02T08:10:00+01:00'), z)).toBeNull();
  expect(clockMinutes(at('2026-12-01T09:00:00+01:00'), at('2026-12-01T13:01:00+01:00'), z)).toBeNull();
  expect(nearestChip(50, MAKING_CHIPS)).toBe(45);
  expect([isUnusual(600, 60), isUnusual(480, 60), isUnusual(7, 60), isUnusual(8, 60)]).toEqual([true, false, true, false]);
});
it('reads the day where the person is, not in UTC', () => {
  // 23:30 to 00:10 in Copenhagen is two days there, but one day in UTC.
  expect(clockMinutes(at('2026-12-01T23:30:00+01:00'), at('2026-12-02T00:10:00+01:00'), 'Europe/Copenhagen')).toBeNull();
  expect(clockMinutes(at('2026-12-01T23:30:00+01:00'), at('2026-12-02T00:10:00+01:00'), 'UTC')).toBe(40);
});
it('gives no suggestion for a clock that runs backwards or a place that does not exist', () => {
  expect(clockMinutes(at('2026-12-01T10:00:00Z'), at('2026-12-01T09:00:00Z'), 'UTC')).toBeNull();
  expect(clockMinutes(at('2026-12-01T10:00:00Z'), at('2026-12-01T10:30:00Z'), 'Not/AZone')).toBeNull();
  expect(clockMinutes(at('2026-12-01T10:00:00Z'), at('2026-12-01T14:00:00Z'), 'UTC')).toBe(240);
});
it('picks the nearest chip, the smaller one when it is a tie', () => {
  expect(nearestChip(1, FIXING_CHIPS)).toBe(5);
  expect(nearestChip(1000, MAKING_CHIPS)).toBe(240);
  expect(nearestChip(75, MAKING_CHIPS)).toBe(60);
  expect(nearestChip(76, MAKING_CHIPS)).toBe(90);
});

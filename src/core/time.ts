/** A piece with no answer after this many days counts as missing. */
export const LATE_DAYS = 7;
/** After this many days the test no longer waits for a piece. */
export const SETTLED_DAYS = 14;
export const MAKING_CHIPS = [15, 30, 45, 60, 90, 120, 180, 240] as const;
export const FIXING_CHIPS = [5, 10, 15, 30, 45, 60, 120, 240] as const;

const MINUTE = 60_000;
const CLOCK_LIMIT = 240;

/**
 * Minutes between the draw and now, as a suggestion for the time spent. Only when both fall on the
 * same day where the person is, and 4 hours or less apart. Otherwise the clock says nothing useful.
 */
export function clockMinutes(drawnAt: number, now: number, timeZone: string): number | null {
  const minutes = Math.round((now - drawnAt) / MINUTE);
  if (minutes < 0 || minutes > CLOCK_LIMIT) return null;
  let day: Intl.DateTimeFormat;
  try {
    day = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' });
  } catch {
    return null;
  }
  return day.format(drawnAt) === day.format(now) ? minutes : null;
}

/** The chip closest to the minutes; the smaller one when two are as close. */
export function nearestChip(minutes: number, chips: readonly number[]): number {
  let best = chips[0] ?? minutes;
  for (const c of chips) if (Math.abs(c - minutes) < Math.abs(best - minutes)) best = c;
  return best;
}

/** More than 8 times, or less than an eighth of, what the maker expected. */
export function isUnusual(minutes: number, expected: number): boolean {
  return minutes > expected * 8 || minutes < expected / 8;
}

/** Sizes the app offers, in pieces drawn. The middle one is the default. */
export const SIZES = [24, 40, 80] as const;
export type Size = (typeof SIZES)[number];

/**
 * In 100 made-up tests of this size, how often the better way was ahead at the end, when it really
 * saved this much time. From reference/simulation/results/sizes.txt.
 */
export const AHEAD: Record<Size, { saves20: number; saves30: number }> = {
  24: { saves20: 76, saves30: 88 },
  40: { saves20: 84, saves30: 92 },
  80: { saves20: 91, saves30: 98 },
};

/** How many weeks a test will take at the team's usual pace, or null when the pace is unknown. */
export function weeksFor(size: number, perWeek: number): number | null {
  return perWeek > 0 ? Math.ceil(size / perWeek) : null;
}

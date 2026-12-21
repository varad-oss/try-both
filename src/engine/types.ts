/** The two ways a piece of work can be done. Their names live in the test, never here. */
export type Way = 'A' | 'B';

/** One finished piece of work: the maker handed it over and the next person has answered. */
export interface Finished {
  /** Work item ID. Used only to say which item an answer rests on. */
  id: string;
  /** The way it DREW. It counts for this way even if the maker did it differently. */
  way: Way;
  /** Any stable ID for the person who made it. Used to compare like with like, never shown. */
  maker: string;
  /** Minutes the maker expected, tapped BEFORE the draw. */
  expected: number;
  /** Minutes the maker spent. */
  making: number;
  /** Minutes the next person spent on fixing or redoing it. 0 if it was usable as it was. */
  fixing: number;
  use: 'asis' | 'fixed' | 'redone';
}

/**
 * A piece that was drawn but has no answer: cancelled, abandoned, or open for longer than usual.
 * Pieces left out BEFORE the draw are not missing. They never entered the test.
 */
export interface Missing {
  id: string;
  way: Way;
  maker: string;
  expected: number;
}

export interface Analysis {
  finished: Record<Way, number>;
  /** Chance that way B costs the team less time in total than way A, 0 to 1. */
  chanceB: number;
  /** B against A for an average piece: -0.22 means 22% less time, +0.1 means 10% more. */
  change: number;
  /** Eight times in ten the true change lies between these two. */
  range80: [number, number];
  /** Minutes for an average piece, making and fixing together, after correcting for size. */
  average: Record<Way, { total: number; making: number; fixing: number }>;
  /**
   * Plain averages, before any correction. `expected` shows whether one way happened to draw
   * bigger pieces, which is the usual reason `raw` and `average` disagree.
   */
  raw: Record<Way, { total: number; expected: number }>;
  /** Minutes a typical piece took for every minute its maker expected. */
  pace: Record<Way, number>;
  /** How much single pieces vary around that pace, on a log scale. 0.6 is usual. */
  spread: Record<Way, number>;
  /** Share the next person could use as it was, 0 to 1. */
  usedAsWas: Record<Way, number>;
  /** Chance that the two ways differ by less than 10%. */
  chanceSame: number;
}

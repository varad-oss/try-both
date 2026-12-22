import type { Analysis, Way } from './types';

export type Verdict =
  | 'too-early'
  | 'too-close'
  | 'leaning'
  | 'probably'
  | 'almost-certain'
  | 'no-difference'
  | 'not-safe';

/**
 * When the app may say what. The spoken chance is one step more careful than the calculated one,
 * because in simulated teams with small real differences the calculation was a little too sure.
 * See docs/design/04 for the table behind each number.
 */
export const RULES = {
  /** Say nothing about a winner before each way has this many finished pieces. */
  speakFrom: 8,
  leaning: 0.75,
  probably: 0.85,
  strongly: 0.925,
  almostCertain: 0.99,
  /** Offer to stop early only when almost certain and each way has this many. */
  stopFrom: 10,
  /** Name no winner when more than this share of either way's pieces is missing (and at least 3). */
  tooManyMissing: 0.2,
  /** Missing pieces are tested as if they were among the worst tenth of their way. */
  badPiece: 1.645,
  /** "No difference that matters": this sure that the gap is under 10%. */
  same: 0.8,
} as const;

export interface TestWords {
  names: Record<Way, string>;
  /** What one piece of work is called, such as "brief" and "briefs". */
  one: string;
  many: string;
  /** How many pieces the team planned to draw. */
  planned: number;
  /** True once every planned piece is drawn and none is still being worked on. */
  closed: boolean;
}

export interface Reading {
  verdict: Verdict;
  /** The way that is ahead, or null when the app does not name one. */
  leader: Way | null;
  /** True when the test is over and this is the answer. */
  final: boolean;
  /** True when the team may stop before the planned number. */
  canStop: boolean;
  /** The one sentence every screen, the agent and the MCP tools repeat word for word. */
  sentence: string;
  /** The line under it. */
  detail: string;
  /** Where the leading way saves the time, or an empty string when no way is named. */
  why: string;
}

/** Puts an analysis into words. Use `judge` in the app: it also looks at missing pieces. */
export function read(a: Analysis, words: TestWords): Reading {
  const done = a.finished.A + a.finished.B;
  const each = Math.min(a.finished.A, a.finished.B);
  const final = words.closed;
  const ahead: Way = a.chanceB >= 0.5 ? 'B' : 'A';
  const sure = Math.max(a.chanceB, 1 - a.chanceB);
  const name = `“${words.names[ahead]}”`;
  const count = `${done} ${done === 1 ? words.one : words.many}`;
  const nothing = { leader: null, final, canStop: false, why: '' };

  if (each < RULES.speakFrom) {
    return {
      ...nothing,
      verdict: 'too-early',
      sentence: final ? `Not enough finished to say.` : 'Too early to say.',
      detail: `${done} of ${words.planned} ${words.many} finished. Each way needs at least ${RULES.speakFrom}.`,
    };
  }
  if (a.chanceSame >= RULES.same) {
    return {
      ...nothing,
      verdict: 'no-difference',
      canStop: each >= RULES.stopFrom,
      sentence: 'It makes no difference that matters.',
      detail: `After ${count} the two ways are within 10% of each other. Use whichever people like.`,
    };
  }
  if (sure < RULES.leaning) {
    return {
      ...nothing,
      verdict: 'too-close',
      sentence: final ? `Too close to call after ${count}.` : 'Too close to call so far.',
      detail: final
        ? `If one way is better, it is probably by less than ${Math.ceil(biggestSaving(a) * 20) * 5}%. Keep the one people like, or run more.`
        : `${done} of ${words.planned} ${words.many} finished.`,
    };
  }
  const detail = `${compare(a, ahead, words)} ${rangeText(a, ahead)}`;
  const base = { leader: ahead, final, canStop: false, detail, why: whereTheTimeGoes(a, ahead) };
  if (sure < RULES.probably) {
    return { ...base, verdict: 'leaning', sentence: `Leaning to ${name}, about 3 in 4 sure.` };
  }
  if (sure < RULES.almostCertain) {
    const spoken = sure < RULES.strongly ? '8 in 10' : '9 in 10';
    return {
      ...base,
      verdict: 'probably',
      sentence: `${name} is probably quicker for the team, about ${spoken} sure.`,
    };
  }
  return {
    ...base,
    verdict: 'almost-certain',
    canStop: each >= RULES.stopFrom,
    sentence: `${name} is almost certainly quicker for the team, about 19 in 20 sure.`,
  };
}

/** Change of the leading way against the other one, as a negative number when it saves time. */
export function changeFor(a: Analysis, way: Way): { change: number; range80: [number, number] } {
  if (way === 'B') return { change: a.change, range80: a.range80 };
  const flip = (v: number) => 1 / (1 + v) - 1;
  return { change: flip(a.change), range80: [flip(a.range80[1]), flip(a.range80[0])] };
}

/**
 * "83 min", "1 h 45" or "2 h". Minutes below an hour and a half, then hours in five-minute steps.
 * Pass `hours` so that times standing side by side use the same form: "1 h 10", not "68 min".
 */
export function minutes(m: number, hours = m >= 90): string {
  const whole = Math.max(1, Math.round(m));
  if (whole < 60 || !hours) return `${whole} min`;
  const five = Math.round(whole / 5) * 5;
  const rest = five % 60;
  return `${Math.floor(five / 60)} h${rest ? ` ${String(rest).padStart(2, '0')}` : ''}`;
}

function compare(a: Analysis, ahead: Way, words: TestWords): string {
  const own = a.average[ahead].total;
  const other = a.average[ahead === 'A' ? 'B' : 'A'].total;
  const hours = Math.max(own, other) >= 90;
  return `About ${minutes(own, hours)} a ${words.one} instead of ${minutes(other, hours)}, fixing included.`;
}

function rangeText(a: Analysis, ahead: Way): string {
  const { change, range80 } = changeFor(a, ahead);
  const [low, high] = range80;
  const far = `${fives(-low)}% less`;
  const near = fives(Math.abs(high));
  const end =
    near === 0 ? `anywhere from no change to ${far}`
    : high < 0 ? (near === fives(-low) ? `near ${far}` : `between ${near}% and ${far}`)
    : `anywhere from ${far} to ${near}% more`;
  const now = fives(-change);
  return `That is ${now === 0 ? 'under 5%' : `about ${now}%`} less time. It could be ${end}.`;
}

/** Making against fixing. Often the way that feels quicker to the maker costs the next person more. */
function whereTheTimeGoes(a: Analysis, ahead: Way): string {
  const own = a.average[ahead];
  const other = a.average[ahead === 'A' ? 'B' : 'A'];
  const step = (d: number) => (d >= 3 ? 1 : d <= -3 ? -1 : 0);
  const make = step(own.making - other.making);
  const fix = step(own.fixing - other.fixing);
  if (make > 0) return 'It takes longer to make, but leaves much less to fix.';
  if (fix > 0) return 'It leaves more to fix, but is much quicker to make.';
  if (make < 0 && fix < 0) return 'It is quicker to make and leaves less to fix.';
  if (make < 0) return 'It is quicker to make and leaves about as much to fix.';
  return 'It takes about as long to make and leaves less to fix.';
}

function biggestSaving(a: Analysis): number {
  return Math.max(-changeFor(a, 'A').range80[0], -changeFor(a, 'B').range80[0]);
}

/** Percent in steps of five. Finer numbers would promise more than a small test can know. */
function fives(v: number): number {
  return Math.round(v * 20) * 5;
}

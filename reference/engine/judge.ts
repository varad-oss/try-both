import { analyse } from './analyse.ts';
import { read, RULES, type Reading, type TestWords } from './read.ts';
import type { Analysis, Finished, Missing, Way } from './types.ts';

export interface Judgement extends Reading {
  analysis: Analysis;
  missing: Record<Way, number>;
  /** A piece the answer rests on, or null. Without it the app would say something weaker. */
  restsOn: string | null;
}

/**
 * The only function the app calls for a result. Reads the finished pieces, then asks two questions
 * about the missing ones, because a way looks better than it is when its bad pieces never come back:
 *
 * 1. Are too many missing? Then no winner is named.
 * 2. Would the same way still be ahead if the leader's missing pieces had gone badly? If not, no
 *    winner is named either.
 */
export function judge(
  rows: readonly Finished[],
  missing: readonly Missing[],
  words: TestWords,
): Judgement {
  const analysis = analyse(rows);
  const reading = read(analysis, words);
  const gone = { A: 0, B: 0 };
  for (const m of missing) gone[m.way]++;
  const extra = { analysis, missing: gone, restsOn: null };
  if (reading.leader === null) return { ...reading, ...extra };

  const lost = gone.A + gone.B;
  const share = (way: Way) => gone[way] / Math.max(1, gone[way] + analysis.finished[way]);
  const unsafe = (detail: string): Judgement => ({
    ...extra,
    verdict: 'not-safe',
    leader: null,
    final: reading.final,
    canStop: false,
    sentence: 'Not safe to call.',
    detail,
    why: '',
  });
  if (lost >= 3 && Math.max(share('A'), share('B')) > RULES.tooManyMissing) {
    return unsafe(
      `${lost} of ${lost + rows.length} ${words.many} never got an answer. With more than 1 in 5 missing for one way, the result could be wrong.`,
    );
  }
  const leader = reading.leader;
  const bad = missing.filter((m) => m.way === leader);
  if (bad.length > 0) {
    const filled = bad.map((m): Finished => ({
      ...m,
      making: m.expected * analysis.pace[leader] * Math.exp(RULES.badPiece * analysis.spread[leader]),
      fixing: 0,
      use: 'asis',
    }));
    if (read(analyse([...rows, ...filled]), words).leader !== leader) {
      return unsafe(
        `“${words.names[leader]}” looks ahead, but ${bad.length} of its ${words.many} never got an answer. If ${bad.length === 1 ? 'that one' : 'those'} went badly, it would not be.`,
      );
    }
  }
  return { ...reading, ...extra, restsOn: restsOn(rows) };
}

/**
 * Does the answer rest on one piece of work? Leaves each piece out in turn. Returns the piece that
 * weakens the answer most, if without it the app would say something weaker and would be at least
 * 10 points less sure.
 */
export function restsOn(rows: readonly Finished[]): string | null {
  const base = strength(rows);
  if (base.step === 0) return null;
  let worst: { id: string; sure: number } | null = null;
  for (const left of rows) {
    const without = strength(rows.filter((r) => r !== left));
    const signed = without.ahead === base.ahead ? without.sure : 1 - without.sure;
    const weaker = without.ahead !== base.ahead || without.step < base.step;
    if (weaker && base.sure - signed >= 0.1 && (worst === null || signed < worst.sure)) worst = { id: left.id, sure: signed };
  }
  return worst?.id ?? null;
}

function strength(rows: readonly Finished[]): { ahead: Way; sure: number; step: number } {
  const { chanceB } = analyse(rows);
  const sure = Math.max(chanceB, 1 - chanceB);
  const limits = [RULES.leaning, RULES.probably, RULES.almostCertain];
  return {
    ahead: chanceB >= 0.5 ? 'B' : 'A',
    sure,
    step: limits.filter((limit) => sure >= limit).length,
  };
}

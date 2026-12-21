import { phi } from './normal.ts';
import type { Analysis, Finished, Way } from './types.ts';

/**
 * What the engine assumes before it has seen any data. All on a log scale, where 0.35 means
 * "about 30% less to 42% more". Chosen for plain reasons, then checked by simulation.
 */
export const ASSUME = {
  /** How far apart two ways usually are. Keeps small tests from claiming big differences. */
  effect: 0.3,
  /** How far people's times drift from their own forecasts, overall. */
  level: 1.5,
  /** Whether long pieces run over more or less than short ones. */
  size: 0.3,
  /** How much people differ from each other. */
  maker: 0.3,
  /** Spread of single pieces: usually near 0.6, anywhere from 0.27 to 1.3. */
  noise: 0.6,
  noiseSpread: 0.4,
  /** One way may be more of a gamble than the other. */
  noiseGap: 0.3,
} as const;

/**
 * Where the stated range starts and ends. 0.06 rather than 0.1, because on made-up teams a range
 * from 0.1 to 0.9 held the truth only 70 to 79 times in 100 when the data were awkward.
 */
const EDGE = 0.06;

const steps = (from: number, to: number, count: number) =>
  Array.from({ length: count }, (_, k) => from + ((to - from) * k) / (count - 1));

/** Spreads to average over: 33 sizes of spread, times 17 gaps between the two ways. */
const LOG_NOISE = steps(Math.log(0.1), Math.log(2.5), 33);
const LOG_GAP = steps(-0.96, 0.96, 17);

/**
 * Compares the two ways. The outcome is total minutes, making plus fixing, against the maker's own
 * forecast. Straight-line model on log minutes: level + size + way + maker + spread, with the weak
 * assumptions above, averaged over the plausible amounts of spread in each way.
 *
 * It reports AVERAGE time, not typical time: a way that is usually quick but now and then causes a
 * long redo is charged for the redo. That is the term (spreadB² - spreadA²) / 2.
 *
 * No randomness: the same rows always give the same answer, in any order.
 */
export function analyse(rows: readonly Finished[]): Analysis {
  const { parts, at } = fit(rows);
  const finished: Record<Way, number> = { A: 0, B: 0 };
  for (const r of rows) finished[r.way]++;

  const cdf = (t: number) => parts.reduce((sum, p) => sum + p.weight * phi((t - p.gap) / p.sd), 0);
  const expectation = (f: (p: Part) => number) => parts.reduce((s, p) => s + p.weight * f(p), 0);
  const tenPercent = Math.log(1.1);
  const average = {} as Analysis['average'];
  const pace = {} as Analysis['pace'];
  const spread = {} as Analysis['spread'];
  const raw = {} as Analysis['raw'];
  const usedAsWas = {} as Analysis['usedAsWas'];
  for (const way of ['A', 'B'] as const) {
    const own = rows.filter((r) => r.way === way);
    const making = own.reduce((s, r) => s + r.making, 0);
    const fixing = own.reduce((s, r) => s + r.fixing, 0);
    const total = own.length ? Math.exp(at + expectation((p) => p.average[way])) : 0;
    const makingShare = making + fixing > 0 ? making / (making + fixing) : 1;
    pace[way] = Math.exp(expectation((p) => p.typical[way]));
    spread[way] = expectation((p) => p.spread[way]);
    average[way] = { total, making: total * makingShare, fixing: total * (1 - makingShare) };
    raw[way] = {
      total: own.length ? (making + fixing) / own.length : 0,
      expected: own.length ? own.reduce((s, r) => s + r.expected, 0) / own.length : 0,
    };
    usedAsWas[way] = own.length ? own.filter((r) => r.use === 'asis').length / own.length : 0;
  }
  return {
    finished,
    chanceB: cdf(0),
    change: Math.exp(expectation((p) => p.gap)) - 1,
    range80: [Math.exp(quantile(cdf, EDGE)) - 1, Math.exp(quantile(cdf, 1 - EDGE)) - 1],
    average,
    raw,
    pace,
    spread,
    usedAsWas,
    chanceSame: cdf(tenPercent) - cdf(-tenPercent),
  };
}

/** The answer for one assumed pair of spreads, and how well that pair fits the data. */
interface Part {
  weight: number;
  /** Log of B's average time over A's average time. */
  gap: number;
  sd: number;
  /** Log of each way's average time over the size of an average piece. */
  average: Record<Way, number>;
  /** The same for a typical piece, without the allowance for rare bad ones. */
  typical: Record<Way, number>;
  spread: Record<Way, number>;
}

function fit(rows: readonly Finished[]): { parts: Part[]; at: number } {
  // Sorting makes the sums identical whatever order the rows arrive in.
  const data = [...rows].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const n = data.length;
  const size = data.map((r) => Math.log(Math.max(1, r.expected)));
  const centre = n ? size.reduce((a, b) => a + b, 0) / n : 0;
  const at = n ? Math.log(size.reduce((a, b) => a + Math.exp(b), 0) / n) : 0;
  const makers = [...new Set(data.map((r) => r.maker))].sort();

  // Columns: 0 level, 1 size, 2 way, then one per maker when there is more than one.
  const belief = [
    ASSUME.level,
    ASSUME.size,
    ASSUME.effect,
    ...(makers.length > 1 ? makers.map(() => ASSUME.maker) : []),
  ];
  const d = belief.length;

  // Sums of squares and products, kept apart for each way.
  const sums = { A: emptySums(d), B: emptySums(d) };
  const x = new Float64Array(d);
  data.forEach((r, i) => {
    x.fill(0);
    x[0] = 1;
    x[1] = size[i]! - centre;
    x[2] = r.way === 'A' ? -0.5 : 0.5;
    if (makers.length > 1) x[3 + makers.indexOf(r.maker)] = 1;
    const y = Math.log(Math.max(1, r.making + r.fixing)) - size[i]!;
    const s = sums[r.way];
    s.n++;
    s.yy += y * y;
    for (let a = 0; a < d; a++) {
      s.xy[a]! += x[a]! * y;
      for (let b = 0; b < d; b++) s.xx[a * d + b]! += x[a]! * x[b]!;
    }
  });

  // For each pair of spreads: solve the straight-line model, and score how well the pair fits.
  const solved: (Part & { score: number })[] = [];
  const m = new Float64Array(d * d);
  const right = new Float64Array(d);
  const mean = new Float64Array(d);
  const unit = new Float64Array(d);
  for (const logNoise of LOG_NOISE) {
    for (const logGap of LOG_GAP) {
      const noise = { A: Math.exp(logNoise - logGap / 2), B: Math.exp(logNoise + logGap / 2) };
      const pA = 1 / noise.A ** 2;
      const pB = 1 / noise.B ** 2;
      for (let a = 0; a < d; a++) {
        right[a] = pA * sums.A.xy[a]! + pB * sums.B.xy[a]!;
        for (let b = 0; b < d; b++) {
          m[a * d + b] = pA * sums.A.xx[a * d + b]! + pB * sums.B.xx[a * d + b]!;
        }
        m[a * d + a]! += 1 / belief[a]! ** 2;
      }
      const logDet = choleskyInPlace(m, d);
      mean.set(right);
      solveInPlace(m, d, mean);
      unit.fill(0);
      unit[2] = 1;
      solveInPlace(m, d, unit);
      const variance = unit[2]!;
      let gain = 0;
      for (let a = 0; a < d; a++) gain += mean[a]! * right[a]!;
      const z1 = (logNoise - Math.log(ASSUME.noise)) / ASSUME.noiseSpread;
      const z2 = logGap / ASSUME.noiseGap;
      const score =
        -sums.A.n * Math.log(noise.A) - sums.B.n * Math.log(noise.B) -
        0.5 * logDet - 0.5 * (pA * sums.A.yy + pB * sums.B.yy - gain) -
        0.5 * z1 * z1 - 0.5 * z2 * z2;
      const level = mean[0]! + mean[1]! * (at - centre);
      const typical = { A: level - mean[2]! / 2, B: level + mean[2]! / 2 };
      const average = { A: typical.A + noise.A ** 2 / 2, B: typical.B + noise.B ** 2 / 2 };
      const gap = average.B - average.A;
      solved.push({ score, weight: 0, gap, sd: Math.sqrt(variance), average, typical, spread: noise });
    }
  }
  const best = Math.max(...solved.map((s) => s.score));
  let total = 0;
  for (const s of solved) total += s.weight = Math.exp(s.score - best);
  for (const s of solved) s.weight /= total;
  return { parts: solved, at };
}

function emptySums(d: number) {
  return { n: 0, yy: 0, xy: new Float64Array(d), xx: new Float64Array(d * d) };
}

/** Lower-triangular Cholesky factor, written over the lower half of `m`. Returns log |m|. */
function choleskyInPlace(m: Float64Array, d: number): number {
  let logDet = 0;
  for (let j = 0; j < d; j++) {
    for (let i = j; i < d; i++) {
      let s = m[i * d + j]!;
      for (let k = 0; k < j; k++) s -= m[i * d + k]! * m[j * d + k]!;
      if (i === j) {
        m[j * d + j] = Math.sqrt(s);
        logDet += Math.log(s);
      } else {
        m[i * d + j] = s / m[j * d + j]!;
      }
    }
  }
  return logDet;
}

/** Solves the system whose Cholesky factor is `l`. The answer replaces `v`. */
function solveInPlace(l: Float64Array, d: number, v: Float64Array): void {
  for (let i = 0; i < d; i++) {
    for (let k = 0; k < i; k++) v[i]! -= l[i * d + k]! * v[k]!;
    v[i]! /= l[i * d + i]!;
  }
  for (let i = d - 1; i >= 0; i--) {
    for (let k = i + 1; k < d; k++) v[i]! -= l[k * d + i]! * v[k]!;
    v[i]! /= l[i * d + i]!;
  }
}

function quantile(cdf: (t: number) => number, q: number): number {
  let low = -8;
  let high = 8;
  for (let i = 0; i < 60; i++) {
    const mid = (low + high) / 2;
    if (cdf(mid) < q) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

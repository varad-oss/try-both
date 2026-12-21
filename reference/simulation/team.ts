/** A made-up team, for checking the engine. Nothing here belongs in the app. */
import type { Finished, Way } from '../engine/index.ts';
import { randomFrom } from '../engine/random.ts';

export interface World {
  /** Log of B's average time over A's. 0 means no difference, -0.36 means B saves 30%. */
  effect: number;
  /** Spread of single pieces around their expected time, on a log scale. */
  noise: number;
  noiseA?: number;
  noiseB?: number;
  /** Extreme pieces are more common than in a normal curve. */
  heavy?: boolean;
  /** In way A, 15% of pieces go badly wrong and cost six times the others. Same average as before. */
  disasters?: boolean;
  makers: number;
  /** How much people differ in speed, and in how well each way suits them. */
  makerSpread: number;
  taste?: number;
  /** Everything gets faster (below 0) or slower over the test. */
  drift?: number;
  /** B starts worse and ends better by this much. The average effect stays the same. */
  learning?: number;
  /** False: the app never asks how long a piece should take. */
  forecast?: boolean;
  /** Makers report this share less than the truth for B, because they like it. */
  shading?: number;
}

const CHIPS = [5, 10, 15, 20, 30, 45, 60, 90, 120, 180, 240, 360, 480];

/** People tap round numbers. */
export function chip(m: number): number {
  if (m > 600) return Math.round(m / 60) * 60;
  return CHIPS.reduce((b, c) => (Math.abs(Math.log(c / m)) < Math.abs(Math.log(b / m)) ? c : b));
}

export function bell(r: () => number): number {
  let u = 0;
  while (u === 0) u = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r());
}

export class Team {
  readonly random: () => number;
  private readonly speed: number[];
  private readonly suits: number[];
  private readonly world: World;

  constructor(seed: string, world: World) {
    this.world = world;
    this.random = randomFrom(seed);
    this.speed = Array.from({ length: world.makers }, () => world.makerSpread * bell(this.random));
    this.suits = Array.from({ length: world.makers }, () => (world.taste ?? 0) * bell(this.random));
  }

  /** Piece `i` of `n`, done in this way. `trouble` is the part nobody could see beforehand. */
  piece(i: number, n: number, way: Way): Finished & { trouble: number } {
    const w = this.world;
    const r = this.random;
    const maker = Math.floor(Math.pow(r(), 1.4) * w.makers);
    const size = Math.log(60) + 0.8 * bell(r);
    const expected = chip(Math.exp(size));
    const when = i / Math.max(1, n - 1);
    const side = way === 'B' ? 0.5 : -0.5;
    let effect = side * (w.effect + this.suits[maker]!);
    if (way === 'B' && w.learning) effect += w.learning * (1 - 2 * when);
    const spread = (way === 'A' ? w.noiseA : w.noiseB) ?? w.noise;
    let trouble: number;
    if (w.disasters && way === 'A') {
      trouble = (r() < 0.15 ? Math.log(3.4) : Math.log(0.5765)) + 0.45 * bell(r) - 0.45 ** 2 / 2;
    } else if (w.heavy) {
      let c = 0;
      const z = bell(r);
      for (let k = 0; k < 4; k++) c += bell(r) ** 2;
      trouble = (spread * z) / Math.sqrt(c / 4) / Math.SQRT2 - spread ** 2 / 2;
    } else {
      trouble = spread * bell(r) - spread ** 2 / 2;
    }
    const base = Math.log(60) + 0.85 * (size - Math.log(60)) + 0.1;
    let total = Math.exp(base + this.speed[maker]! + effect + (w.drift ?? 0) * (when - 0.5) + trouble);
    if (w.shading && way === 'B') total *= 1 - w.shading;
    const asis = r() < (way === 'A' ? 0.35 : 0.6);
    const share = asis ? 0 : way === 'A' ? 0.6 : 0.3;
    const fixing = share ? chip(total * share) : 0;
    return {
      id: String(i).padStart(4, '0'),
      way,
      maker: `m${maker}`,
      expected: w.forecast === false ? 60 : expected,
      making: chip(total * (1 - share)),
      fixing,
      use: fixing ? 'fixed' : 'asis',
      trouble,
    };
  }
}

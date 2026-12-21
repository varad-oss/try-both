import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  analyse, changeFor, drawLots, judge, minutes, read, RULES, weeksFor,
  type Finished, type Missing, type TestWords, type Way,
} from '../../src/engine/index';

interface Case {
  name: string;
  input: { rows: Finished[]; missing: Missing[]; planned: number; closed: boolean };
  expected: {
    chanceB: number; change: number; range80: [number, number]; averageA: number; averageB: number;
    chanceSame: number; verdict: string; leader: Way | null; final: boolean; canStop: boolean;
    restsOn: string | null; sentence: string; detail: string; why: string;
  };
}
const load = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const { cases } = load('./cases.json') as { cases: Case[] };
const words = (c: Pick<Case['input'], 'planned' | 'closed'>): TestWords => ({
  names: { A: 'Rovo drafts', B: 'We outline' }, one: 'brief', many: 'briefs', planned: c.planned, closed: c.closed,
});
const byName = (name: string) => cases.find((c) => c.name === name)!;

describe('lots', () => {
  it('gives the same lots for the same seed, and others for another seed', () => {
    expect(drawLots('test-1', 40)).toEqual(drawLots('test-1', 40));
    expect(drawLots('test-1', 40)).not.toEqual(drawLots('test-2', 40));
    expect(drawLots('try-both', 12).join('')).toBe(load('./lots.json').tryBoth12);
  });
  it('a longer test starts with the same lots as a shorter one', () => {
    expect(drawLots('test-1', 80).slice(0, 40)).toEqual(drawLots('test-1', 40));
  });
  it('never lets one way get more than three ahead', () => {
    for (let s = 0; s < 300; s++) {
      let gap = 0;
      for (const way of drawLots(`gap-${s}`, 80)) {
        gap += way === 'A' ? 1 : -1;
        expect(Math.abs(gap)).toBeLessThanOrEqual(3);
      }
    }
  });
  it('puts each way in each place about half of the time', () => {
    const inPlace = Array<number>(24).fill(0);
    for (let s = 0; s < 4000; s++) drawLots(`place-${s}`, 24).forEach((w, i) => (inPlace[i]! += w === 'A' ? 1 : 0));
    for (const n of inPlace) expect(Math.abs(n / 4000 - 0.5)).toBeLessThan(0.04);
  });
});

describe('worked examples', () => {
  for (const c of cases) {
    it(c.name, () => {
      const j = judge(c.input.rows, c.input.missing, words(c.input));
      const a = j.analysis;
      const near = (got: number, want: number) => expect(Math.abs(got - want)).toBeLessThan(1e-6 * Math.max(1, Math.abs(want)));
      near(a.chanceB, c.expected.chanceB);
      near(a.change, c.expected.change);
      near(a.range80[0], c.expected.range80[0]);
      near(a.range80[1], c.expected.range80[1]);
      near(a.average.A.total, c.expected.averageA);
      near(a.average.B.total, c.expected.averageB);
      near(a.chanceSame, c.expected.chanceSame);
      expect({
        verdict: j.verdict, leader: j.leader, final: j.final, canStop: j.canStop,
        restsOn: j.restsOn, sentence: j.sentence, detail: j.detail, why: j.why,
      }).toEqual({
        verdict: c.expected.verdict, leader: c.expected.leader, final: c.expected.final, canStop: c.expected.canStop,
        restsOn: c.expected.restsOn, sentence: c.expected.sentence, detail: c.expected.detail, why: c.expected.why,
      });
    });
  }
});

describe('rules that must always hold', () => {
  const rows = byName('forty pieces, B saves time').input.rows;
  const other = (w: Way): Way => (w === 'A' ? 'B' : 'A');

  it('the order of the rows changes nothing at all', () => {
    expect(analyse([...rows].reverse())).toEqual(analyse(rows));
  });
  it('swapping the two names mirrors the answer', () => {
    const one = analyse(rows);
    const two = analyse(rows.map((r) => ({ ...r, way: other(r.way) })));
    expect(two.chanceB).toBeCloseTo(1 - one.chanceB, 6);
    expect(two.change).toBeCloseTo(1 / (1 + one.change) - 1, 6);
    expect(changeFor(one, 'A').range80[0]).toBeCloseTo(two.range80[0], 5);
  });
  it('counting in other units changes nothing but the minutes', () => {
    const one = analyse(rows);
    const two = analyse(rows.map((r) => ({ ...r, expected: r.expected * 3, making: r.making * 3, fixing: r.fixing * 3 })));
    expect(two.chanceB).toBeCloseTo(one.chanceB, 9);
    expect(two.average.A.total).toBeCloseTo(3 * one.average.A.total, 6);
  });
  it('the two averages always agree with the stated change', () => {
    for (const c of cases.filter((x) => x.input.rows.length > 1)) {
      const a = analyse(c.input.rows);
      if (a.finished.A && a.finished.B) expect(a.average.B.total / a.average.A.total - 1).toBeCloseTo(a.change, 9);
    }
  });
  it('extra fixing in one way always counts against that way', () => {
    const worse = rows.map((r) => (r.way === 'B' ? { ...r, fixing: r.fixing + 45 } : r));
    expect(analyse(worse).chanceB).toBeLessThan(analyse(rows).chanceB);
  });
  it('charges a way for rare disasters, not only for its usual pace', () => {
    const calm: Finished[] = Array.from({ length: 40 }, (_, i) => ({
      id: String(i).padStart(2, '0'), way: i % 2 ? 'B' : 'A', maker: 'm', expected: 60,
      making: 55 + (i % 5) * 3, fixing: 0, use: 'asis',
    }));
    const wild = calm.map((r, i) => (r.way === 'A' ? { ...r, making: i % 10 === 0 ? 300 : 40 } : r));
    expect(analyse(wild).average.A.total).toBeGreaterThan(55);
  });
  it('never says a word about a winner before each way has enough pieces', () => {
    const few = rows.filter((r) => r.way === 'A' || Number(r.id) < 12);
    const a = analyse(few);
    expect(a.finished.B).toBeLessThan(RULES.speakFrom);
    expect(read(a, words({ planned: 40, closed: false })).leader).toBeNull();
  });
  it('gives no winner when more than one in five of a way is missing', () => {
    const missing = rows.filter((r) => r.way === 'A').slice(0, 5);
    const left = rows.filter((r) => !missing.includes(r));
    expect(judge(left, missing, words({ planned: 40, closed: true })).verdict).toBe('not-safe');
  });
  it('copes with zero, huge and odd numbers', () => {
    const odd: Finished[] = [
      { id: '1', way: 'A', maker: 'x', expected: 0, making: 0, fixing: 0, use: 'asis' },
      { id: '2', way: 'B', maker: 'y', expected: 1e6, making: 1e6, fixing: 1e6, use: 'redone' },
    ];
    const a = analyse(odd);
    for (const v of [a.chanceB, a.change, ...a.range80, a.average.A.total]) expect(Number.isFinite(v)).toBe(true);
  });
});

describe('words', () => {
  it('writes times the way people say them', () => {
    expect([1, 45, 89, 90, 100, 120, 478].map((m) => minutes(m))).toEqual(['1 min', '45 min', '89 min', '1 h 30', '1 h 40', '2 h', '8 h']);
    expect([3, 53, 61, 68, 89].map((m) => minutes(m, true))).toEqual(['3 min', '53 min', '1 h', '1 h 10', '1 h 30']);
  });
  it('never prints a calculated chance, a long dash or the word “prove”', () => {
    for (const c of cases) {
      const j = judge(c.input.rows, c.input.missing, words(c.input));
      expect(`${j.sentence} ${j.detail} ${j.why}`).not.toMatch(/—|prove|\d\.\d|significan/i);
    }
  });
  it('plans weeks from the team’s own pace', () => {
    expect(weeksFor(40, 14)).toBe(3);
    expect(weeksFor(40, 0)).toBeNull();
  });
});

describe('the sample team', () => {
  const sample = load('../sample/sample-team.json');
  it('tells its story through the real engine', () => {
    for (const step of sample.check) {
      const until = sample.pieces.filter((p: { n: number }) => p.n <= step.drawn);
      const id = (p: { n: number }) => ({ ...p, id: String(p.n).padStart(2, '0') });
      const rows = until.filter((p: { cancelled: boolean }) => !p.cancelled).map(id);
      const missing = until.filter((p: { cancelled: boolean }) => p.cancelled).map(id);
      const j = judge(rows, missing, {
        names: { A: sample.test.ways.A.name, B: sample.test.ways.B.name },
        one: sample.test.one, many: sample.test.many, planned: sample.test.planned, closed: step.drawn === 40,
      });
      expect(j.analysis.chanceB).toBeCloseTo(step.chanceB, 5);
      expect([j.verdict, j.leader, j.sentence, j.detail, j.why]).toEqual([step.verdict, step.leader, step.sentence, step.detail, step.why]);
    }
  });
});

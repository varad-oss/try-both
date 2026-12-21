import { describe, expect, it } from 'vitest';
import type { Answer, Piece, Test } from '../../src/core/model';
import { checkLines, testView, type CheckFacts, type PageInput } from '../../src/core/page';
import { summarise } from '../../src/core/summary';
import sample from '../sample/sample-team.json';

const DAY = 86_400_000;
const T0 = Date.UTC(2026, 10, 2, 9);
const names = { A: sample.test.ways.A.name, B: sample.test.ways.B.name };

/** A finished test of 40 with nothing odd, plus the changes. */
function factsWith(changes: Partial<CheckFacts>): CheckFacts {
  return {
    one: 'brief', many: 'briefs', names, ended: true,
    finished: 40, missing: 0, drawn: 40, leftOut: 0, verdict: 'probably', otherWay: 0, restsOn: null,
    clock: { A: { short: 2, of: 20 }, B: { short: 3, of: 20 } },
    coverage: { through: 40, done: 40 },
    ...changes,
  };
}

/** The sample team (made-up data) with its first n pieces drawn, read on the day after the last one. Pieces after `doneUpTo` are still open. */
function sampleAt(n: number, status: Test['status'] = 'running', doneUpTo = n): PageInput {
  const test: Test = {
    ...sample.test, id: 'tsample000001', projectId: '10001', workType: { id: '10042', name: 'Brief' }, label: '',
    status, seed: 'S'.repeat(32), createdBy: 'mina', createdAt: T0 - DAY, startedAt: T0,
    ...(status === 'ended' && { ended: { at: T0 + 60 * DAY, how: 'complete' as const, finished: 0 } }),
  };
  const pieces: Piece[] = [];
  const answers: (Answer | undefined)[] = [];
  for (const sp of sample.pieces.filter((p) => p.n <= n)) {
    const drawnAt = T0 + sp.startDay * DAY;
    const piece: Piece = { n: sp.n - 1, issueId: String(20000 + sp.n), issueKey: `MKT-${sp.n}`, way: sp.way as 'A' | 'B', maker: sp.maker, expected: sp.expected, drawnAt };
    if (sp.otherWay) piece.otherWay = 'Sample';
    if (sp.cancelled) piece.cancelled = drawnAt + 1;
    else if (sp.finishDay !== null && sp.n <= doneUpTo) piece.handed = { at: T0 + sp.finishDay * DAY, minutes: sp.making, clock: null, to: sp.next };
    pieces.push(piece);
    answers.push(piece.handed ? { by: sp.next, at: piece.handed.at, use: sp.use as Answer['use'], minutes: sp.fixing } : undefined);
  }
  const last = Math.max(...pieces.map((p) => p.handed?.at ?? p.drawnAt));
  const { closed: _closed, ...sum } = summarise(test, pieces, answers, last + DAY);
  return {
    test, summary: { rev: 7, at: last + DAY, ...sum },
    may: { manage: true, create: true },
    guesses: { mine: 'A', count: 8, totals: sample.guesses },
    coverage: { through: 30, done: 32 },
    me: 'nobody',
  };
}
const runningTest = sampleAt(32);

const pick = <T extends object, K extends keyof T>(o: T, ks: K[]) => Object.fromEntries(ks.map((k) => [k, o[k]]));

describe('How sure is this?', () => {
  it.each([
    [{ finished: 39, missing: 1, verdict: 'probably' }, false, '1 brief never got an answer. That does not change who is ahead.'],
    [{ finished: 39, missing: 1, verdict: 'too-close' }, false, '1 brief never got an answer.'],
    [{ finished: 30, missing: 10, verdict: 'not-safe' }, false, '10 briefs never got an answer. That is why no way is named.'],
    [{ finished: 40, missing: 0 }, true, 'Every brief got an answer.'],
    [{ otherWay: 1, finished: 39 }, false, '1 brief was done another way. It still counts for the way it drew.'],
    [{ otherWay: 11, finished: 40 }, false, 'Many were done another way, so the real difference may be bigger than it looks.'],
    [{ coverage: { through: 28, done: 30 } }, true, '28 of the 30 briefs finished since the start went through the test.'],
    [{ coverage: { through: 18, done: 30 } }, false, 'Only 18 of the 30 briefs finished since the start went through the test. The rest may be different.'],
    [{ clock: { A: { short: 2, of: 11 }, B: { short: 7, of: 12 } } }, false, 'People typed less than the clock showed more often for “We outline, Rovo fills it in” (7 of 12) than for “Rovo drafts, we fix it” (2 of 11). Its times may be a little too kind.'],
    [{ clock: { A: { short: 1, of: 4 }, B: { short: 7, of: 12 } } }, null, 'typed less'], // too few: no line at all
  ] as [Partial<CheckFacts>, boolean | null, string][])('%j', (facts, good, text) => {
    const line = checkLines(factsWith(facts)).find((l) => l.text.includes(text));
    if (good === null) expect(line).toBeUndefined(); else expect(line).toEqual({ good, text });
  });

  it('always says how the lots were drawn and that the ways were hidden', () => {
    expect(checkLines(factsWith({})).slice(0, 2)).toEqual([
      { good: true, text: 'Every brief drew its way by lot, after its maker said how long it should take.' },
      { good: true, text: 'The people who answered were not told which way it was.' },
    ]);
  });
  it('says when one brief decides it, and names it only once the test has ended', () => {
    expect(checkLines(factsWith({}))).toContainEqual({ good: true, text: 'No single brief decides the answer.' });
    expect(checkLines(factsWith({ restsOn: 'MKT-12' }))).toContainEqual({ good: false, text: 'The answer rests on one brief, MKT-12. Without it the app would be less sure.' });
    expect(checkLines(factsWith({ restsOn: 'MKT-12', ended: false }))).toContainEqual({ good: false, text: 'The answer rests on one brief. Without it the app would be less sure.' });
  });
  it('says nothing about a deciding brief when no way is named', () => {
    expect(checkLines(factsWith({ verdict: 'too-close' })).some((l) => l.text.includes('decides') || l.text.includes('rests on'))).toBe(false);
  });
  it('counts several briefs done another way, below a quarter', () => {
    expect(checkLines(factsWith({ otherWay: 3 }))).toContainEqual({ good: false, text: '3 briefs were done another way. They still count for the way they drew.' });
    expect(checkLines(factsWith({}))).toContainEqual({ good: true, text: 'Every brief was done the way it drew.' });
  });
  it.each([
    [0, 40, true, 'No brief was left out before its draw.'],
    [1, 40, true, '1 brief was left out before its draw.'],
    [2, 40, true, '2 briefs were left out before their draw.'],
    [12, 40, false, '12 briefs were left out before their draw. If people chose which ones, the ways may have had different work.'],
  ])('%i left out of %i drawn', (leftOut, drawn, good, text) => {
    expect(checkLines(factsWith({ leftOut, drawn }))).toContainEqual({ good, text });
  });
  it('leaves out the coverage line when Jira could not count', () => {
    expect(checkLines(factsWith({ coverage: null })).some((l) => l.text.includes('since the start'))).toBe(false);
  });
});

describe('the view of a test', () => {
  it('sends no person, seed or coming lot to the browser, and no name for a stick while the test runs', () => {
    const text = JSON.stringify(testView(runningTest));
    for (const secret of ['ravi', 'mina', 'asha', runningTest.test.seed]) expect(text).not.toContain(secret);
    const sticks = [...testView(runningTest).lanes.A.sticks, ...testView(runningTest).lanes.B.sticks];
    expect(sticks).toHaveLength(31);
    for (const s of sticks) expect(Object.keys(s).sort()).toEqual(['expected', 'fixing', 'making', 'use']);
  });
  it('shows an open piece only to its maker while the test runs, and every open piece once it has ended', () => {
    const half = sampleAt(32, 'running', 24);
    const mine = { ...half, me: 'ravi' };
    const keysOf = (open: { issueKey: string }[]) => open.map((o) => o.issueKey);
    const ravis = half.summary.open.filter((o) => o.maker === 'ravi');
    expect(ravis.length).toBeGreaterThan(0);
    expect(ravis.length).toBeLessThan(half.summary.open.length);
    expect(keysOf(testView(mine).open)).toEqual(keysOf(ravis));
    expect(testView(half).open).toEqual([]);
    expect(testView(half).progress.open).toBe(half.summary.open.length);
    for (const o of testView(mine).open) expect(Object.keys(o).sort()).toEqual(['issueKey', 'since', 'waitingFor']);
    const ended = sampleAt(32, 'ended', 24);
    expect(ended.summary.open.length).toBeGreaterThan(0);
    expect(testView(ended).open).toHaveLength(ended.summary.open.length);
  });
  it('orders sticks by length while the test runs, so the newest cannot be told apart', () => {
    for (const w of ['A', 'B'] as const) {
      const lengths = testView(runningTest).lanes[w].sticks.map((s) => s.making + s.fixing);
      expect(lengths).toEqual([...lengths].sort((x, y) => x - y));
    }
  });
  it('passes the engine’s words on untouched', () => {
    expect(testView(runningTest).reading).toMatchObject(pick(runningTest.summary.judgement, ['sentence', 'detail', 'why', 'verdict', 'canStop', 'final']));
  });
  it('keeps the guess totals back until the test has ended', () => {
    expect(testView(runningTest).guesses).toEqual({ mine: 'A', count: 8 });
    expect(testView(sampleAt(40, 'ended')).guesses).toEqual({ mine: 'A', count: 8, totals: { A: 6, B: 2 } });
  });
  it('names each stick by its item once the test has ended', () => {
    const ended = testView(sampleAt(40, 'ended'));
    expect(ended.lanes.A.sticks.every((s) => typeof s.issueId === 'string')).toBe(true);
  });
  it('gives the lanes the engine’s averages and the pieces as they are', () => {
    const v = testView(runningTest);
    const a = runningTest.summary.analysis;
    expect(v.lanes.B).toMatchObject({ count: a.finished.B, average: a.average.B.total, making: a.average.B.making, fixing: a.average.B.fixing });
    expect(v.lanes.B.asIs).toBe(v.lanes.B.sticks.filter((s) => s.use === 'asis').length);
    expect(v.progress).toEqual(runningTest.summary.progress);
    expect(v.rev).toBe(7);
  });
  it('counts typed times against the clock per way, and says so when one way falls short more often', () => {
    const input = sampleAt(32);
    input.summary.pieces = input.summary.pieces.map((p) => (p.state === 'finished' ? { ...p, clock: p.way === 'B' ? (p.making ?? 0) * 2 : (p.making ?? 0) } : p));
    const line = testView(input).checks.find((l) => l.text.startsWith('People typed less'));
    const of = (w: 'A' | 'B') => input.summary.pieces.filter((p) => p.way === w && p.state === 'finished').length;
    expect(line?.text).toBe(`People typed less than the clock showed more often for “${names.B}” (${of('B')} of ${of('B')}) than for “${names.A}” (0 of ${of('A')}). Its times may be a little too kind.`);
  });
  it('keeps who decided and who made the test to the server', () => {
    const ended = sampleAt(40, 'ended');
    ended.test.decision = { choice: 'B', by: 'mina', at: T0 + 61 * DAY, showOnNew: true };
    expect(testView(ended).test.decision).toEqual({ choice: 'B', at: T0 + 61 * DAY, showOnNew: true });
    expect(JSON.stringify(testView(ended))).not.toContain('mina');
  });
});

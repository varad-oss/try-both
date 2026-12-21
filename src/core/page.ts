import type { Judgement, Verdict, Way } from '../engine/index';
import type { Test, Use } from './model';
import type { Open } from './settle';
import type { Summary } from './summary';

/** One finished piece in its lane. `issueId` only once the test has ended, or in the sample. */
export interface Stick { expected: number; making: number; fixing: number; use: Use; issueId?: string }

export interface Lane { asIs: number; count: number; average: number; making: number; fixing: number; sticks: Stick[] }

/** What the page may know about a test. Built field by field; never a stored record. */
export interface TestView {
  test: {
    id: string; question: string; one: string; many: string;
    ways: Record<Way, { name: string; how: string }>;
    planned: number; status: Test['status'];
    startedAt?: number;
    ended?: { at: number; how: 'complete' | 'stopped' | 'sure'; finished: number };
    decision?: { choice: Way | 'free'; at: number; showOnNew: boolean };
    sample?: true;
  };
  may: { manage: boolean; create: boolean };
  /** Word for word from judge(). */
  reading: Pick<Judgement, 'sentence' | 'detail' | 'why' | 'verdict' | 'canStop' | 'final' | 'leader'>;
  /** R16: said for good once an admin stopped the test early; null otherwise. */
  stopped: string | null;
  lanes: Record<Way, Lane>;
  progress: Summary['progress'];
  checks: { good: boolean; text: string }[];
  /** `totals` only once the test has ended. */
  guesses: { mine: Way | 'skipped' | null; count: number; totals?: Record<Way, number> };
  open: Omit<Open, 'maker'>[];
  rev: number;
  /** Titles of the sticks' items, read as the viewer, once the test has ended or in the sample. Items they may not open are left out. */
  titles?: Record<string, string>;
}

/** One line in the list of a project's tests. */
export interface TestRow {
  id: string; question: string; status: Test['status']; one: string; many: string;
  workTypeId: string;
  ways: Record<Way, { name: string }>;
  startedAt?: number;
  ended?: { at: number };
  decision?: { choice: Way | 'free'; at: number; showOnNew: boolean };
  planned: number;
  /** The engine's verdict as last kept; none for a draft. */
  verdict?: Judgement['verdict'];
  /** The engine's sentence as last kept; null for a draft. */
  sentence: string | null;
}

/** The project's tests, and what this person may do in the project. */
export interface TestList { tests: TestRow[]; may: { manage: boolean; create: boolean } }

export interface PageInput {
  test: Test;
  summary: Summary;
  may: { manage: boolean; create: boolean };
  guesses: { mine: Way | 'skipped' | null; count: number; totals: Record<Way, number> };
  /** Items of this kind finished in Jira since the start, and how many of them went through the test. null when Jira could not count. */
  coverage: { through: number; done: number } | null;
  /** Who is looking. Used only to show them their own open pieces; never sent back. */
  me: string;
}

/** What "How sure is this?" is about. Counts of pieces, never people. */
export interface CheckFacts {
  one: string;
  many: string;
  names: Record<Way, string>;
  ended: boolean;
  finished: number;
  missing: number;
  /** Pieces that drew a way, and items left out before their draw. */
  drawn: number;
  leftOut: number;
  verdict: Verdict;
  otherWay: number;
  /** The item key the answer rests on, or null. Shown only once the test has ended. */
  restsOn: string | null;
  /** Per way: pieces where the typed time was under 80% of the clock, of the pieces where the clock could tell. */
  clock: Record<Way, { short: number; of: number }>;
  coverage: { through: number; done: number } | null;
}

const NAMED: readonly Verdict[] = ['leaning', 'probably', 'almost-certain'];
const SHORT = 0.8;
const CLOCK_MIN = 5;
const CLOCK_GAP = 0.3;
const COVERED = 0.8;
/** More than this share left out, and at least LEFT_MIN of them, gets the careful line. */
const LEFT_SHARE = 0.1;
const LEFT_MIN = 3;

/** The lines of "How sure is this?" (document 01), each in its good or its careful version. */
export function checkLines(f: CheckFacts): { good: boolean; text: string }[] {
  const of = (n: number) => `${n} ${n === 1 ? f.one : f.many}`;
  const named = NAMED.includes(f.verdict);
  const lines = [
    { good: true, text: `Every ${f.one} drew its way by lot, after its maker said how long it should take.` },
    { good: true, text: 'The people who answered were not told which way it was.' },
  ];

  if (f.missing === 0) lines.push({ good: true, text: `Every ${f.one} got an answer.` });
  else {
    const after = f.verdict === 'not-safe' ? ' That is why no way is named.' : named ? ' That does not change who is ahead.' : '';
    lines.push({ good: false, text: `${of(f.missing)} never got an answer.${after}` });
  }

  if (f.otherWay === 0) lines.push({ good: true, text: `Every ${f.one} was done the way it drew.` });
  else if (f.otherWay / Math.max(1, f.finished) > 0.25) lines.push({ good: false, text: 'Many were done another way, so the real difference may be bigger than it looks.' });
  else if (f.otherWay === 1) lines.push({ good: false, text: `1 ${f.one} was done another way. It still counts for the way it drew.` });
  else lines.push({ good: false, text: `${of(f.otherWay)} were done another way. They still count for the way they drew.` });

  if (f.leftOut === 0) lines.push({ good: true, text: `No ${f.one} was left out before its draw.` });
  else {
    const text = f.leftOut === 1 ? `1 ${f.one} was left out before its draw.` : `${of(f.leftOut)} were left out before their draw.`;
    const careful = f.leftOut >= LEFT_MIN && f.leftOut / (f.leftOut + f.drawn) > LEFT_SHARE;
    lines.push(careful ? { good: false, text: `${text} If people chose which ones, the ways may have had different work.` } : { good: true, text });
  }

  if (named) {
    if (f.restsOn === null) lines.push({ good: true, text: `No single ${f.one} decides the answer.` });
    else lines.push({ good: false, text: `The answer rests on one ${f.one}${f.ended ? `, ${f.restsOn}` : ''}. Without it the app would be less sure.` });
  }

  const share = (w: Way) => f.clock[w].short / f.clock[w].of;
  if (f.clock.A.of >= CLOCK_MIN && f.clock.B.of >= CLOCK_MIN && Math.abs(share('A') - share('B')) >= CLOCK_GAP) {
    const [hi, lo]: [Way, Way] = share('A') > share('B') ? ['A', 'B'] : ['B', 'A'];
    const part = (w: Way) => `“${f.names[w]}” (${f.clock[w].short} of ${f.clock[w].of})`;
    lines.push({ good: false, text: `People typed less than the clock showed more often for ${part(hi)} than for ${part(lo)}. Its times may be a little too kind.` });
  }

  const c = f.coverage;
  if (c && c.done > 0) {
    const text = `${c.through} of the ${c.done} ${f.many} finished since the start went through the test.`;
    lines.push(c.through / c.done >= COVERED ? { good: true, text } : { good: false, text: `Only ${text} The rest may be different.` });
  }
  return lines;
}

/** The page's view of one test. Ways of pieces stay hidden in nameless sticks while it runs. */
export function testView(i: PageInput): TestView {
  const { test: t, summary: s } = i;
  const over = t.status === 'ended';
  const named = over || t.sample === true;
  const j = s.judgement;

  const lane = (w: Way): Lane => {
    const sticks = s.pieces
      .filter((p) => p.way === w && p.state === 'finished')
      .sort((x, y) => (x.answeredAt ?? 0) - (y.answeredAt ?? 0))
      .map((p): Stick => ({ expected: p.expected, making: p.making ?? 0, fixing: p.fixing ?? 0, use: p.use ?? 'asis', ...(named && { issueId: p.issueId }) }));
    // While it runs, the order of finishing would show which lane the newest piece went to.
    if (!named) sticks.sort((x, y) => x.making + x.fixing - (y.making + y.fixing) || x.expected - y.expected);
    const avg = s.analysis.average[w];
    return { asIs: sticks.filter((x) => x.use === 'asis').length, count: s.analysis.finished[w], average: avg.total, making: avg.making, fixing: avg.fixing, sticks };
  };

  const clock = (w: Way) => {
    const known = s.pieces.filter((p) => p.way === w && p.state === 'finished' && p.clock !== undefined && p.making !== undefined);
    return { short: known.filter((p) => (p.making ?? 0) < SHORT * (p.clock ?? 0)).length, of: known.length };
  };
  const rests = j.restsOn === null ? null : (s.pieces.find((p) => String(p.n).padStart(4, '0') === j.restsOn)?.issueKey ?? null);

  return {
    test: {
      id: t.id, question: t.question, one: t.one, many: t.many,
      ways: { A: { name: t.ways.A.name, how: t.ways.A.how }, B: { name: t.ways.B.name, how: t.ways.B.how } },
      planned: t.planned, status: t.status,
      ...(t.startedAt !== undefined && { startedAt: t.startedAt }),
      ...(t.ended && { ended: { at: t.ended.at, how: t.ended.how, finished: t.ended.finished } }),
      ...(t.decision && { decision: { choice: t.decision.choice, at: t.decision.at, showOnNew: t.decision.showOnNew } }),
      ...(t.sample && { sample: true as const }),
    },
    may: { manage: i.may.manage, create: i.may.create },
    reading: { sentence: j.sentence, detail: j.detail, why: j.why, verdict: j.verdict, canStop: j.canStop, final: j.final, leader: j.leader },
    stopped: t.ended?.how === 'stopped'
      ? `Stopped after ${t.ended.finished} of ${t.planned}${j.leader === null ? '' : ', while it was ahead'}. Stopping early makes an answer look surer than it is.`
      : null,
    lanes: { A: lane('A'), B: lane('B') },
    progress: { ...s.progress },
    checks: checkLines({
      one: t.one, many: t.many, names: { A: t.ways.A.name, B: t.ways.B.name }, ended: over,
      finished: s.progress.finished, missing: s.progress.missing, verdict: j.verdict,
      drawn: s.pieces.length, leftOut: s.leftOut,
      otherWay: s.pieces.filter((p) => p.otherWay).length,
      restsOn: rests, clock: { A: clock('A'), B: clock('B') }, coverage: i.coverage,
    }),
    guesses: { mine: i.guesses.mine, count: i.guesses.count, ...(over && { totals: { A: i.guesses.totals.A, B: i.guesses.totals.B } }) },
    // While it runs, an open key seen by all would leave the list as its stick lands in a lane.
    open: s.open.filter((o) => over || o.maker === i.me).map((o) => ({ issueKey: o.issueKey, since: o.since, waitingFor: o.waitingFor })),
    rev: s.rev,
  };
}

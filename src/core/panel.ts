import { SAY } from './words';
import type { Answer, Piece, Test, Use, Way } from './model';
import { clockMinutes, FIXING_CHIPS, MAKING_CHIPS, nearestChip } from './time';

/** What the item key holds, as far as the panel needs it. */
export interface Mark { testId: string; n?: number; out?: { reason: string; by: string; at: number } }

/**
 * Everything the server knows about one item for one person. Built by the service, turned into a
 * view here. The view is the only thing that leaves the server.
 */
export interface PanelInput {
  me: string;
  now: number;
  timeZone: string;
  mayEdit: boolean;
  /** The test the item is in, could enter, or whose chosen way it shows. */
  test: Test | null;
  /** none: no test. enter: may enter the running test. marked: has an item key. tip: shows a chosen way. */
  place: 'none' | 'enter' | 'marked' | 'tip';
  mark?: Mark;
  piece?: Piece;
  answer?: Answer;
  myGuess: { way: Way } | { skipped: true } | null;
  /** Names for the maker and the next person only. */
  names: Record<string, string>;
  progress?: { finished: number; planned: number };
  /** For a chosen way: how many finished, and the engine's final sentence. */
  tip?: { finished: number; sentence: string };
}

/** In the sample, every state but none carries `sample: true`. */
export type PanelView = (
  | { state: 'none' }
  | { state: 'guess'; testId: string; question: string; one: string; ways: Record<Way, string> }
  | { state: 'start'; question: string; one: string; chips: number[]; canDraw: boolean }
  | { state: 'leftOut'; one: string; reason: string; canPutBack: boolean }
  | { state: 'yours'; one: string; name: string; how: string; drawnAt: number; expected: number; otherWay: string | null; chips: number[]; suggest: { clock: number; chip: number } | null }
  | { state: 'waiting'; one: string; to: string; at: number; maker: true; minutes: number; expected: number }
  | { state: 'waiting'; one: string; to: string; at: number; maker: false; canAnswer: boolean }
  | { state: 'answer'; one: string; from: string; chips: number[]; note?: string }
  | { state: 'done'; one: string; many: string; finished: number; planned: number; testId: string; cancelled: boolean; mine: { use: Use; minutes: number } | null; drew: { name: string } | null }
  | { state: 'someoneElses'; one: string; maker: string; canTakeOver: boolean }
  | { state: 'over'; one: string; many: string; drew: { name: string } | null; chosen: { name: string; how: string } | null }
  | { state: 'tip'; testId: string; many: string; name: string; how: string; endedAt: number; finished: number; sentence: string }
) & { sample?: true };

export type LozengeType = 'default' | 'inprogress' | 'moved' | 'new' | 'removed' | 'success';

const SOMEONE = 'Someone';

/**
 * Builds the view field by field. The way of a piece goes only to its maker while the test runs;
 * once it has ended it may go to all. No stored record is passed on as it is.
 */
export function panelView(i: PanelInput): PanelView {
  const v = viewOf(i);
  return i.test?.sample && v.state !== 'none' ? { ...v, sample: true } : v;
}

function viewOf(i: PanelInput): PanelView {
  const t = i.test;
  if (!t || i.place === 'none') return { state: 'none' };
  const name = (id: string) => i.names[id] ?? SOMEONE;
  const over = t.status === 'ended';

  if (i.place === 'tip') {
    const d = t.decision;
    if (!d || d.choice === 'free' || !t.ended || !i.tip) return { state: 'none' };
    const w = t.ways[d.choice];
    return { state: 'tip', testId: t.id, many: t.many, name: w.name, how: w.how, endedAt: t.ended.at, finished: i.tip.finished, sentence: i.tip.sentence };
  }

  const mark = i.mark;
  if (mark?.out) return { state: 'leftOut', one: t.one, reason: mark.out.reason, canPutBack: i.mayEdit && !over };

  const p = i.piece;
  if (!p) {
    if (over) return { state: 'over', one: t.one, many: t.many, drew: null, chosen: chosen(t) };
    if (i.myGuess === null && i.mayEdit) return { state: 'guess', testId: t.id, question: t.question, one: t.one, ways: { A: t.ways.A.name, B: t.ways.B.name } };
    return { state: 'start', question: t.question, one: t.one, chips: [...MAKING_CHIPS], canDraw: i.mayEdit };
  }

  const drew = over ? { name: t.ways[p.way].name } : null;
  const answered = i.answer !== undefined && p.handed !== undefined;
  if (p.cancelled !== undefined || answered) {
    const mine = i.answer && i.answer.by === i.me ? { use: i.answer.use, minutes: i.answer.minutes } : null;
    const progress = i.progress ?? { finished: 0, planned: t.planned };
    return { state: 'done', one: t.one, many: t.many, finished: progress.finished, planned: progress.planned, testId: t.id, cancelled: p.cancelled !== undefined, mine, drew };
  }
  if (over) return { state: 'over', one: t.one, many: t.many, drew, chosen: chosen(t) };

  if (p.handed) {
    const to = name(p.handed.to);
    // In the sample the maker handed it to themself, and answers it too.
    const both = t.sample === true && p.handed.to === i.me;
    if (p.maker === i.me && !both) return { state: 'waiting', one: t.one, to, at: p.handed.at, maker: true, minutes: p.handed.minutes, expected: p.expected };
    if (p.handed.to === i.me) return { state: 'answer', one: t.one, from: name(p.maker), chips: [...FIXING_CHIPS], ...(both && { note: SAY.sampleNote }) };
    return { state: 'waiting', one: t.one, to, at: p.handed.at, maker: false, canAnswer: i.mayEdit };
  }

  if (p.maker !== i.me) return { state: 'someoneElses', one: t.one, maker: name(p.maker), canTakeOver: i.mayEdit };
  const way = t.ways[p.way];
  const clock = clockMinutes(p.drawnAt, i.now, i.timeZone);
  return {
    state: 'yours', one: t.one, name: way.name, how: way.how, drawnAt: p.drawnAt, expected: p.expected,
    otherWay: p.otherWay ?? null, chips: [...MAKING_CHIPS],
    suggest: clock === null ? null : { clock, chip: nearestChip(clock, MAKING_CHIPS) },
  };
}

function chosen(t: Test): { name: string; how: string } | null {
  const c = t.decision?.choice;
  return c === 'A' || c === 'B' ? { name: t.ways[c].name, how: t.ways[c].how } : null;
}

/** The lozenge on the closed panel: Draw, Yours, Waiting, Your answer, Done. None when there is nothing to do. */
export function label(v: PanelView): { text: string; type: LozengeType } | null {
  switch (v.state) {
    case 'guess': return { text: 'Draw', type: 'new' };
    case 'start': return v.canDraw ? { text: 'Draw', type: 'new' } : null;
    case 'yours': return { text: 'Yours', type: 'inprogress' };
    case 'waiting': return v.maker ? { text: 'Waiting', type: 'default' } : null;
    case 'answer': return { text: 'Your answer', type: 'moved' };
    case 'done': return { text: 'Done', type: 'success' };
    default: return null;
  }
}

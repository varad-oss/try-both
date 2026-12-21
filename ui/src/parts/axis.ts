import type { Stick } from '../../../src/core/page';
import { minutes } from '../../../src/engine/index';

const STEPS = [15, 30, 60, 120, 240, 480, 960, 1920];
const MOST_STEPS = 6;
/** With this many sticks or more, one far longer than the rest may run off the edge. */
const CUT_FROM = 10;
const CUT_RATIO = 3;
/** With no sticks yet, the axis shows an hour. */
const EMPTY = 60;

const total = (s: Stick) => s.making + s.fixing;

/**
 * The shared time axis: it ends just after the longest stick (16/15 of it), with ticks on the smallest
 * step that gives at most six steps. When one of ten or more sticks is over three times the next, it
 * runs off the edge and the next one sets the end.
 */
export function axis(sticks: readonly Stick[]): { end: number; ticks: number[]; cut: boolean } {
  const lengths = sticks.map(total).sort((a, b) => b - a);
  const longest = lengths[0] ?? EMPTY;
  const next = lengths[1] ?? 0;
  const cut = lengths.length >= CUT_FROM && longest > CUT_RATIO * next;
  const end = ((cut ? next : longest) * 16) / 15;
  const step = STEPS.find((s) => end / s <= MOST_STEPS) ?? STEPS.at(-1)!;
  const ticks: number[] = [];
  for (let t = 0; t <= end; t += step) ticks.push(t);
  return { end, ticks, cut };
}

/** A stick's parts as percentages of the axis. `over` when it runs past the end. */
export function place(s: Stick, end: number): { making: number; fixing: number; over: boolean } {
  const pct = (m: number) => Math.round((m / end) * 10000) / 100;
  const making = Math.min(100, pct(s.making));
  const fixing = Math.max(0, Math.min(100 - making, pct(s.fixing)));
  return { making, fixing, over: total(s) > end };
}

const USE = { asis: 'Used as it was', fixed: 'Small fixes', redone: 'Redone' } as const;

/** What hovering over or focusing on a stick says. */
export function stickFacts(s: Stick): string {
  const made = `${minutes(s.making)} making`;
  const fixed = s.fixing > 0 ? `, ${minutes(s.fixing)} fixing` : '';
  return `${made}${fixed}. ${USE[s.use]}. Expected ${minutes(s.expected)}.`;
}

/** "0", "15 min", "1 h", "1 h 30". */
export function tickLabel(m: number): string {
  return m === 0 ? '0' : minutes(m, m >= 60);
}


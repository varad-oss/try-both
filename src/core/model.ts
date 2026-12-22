import { SIZES } from '../engine/plan';
import type { Way } from '../engine/types';

export type { Way };
export type TestStatus = 'draft' | 'running' | 'ended';
export type Use = 'asis' | 'fixed' | 'redone';

export interface WayText { name: string; how: string }

/** What the person planning a test fills in. Everything else about a test is set by the app. */
export interface Draft {
  question: string;
  workType: { id: string; name: string };
  /** '' means every item of the work type. */
  label: string;
  one: string;
  many: string;
  planned: number;
  ways: Record<Way, WayText>;
}

export interface Test extends Draft {
  /** 't' and 12 letters and digits. */
  id: string;
  projectId: string;
  status: TestStatus;
  /** 32 letters and digits. Never leaves the server. */
  seed: string;
  createdBy: string;
  createdAt: number;
  startedAt?: number;
  /** Set by "draw more": only items created after it may enter. */
  resumedAt?: number;
  ended?: { at: number; how: 'complete' | 'stopped' | 'sure'; finished: number };
  decision?: { choice: Way | 'free'; by: string; at: number; showOnNew: boolean };
  sample?: true;
}

/** Written by the maker. */
export interface Piece {
  /** 0-based place in the lots. */
  n: number;
  issueId: string;
  issueKey: string;
  way: Way;
  maker: string;
  /** Minutes, given before the draw. */
  expected: number;
  drawnAt: number;
  /** Why the maker worked the other way. */
  otherWay?: string;
  cancelled?: number;
  handed?: { at: number; minutes: number; clock: number | null; to: string };
}

/** Written by the next person. */
export interface Answer {
  by: string;
  at: number;
  use: Use;
  /** 0 when used as it was. */
  minutes: number;
}

export type Checked<T> = { ok: true; value: T } | { ok: false; errors: Record<string, string> };

const LIMITS = { question: [5, 160], name: 40, how: 200, word: 30, minutes: 6000 } as const;

export function checkMinutes(input: unknown): Checked<number> {
  if (typeof input === 'number' && Number.isInteger(input) && input >= 1 && input <= LIMITS.minutes) {
    return { ok: true, value: input };
  }
  return { ok: false, errors: { minutes: 'Use whole minutes, from 1 to 6000.' } };
}

export function checkDraft(input: unknown): Checked<Draft> {
  const raw = record(input);
  const errors: Record<string, string> = {};
  const text = (field: string, value: unknown, empty: string, max: number, min = 1): string => {
    const t = typeof value === 'string' ? value.trim() : '';
    if (t.length === 0) errors[field] = empty;
    else if (t.length < min) errors[field] = `Use at least ${min} characters.`;
    else if (t.length > max) errors[field] = `Use at most ${max} characters.`;
    return t;
  };

  const question = text('question', raw.question, 'Write the question the test answers.', LIMITS.question[1], LIMITS.question[0]);

  const type = record(raw.workType);
  const workType = { id: typeof type.id === 'string' ? type.id.trim() : '', name: typeof type.name === 'string' ? type.name.trim() : '' };
  if (!/^\d+$/.test(workType.id) || workType.name === '') errors.workType = 'Choose a work type.';

  const label = typeof raw.label === 'string' ? raw.label.trim() : '';
  if (raw.label !== undefined && typeof raw.label !== 'string') errors.label = 'A label has no spaces or quotes.';
  else if (/[\s"'`]/.test(label)) errors.label = 'A label has no spaces or quotes.';
  else if (label.length > 255) errors.label = 'Use at most 255 characters.';

  const one = text('one', raw.one, 'Say what one piece is called.', LIMITS.word);
  const many = text('many', raw.many, 'Say what several pieces are called.', LIMITS.word);

  const planned = raw.planned;
  if (!SIZES.some((s) => s === planned)) errors.planned = 'Choose 24, 40 or 80.';

  const rawWays = record(raw.ways);
  const way = (w: Way): WayText => {
    const r = record(rawWays[w]);
    return {
      name: text(`ways.${w}.name`, r.name, 'Give this way a short name.', LIMITS.name),
      how: text(`ways.${w}.how`, r.how, 'Say in a sentence how to work this way.', LIMITS.how),
    };
  };
  const ways = { A: way('A'), B: way('B') };
  if (ways.A.name !== '' && ways.A.name.toLowerCase() === ways.B.name.toLowerCase() && !errors['ways.B.name']) {
    errors['ways.B.name'] = 'Give the two ways different names.';
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { question, workType, label, one, many, planned: planned as number, ways } };
}

const LETTERS = '0123456789abcdefghijklmnopqrstuvwxyz';

/** A prefix and `length` letters and digits, from the given source of chance. */
export function newId(prefix: string, length: number, random: () => number): string {
  let id = prefix;
  for (let i = 0; i < length; i++) id += LETTERS[Math.floor(random() * LETTERS.length) % LETTERS.length];
  return id;
}

function record(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

/** Sample items carry this label, which keeps them out of real tests and counts. */
export const SAMPLE_LABEL = 'try-both-sample';

/** What one piece and several are called, from the name of the work type. The form and the plan tool both use it. */
export function wordsFor(typeName: string): { one: string; many: string } {
  const one = typeName.trim().toLowerCase();
  if (/[^aeiou]y$/.test(one)) return { one, many: `${one.slice(0, -1)}ies` };
  if (/(s|x|z|ch|sh)$/.test(one)) return { one, many: `${one}es` };
  return { one, many: `${one}s` };
}

import type { Way, WayText } from '../../../src/core/model';
import { AHEAD, weeksFor, type Size } from '../../../src/engine/index';

export interface Words { one: string; many: string }

/** What to call one piece and several, from the work type's name. The form lets people change it. */
export function wordsFor(typeName: string): Words {
  const one = typeName.trim().toLowerCase();
  if (/[^aeiou]y$/.test(one)) return { one, many: `${one.slice(0, -1)}ies` };
  if (/(s|x|z|ch|sh)$/.test(one)) return { one, many: `${one}es` };
  return { one, many: `${one}s` };
}

/** Fewer than this many in four weeks is too few for a test (R2). */
const TOO_FEW = 4;
const WEEKS = 4;

/** The team's own pace for this work, from the count of the last 28 days. */
export function paceLine(count: number, w: Words): { good: boolean; text: string } {
  const started = `This project started ${count} ${count === 1 ? w.one : w.many} in the last 4 weeks.`;
  if (count < TOO_FEW) return { good: false, text: `${started} That is too few for a test. Pick work you do more often.` };
  return { good: true, text: `${started} That is about ${Math.round(count / WEEKS)} a week.` };
}

/** One size to choose: its weeks at the team's pace, and how often the better way ends ahead (the engine's table). */
export function sizeLine(size: Size, count: number, many: string): { title: string; text: string } {
  const weeks = weeksFor(size, count / WEEKS);
  const title = weeks === null ? `${size} ${many}` : `${size} ${many}, about ${weeks} ${weeks === 1 ? 'week' : 'weeks'}`;
  return { title, text: `If one way really saves 30%, it is ahead at the end ${AHEAD[size].saves30} times in 100.` };
}

/** True when a way leaves AI out, which spoils a test more often than it helps (doc 02). */
export function aiHint(ways: Record<Way, WayText>): boolean {
  return Object.values(ways).some((w) => /\b(without ai|no ai|by hand)\b/i.test(`${w.name} ${w.how}`));
}

export const AI_HINT = 'Two ways of using AI work better than “with” against “without”. People avoid the half they dislike, and that spoils a test.';

/** The four starting points of doc 02. They fill in the two ways. */
export const PRESETS: { label: string; ways: Record<Way, WayText> }[] = [
  {
    label: 'Two ways of using Rovo',
    ways: {
      A: { name: 'Rovo drafts, we fix it', how: 'Ask Rovo for a full first draft. Then edit it until you would send it on.' },
      B: { name: 'We outline, Rovo fills it in', how: 'Write the outline yourself: goal, audience, message, deadline. Then ask Rovo to fill it in.' },
    },
  },
  {
    label: 'With and without a checklist',
    ways: {
      A: { name: 'With the checklist', how: "Go through the team's checklist before you hand it over." },
      B: { name: 'From memory', how: 'Work as you usually do, without the checklist.' },
    },
  },
  {
    label: 'One reviewer or two',
    ways: {
      A: { name: 'One reviewer', how: 'Ask one person to look it over before it goes out.' },
      B: { name: 'Two reviewers', how: 'Ask two people to look it over before it goes out.' },
    },
  },
  { label: 'Start from nothing', ways: { A: { name: '', how: '' }, B: { name: '', how: '' } } },
];

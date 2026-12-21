import type { TestView } from '../../src/core/page';

/** Every sentence of the page that is not about a result. Results come from judge() alone. */
export const SAY = {
  tests: 'Tests',
  works: 'What works here',
  startingUp: 'Starting up. The first time on a new site can take up to a minute.',
  cantLoad: "Couldn't load your tests. Nothing is lost.",
  cantLoadTest: "Couldn't load this test. Nothing is lost.",
  tryAgain: 'Try again',
  firstTitle: 'Stop guessing which way works better',
  firstText: 'Pick one kind of work and two ways to do it. Each new piece draws its way by lot. You count all the time it takes, including the fixing.',
  plan: 'Plan a test',
  seeSample: 'See it with a sample team',
  mayNotPlan: 'Only people who can create items here can plan a test.',
  onlyAdmins: 'Only project admins can stop or decide a test.',
  copy: 'Copy result',
  copied: 'Copied.',
  stop: 'Stop the test',
  back: 'All tests',
  nothingDecided: 'Nothing decided yet. When a test ends, its answer lands here.',
  newTest: 'New test',
  failedSave: "Couldn't save that. Everything you typed is still here.",
  onlyAdminsStart: 'Only project admins can start a test. Save it as a draft and ask one of them.',
} as const;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** "2 November", in the viewer's time zone. */
export function dayMonth(ms: number, timeZone?: string): string {
  const parts = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'numeric', ...(timeZone && { timeZone }) }).formatToParts(new Date(ms));
  const day = parts.find((p) => p.type === 'day')?.value ?? '';
  const month = Number(parts.find((p) => p.type === 'month')?.value ?? '1');
  return `${Number(day)} ${MONTHS[month - 1]}`;
}

type Head = Pick<TestView['test'], 'one' | 'many' | 'planned' | 'status' | 'startedAt'> & { ended?: { at: number } };

/** The quiet line under a test's question: where it stands, in counts the summary gave. */
export function statusLine(t: Head, p: TestView['progress'], timeZone?: string): string {
  const of = (n: number) => (n === 1 ? t.one : t.many);
  if (t.status === 'draft' || t.startedAt === undefined) return 'Draft. Not started yet.';
  if (t.status === 'ended' && t.ended) {
    const drawn = p.finished + p.open + p.missing;
    return `Finished on ${dayMonth(t.ended.at, timeZone)}. ${p.finished} of ${drawn} ${of(drawn)} got an answer.`;
  }
  const working = p.open > 0 ? `, ${p.open} being worked on` : '';
  return `Running since ${dayMonth(t.startedAt, timeZone)}. ${p.finished} of ${t.planned} ${of(t.planned)} finished${working}.`;
}

/** The short line beside a test in the list. */
export function rowLine(t: { status: TestView['test']['status']; startedAt?: number; ended?: { at: number } }, timeZone?: string): string {
  if (t.status === 'ended' && t.ended) return `Finished on ${dayMonth(t.ended.at, timeZone)}`;
  if (t.status === 'running' && t.startedAt !== undefined) return `Running since ${dayMonth(t.startedAt, timeZone)}`;
  return 'Draft';
}

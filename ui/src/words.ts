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
  sampleIs: 'This is a sample team.',
  sampleMadeUp: 'The numbers are made up. The answer is worked out from them in the same way as for your own work.',
  play: 'Play the next two weeks',
  playAgain: 'Play again',
  playing: 'Playing the next two weeks.',
  pause: 'Pause',
  goOn: 'Go on',
  skipToEnd: 'Skip to the end',
  tryItem: 'Try it on a work item',
  removeSample: 'Remove the sample',
  cantLoadSample: "Couldn't load the sample. Nothing is lost.",
  dayLine: (day: number, finished: number, planned: number, many: string) => `Day ${day}. ${finished} of ${planned} ${many} finished.`,
  made: (key: string) => `Made ${key}. Open it and play both roles: draw, hand it to yourself, and answer.`,
  openKey: (key: string) => `Open ${key}`,
  mayNotPlan: 'Only people who can create items here can plan a test.',
  copy: 'Copy result',
  copied: 'Copied.',
  stop: 'Stop the test',
  back: 'All tests',
  nothingDecided: 'Nothing decided yet. When a test ends, its answer lands here.',
  newTest: 'New test',
  failedSave: "Couldn't save that. Everything you typed is still here.",
  savedNotStarted: "Saved as a draft, but couldn't start it. Try again.",
  onlyAdminsStart: 'Only project admins can start a test. Save it as a draft and ask one of them.',
  noNews: (time: string) => `Couldn't check for news. Showing ${time}.`,
  nothingYet: (one: string, many: string) => `No ${one} has drawn its way yet. New ${many} will show the panel as soon as someone creates them.`,
  sure: 'How sure is this?',
  expect: 'What did everyone expect?',
  expected: 'What everyone expected',
  guessAsk: 'Which way will be quicker for the whole team, fixing included?',
  skip: 'Skip',
  timeWent: 'Where the time went',
  stopAsk: 'Stop the test now?',
  stopWarn: 'Stopping early makes an answer look surer than it is.',
  keepRunning: 'Keep it running',
  letChoose: 'Let people choose',
  change: 'Change',
  cancel: 'Cancel',
  notDecided: 'Nothing decided yet. A project admin chooses what happens next.',
  copyFailed: "Couldn't copy. Select the sentence and copy it yourself.",
  testAgain: 'Test again',
  oldNote: 'Tested six months ago. Ways of working and AI tools change, so a short retest is worth it.',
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

/** "14:12", in the viewer's time zone. */
export function clock(ms: number, timeZone?: string): string {
  return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, ...(timeZone && { timeZone }) }).format(new Date(ms));
}

/** How many have guessed, while the test runs. Counts only; whose guess is never said. */
export function guessedLine(count: number): string {
  if (count === 0) return 'Nobody has guessed yet. You will all see the guesses when the test ends.';
  return `${count === 1 ? '1 person' : `${count} of you`} guessed which way would win. You will all see the guesses when the test ends.`;
}

/** One line of what everyone expected, after the end. */
export function expectedLine(n: number, total: number, name: string): string {
  return `${n} of ${total} expected “${name}” to win`;
}

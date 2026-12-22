import type { PanelView } from './panel';

/** What the assistants are told about one work item. Built from the panel's view, so it hides what the panel hides. */
export type WayAnswer =
  | { state: 'not-in-test'; say: string; do: string }
  | { state: 'not-started'; say: string; do: string; test: string; one: string }
  | { state: 'yours'; say: string; do: string; way: { name: string; how: string }; since: string }
  | { state: 'hidden'; say: string; do: string }
  | { state: 'your-answer'; say: string; do: string; link: string }
  | { state: 'done'; say: string; do: string }
  | { state: 'settled'; say: string; do: string; way: { name: string; how: string } };

/** A tool that could not help. `choose` lists the questions of the tests that matched. */
export interface AssistError { error: true; say: string; do: string; choose?: string[] }

/** Every sentence the assistants get. Plain words, sentence case, no em dashes. */
export const ASK = {
  help: 'Help in any way you like.',
  nothing: 'Nothing.',
  noHint: 'Do not guess or hint which way it was.',
  checkKey: 'Ask them to check the key.',
  hidden: (key: string, who: string) => `${who} is working on ${key}. Which way it drew stays hidden until the test ends.`,
  handedHidden: (key: string) => `${key} has been handed over. Which way it drew stays hidden until the test ends.`,
  notInTest: (key: string) => `${key} is not part of a test.`,
  leftOut: (key: string) => `${key} was left out of the test.`,
  notStarted: (key: string, question: string) => `${key} is part of a test: ${question} It has not drawn its way yet.`,
  askMinutes: 'Ask: "How long should this one take, until it is ready to use?" Then call start-item with the minutes. Draft nothing before that.',
  mayNotDraw: (key: string) => `${key} is part of a test, and only people who can edit it can draw its way.`,
  draftNothing: 'Draft nothing that picks a way. Someone who can edit it has to draw first.',
  yours: (key: string, name: string) => `${key} drew: ${name}.`,
  follow: (how: string) => `Follow this way exactly: ${how} If it says the person does a step, ask them for it.`,
  youHanded: (key: string, to: string) => `You handed ${key} to ${to}. Their answer is still to come.`,
  keepHidden: 'Nothing. Do not tell anyone which way it drew.',
  yourAnswer: (key: string, from: string) => `${from} handed you ${key}. One question is waiting: could you use it as it was?`,
  toPanel: (key: string) => `Send them to the Try Both panel on ${key}. Do not guess which way it was.`,
  finished: (key: string) => `${key} is finished. Thank you.`,
  cancelled: (key: string) => `${key} was cancelled.`,
  testEnded: (key: string) => `The test ${key} was part of has ended.`,
  settled: (many: string, name: string) => `Your team tested this. For ${many} it uses: ${name}.`,
  followSettled: 'Follow this way unless the person wants something else.',
  cantFind: (key: string) => `I can't find ${key}, or you can't open it.`,
  minutes: 'Minutes must be between 1 and 6,000.',
  askMinutesAgain: 'Ask how long it should take, in minutes.',
  whichProject: 'Which project? Give its key, such as MKT.',
  askProject: 'Ask for the project key.',
  cantFindProject: (key: string) => `I can't find the project ${key}, or you can't open it.`,
  noRunning: 'That project has no running test.',
  offerPlan: 'Offer to plan one.',
  noMatch: (words: string) => `No test in that project matches “${words}”.`,
  askWhich: 'Ask which test they mean.',
  whichTest: 'Which test do you mean?',
  askWhichWords: 'Ask which one, then call get-result with words from its question.',
  repeat: 'Repeat the sentence and the detail word for word. Do not reword, shorten or join them. Calculate nothing.',
  sampleNote: 'This is a sample team. The numbers are made up. The answer is worked out from them in the same way as for your own work.',
  repeatSample: 'Say first that this is the sample team and its numbers are made up. Then repeat the sentence and the detail word for word. Do not reword, shorten or join them. Calculate nothing.',
  noneFinished: 'No test has finished in that project yet.',
  listed: 'Repeat each sentence word for word. Say what the team decided where it did. To test one again, use its question, work type and ways in plan-test.',
  noType: (project: string, asked: string, names: string[]) => `${project} has no work type called ${asked}. It has: ${names.join(', ')}.`,
  askType: 'Ask which one they mean.',
  drafted: 'Saved as a draft. Nothing changes for the team until a project admin starts it.',
  giveLink: 'Give the link, and say that a project admin has to start it.',
  fixFields: 'Ask for what is missing or too long, then try again.',
  failed: 'Try Both could not do that just now. Nothing was changed.',
  tryLater: 'Say so in one sentence, and do not fill the gap with a guess.',
} as const;

export const oops = (say: string, d: string): AssistError => ({ error: true, say, do: d });

/**
 * Turns the panel's view of an item into the assistants' answer. The way's name appears only where
 * the panel shows it: to the maker, or as the way the team chose after the test.
 */
export function wayAnswer(key: string, v: PanelView, itemLink: string): WayAnswer {
  switch (v.state) {
    case 'none':
      return { state: 'not-in-test', say: ASK.notInTest(key), do: ASK.help };
    case 'leftOut':
      return { state: 'not-in-test', say: ASK.leftOut(key), do: ASK.help };
    case 'guess':
      return { state: 'not-started', say: ASK.notStarted(key, v.question), do: ASK.askMinutes, test: v.question, one: v.one };
    case 'start':
      return v.canDraw
        ? { state: 'not-started', say: ASK.notStarted(key, v.question), do: ASK.askMinutes, test: v.question, one: v.one }
        : { state: 'hidden', say: ASK.mayNotDraw(key), do: ASK.draftNothing };
    case 'yours':
      return { state: 'yours', say: ASK.yours(key, v.name), do: ASK.follow(v.how), way: { name: v.name, how: v.how }, since: new Date(v.drawnAt).toISOString() };
    case 'waiting':
      return v.maker ? { state: 'done', say: ASK.youHanded(key, v.to), do: ASK.keepHidden } : { state: 'hidden', say: ASK.handedHidden(key), do: ASK.noHint };
    case 'answer':
      return { state: 'your-answer', say: ASK.yourAnswer(key, v.from), do: ASK.toPanel(key), link: itemLink };
    case 'done':
      return { state: 'done', say: v.cancelled ? ASK.cancelled(key) : ASK.finished(key), do: ASK.nothing };
    case 'someoneElses':
      return { state: 'hidden', say: ASK.hidden(key, v.maker), do: ASK.noHint };
    case 'over':
      return v.chosen
        ? { state: 'settled', say: ASK.settled(v.many, v.chosen.name), do: ASK.followSettled, way: { ...v.chosen } }
        : { state: 'done', say: ASK.testEnded(key), do: ASK.help };
    case 'tip':
      return { state: 'settled', say: ASK.settled(v.many, v.name), do: ASK.followSettled, way: { name: v.name, how: v.how } };
  }
}

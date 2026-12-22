/**
 * Every sentence the server says, in one place. Plain words, sentence case, no em dashes.
 * Sentences about a result are not here: they come from judge() alone.
 */
export const SAY = {
  checkFields: 'Some fields need a look.',
  mayNotPlan: 'Only people who can create items here can plan a test.',
  onlyAdmins: 'Only project admins can start a test. Save it as a draft and ask one of them.',
  onlyAdminsChange: 'Only project admins can do that.',
  noTest: 'This test no longer exists.',
  started: 'This test has started. Its plan can no longer change.',
  notRunning: 'This test is not running.',
  inTheWay: (workType: string, question: string) =>
    `“${workType}” is already being tested: ${question} One test at a time for each kind of work.`,
  cantOpen: "You can't open this item.",
  mayNotDraw: 'Only people who can edit this item can draw its way.',
  notInTest: 'This item is not part of a running test.',
  allDrawn: (planned: number, many: string) => `All ${planned} ${many} have been drawn. This one is not part of the test.`,
  leftOut: (one: string, reason: string) => `This ${one} was left out of the test: ${sentence(reason)}`,
  stays: (one: string) => `This ${one} has drawn its way. It stays in the test.`,
  notLeftOut: (one: string) => `This ${one} is not left out.`,
  sayWhy: 'Say in a few words why.',
  ended: 'The test has ended. You can stop counting.',
  endedAnswer: 'The test has ended, so this answer no longer counts. Thank you all the same.',
  onlyMaker: 'Only the person who drew this can do that.',
  notMine: 'Pick someone else. The next person has to judge this for you.',
  cantSee: (name: string) => `${name} can't open this item. Pick someone who can.`,
  handedAlready: (one: string) => `This ${one} has been handed over already.`,
  notHanded: (one: string) => `This ${one} has not been handed over yet.`,
  cancelled: (one: string) => `This ${one} was cancelled.`,
  notDrawn: (one: string) => `This ${one} has not drawn its way yet.`,
  someoneElse: 'Someone else has to answer this.',
  answeredAlready: 'Someone else has answered this already.',
  chooseUse: 'Choose how you could use it.',
  notEnded: 'Decide when the test has ended.',
  stillRunning: 'This test is still running.',
  chooseSize: 'Choose 24, 40 or 80.',
  chooseWay: 'Choose one of the two ways, or let people choose.',
  yoursAlready: 'This is yours already.',
  failed: "Couldn't save that. Your tap is still here.",
  notLoaded: "Couldn't load this. Nothing is lost.",
  commentFailed: (name: string) => `Handed over. The comment could not be added, so tell ${name} yourself.`,
  unknown: 'Try Both cannot do that.',
  noProject: 'Try Both cannot open this project.',
  maySample: 'Only people who can create items here can try the sample on one.',
  sampleNote: 'In real use someone else answers.',
  deleteYourself: (keys: readonly string[]) => `Delete ${keys.join(', ')} yourself, or ask someone who may delete work items.`,
  signIn: 'Sign in to Jira to use Try Both.',
  /** Follows a mention of the next person: "@Asha, this brief is ready for you. …" */
  handOverNote: (one: string) =>
    `this ${one} is ready for you. When you have used it, open Try Both on this item and say whether you could use it as it was. Which way it was made stays hidden until the test ends, so your answer stays fair.`,
} as const;

/** Ends a phrase someone typed with a full stop, unless it already ends a sentence. */
export function sentence(text: string): string {
  return /[.!?…]$/.test(text) ? text : `${text}.`;
}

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
} as const;

/** Ends a phrase someone typed with a full stop, unless it already ends a sentence. */
export function sentence(text: string): string {
  return /[.!?…]$/.test(text) ? text : `${text}.`;
}

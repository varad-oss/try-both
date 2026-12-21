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
} as const;

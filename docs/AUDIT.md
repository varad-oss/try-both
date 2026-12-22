# Rights audit (task 21)

Every function of the page and the panel, called straight at the resolver by people who should get nothing from it, made by `test/entry/audit.test.ts` (the table below is what it writes to `AUDIT_OUT`). For each call the test checks three things: the answer is a refusal (or, for a read in someone's own other project, harmless), nothing in the store changed apart from the rebuilt summary, and the answer holds no seed, no way's instruction and no account ID. In every call the payload also carried `accountId: "owner"`; it was ignored, because who asks comes from Forge's context.

People: `stranger` has no rights in the project; `guest` can see but not create; `mina` and `asha` are teammates; `ravi` drew item 20001 and also works in project 10002, which has no tests; `owner` is an admin.

The five assistant tools were called by `stranger` with real keys, a real test ID and `accountId: "ravi"` in the input: all eight answers are errors, the store did not change, and none holds a way's name or instruction, the seed or a person.

Logs (`forge logs -e development`, 19 to 22 December): only "Try Both: tool <name>" and "<function> failed <error type> <message>". No names, questions, ways or minutes. One old line from the throwaway phase 0 check printed an account ID; that code is not in the app.

| Who | Function | Context | Seen | |
|---|---|---|---|---|
| stranger | listTests | 10001 item 20001 | refused: "You can't open this item." | pass |
| stranger | getTest | 10001 item 20001 | refused: "This test no longer exists." | pass |
| stranger | getDraft | 10001 item 20001 | refused: "Only people who can create items here can plan a test." | pass |
| stranger | getRev | 10001 item 20001 | refused: "This test no longer exists." | pass |
| stranger | workTypes | 10001 item 20001 | refused: "You can't open this item." | pass |
| stranger | countRecent | 10001 item 20001 | refused: "You can't open this item." | pass |
| stranger | saveDraft | 10001 item 20001 | refused: "Only people who can create items here can plan a test." | pass |
| stranger | startTest | 10001 item 20001 | refused: "Only project admins can start a test. Save it as a draft and ask one of them." | pass |
| stranger | stopTest | 10001 item 20001 | refused: "Only project admins can do that." | pass |
| stranger | decide | 10001 item 20001 | refused: "Only project admins can do that." | pass |
| stranger | drawMore | 10001 item 20001 | refused: "Only project admins can do that." | pass |
| stranger | testAgain | 10001 item 20001 | refused: "Only people who can create items here can plan a test." | pass |
| stranger | deleteTest | 10001 item 20001 | refused: "Only project admins can do that." | pass |
| stranger | guess | 10001 item 20001 | refused: "You can't open this item." | pass |
| stranger | openSample | 10001 item 20001 | refused: "Try Both cannot open this project." | pass |
| stranger | playSample | 10001 item 20001 | refused: "Try Both cannot open this project." | pass |
| stranger | trySampleItem | 10001 item 20001 | refused: "Only people who can create items here can try the sample on one." | pass |
| stranger | removeSample | 10001 item 20001 | refused: "Only people who can create items here can try the sample on one." | pass |
| ravi | getTest | 10002 | refused: "This test no longer exists." | pass |
| ravi | getDraft | 10002 | refused: "This test no longer exists." | pass |
| ravi | getRev | 10002 | refused: "This test no longer exists." | pass |
| ravi | saveDraft | 10002 | refused: "This test no longer exists." | pass |
| ravi | startTest | 10002 | refused: "This test no longer exists." | pass |
| ravi | stopTest | 10002 | refused: "This test no longer exists." | pass |
| ravi | decide | 10002 | refused: "This test no longer exists." | pass |
| ravi | drawMore | 10002 | refused: "This test no longer exists." | pass |
| ravi | testAgain | 10002 | refused: "This test no longer exists." | pass |
| ravi | deleteTest | 10002 | refused: "This test no longer exists." | pass |
| ravi | guess | 10002 | refused: "This test no longer exists." | pass |
| mina | anotherWay | 10001 item 20001 | refused: "Only the person who drew this can do that." | pass |
| mina | handOver | 10001 item 20001 | refused: "Only the person who drew this can do that." | pass |
| mina | changeTime | 10001 item 20001 | refused: "Only the person who drew this can do that." | pass |
| mina | cancel | 10001 item 20001 | refused: "Only the person who drew this can do that." | pass |
| mina | answer | 10001 item 20001 | refused: "This brief has not been handed over yet." | pass |
| mina | leaveOut | 10001 item 20001 | refused: "This brief has drawn its way. It stays in the test." | pass |
| mina | putBack | 10001 item 20001 | refused: "This brief has drawn its way. It stays in the test." | pass |
| mina | draw | 10001 item 20001 | ok | pass |
| guest | startTest | 10001 | refused: "Only project admins can start a test. Save it as a draft and ask one of them." | pass |
| guest | stopTest | 10001 | refused: "Only project admins can do that." | pass |
| guest | decide | 10001 | refused: "Only project admins can do that." | pass |
| guest | drawMore | 10001 | refused: "Only project admins can do that." | pass |
| guest | deleteTest | 10001 | refused: "Only project admins can do that." | pass |
| guest | saveDraft | 10001 | refused: "Only people who can create items here can plan a test." | pass |
| guest | trySampleItem | 10001 | refused: "Only people who can create items here can try the sample on one." | pass |
| ravi | draw | 10001 item 20003 | refused: "Use whole minutes, from 1 to 6000." | pass |
| ravi | draw | 10001 item 20003 | refused: "Use whole minutes, from 1 to 6000." | pass |
| ravi | draw | 10001 item 20003 | refused: "Use whole minutes, from 1 to 6000." | pass |
| ravi | draw | 10001 item 20003 | refused: "Use whole minutes, from 1 to 6000." | pass |
| ravi | draw | 10001 item 20003 | refused: "Use whole minutes, from 1 to 6000." | pass |
| ravi | draw | 10001 item 20003 | refused: "Use whole minutes, from 1 to 6000." | pass |
| ravi | handOver | 10001 item 20001 | refused: "Use whole minutes, from 1 to 6000." | pass |
| ravi | handOver | 10001 item 20001 | refused: "Use whole minutes, from 1 to 6000." | pass |
| ravi | handOver | 10001 item 20001 | refused: "Use whole minutes, from 1 to 6000." | pass |
| ravi | handOver | 10001 item 20001 | refused: "Pick someone else. The next person has to judge this for you." | pass |
| ravi | handOver | 10001 item 20001 | refused: "Sam Stranger can't open this item. Pick someone who can." | pass |
| owner | drawMore | 10001 | refused: "Choose 24, 40 or 80." | pass |
| owner | drawMore | 10001 | refused: "Choose 24, 40 or 80." | pass |
| owner | drawMore | 10001 | refused: "Choose 24, 40 or 80." | pass |
| owner | drawMore | 10001 | refused: "Choose 24, 40 or 80." | pass |
| owner | decide | 10001 | refused: "Decide when the test has ended." | pass |
| asha | answer | 10001 item 20002 | refused: "Choose how you could use it." | pass |
| asha | answer | 10001 item 20002 | refused: "Use whole minutes, from 1 to 6000." | pass |
| ravi | guess | 10001 | refused: "Choose one of the two ways, or let people choose." | pass |
| ravi | getTest | 10001 | refused: "This test no longer exists." | pass |
| ravi | nosuch | 10001 | refused: "Try Both cannot do that." | pass |stdout | test/entry/audit.test.ts > the five assistant tools give someone without rights nothing, and change nothing

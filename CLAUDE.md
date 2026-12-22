# Try Both: project rules

A Jira app on Atlassian Forge. A team compares two ways of doing the same kind of work, by lot, counting the maker's time and the next person's fixing time, and gets one honest sentence.

**Where things are:** in `docs/design/`: 01 product, 02 design, 03 architecture, 04 engine, 05 agent and MCP, 06 platform notes, 07 build plan, 08 tests and impact, 09 video and entry, 10 risks and decisions. `reference/` holds the tested engine, its tests, the simulations, the sample team, the screens, the module plan and the agent's texts. `docs/progress.md` says where we are. `docs/checks/verified.md` says what we have seen work on a real site.

**At the start of every session:** read `docs/progress.md`, run `git status` and the tests, say in two sentences where we are, then go on with the next open step of `docs/design/07-build-plan.md`.

## Never

- Change `src/engine` (except import paths), or put a number, percentage or chance about a result anywhere else.
- Send the seed, coming lots, other people's guesses, or the way of a piece to anyone but its maker, until the test is over. Build what leaves the server field by field; never send a stored record.
- Show a person's name next to a time, or an item's name next to its stick while the test runs.
- Let a drawn piece leave the test or change its way.
- Catch `NEEDS_AUTHENTICATION_ERR`. It must reach Forge.
- Trust an account ID from the input. Who is asking comes from the context.
- Add a permission, an outside address or a package without asking the owner.
- Put a secret into code, logs, commits or chat.
- Use `kvs.query()` to decide anything. Read known keys.
- Count places to find the next free one. Start at the first empty place you saw.

## Always

- Test first. Small commits with a message that says what changed for the user.
- Types strict, no `any`, no unused code. Files under 300 lines. `core` and `engine` import nothing from Forge; `entry` holds no rules.
- Check rights on the server for every function, as the person who asks.
- Look at your own picture of a screen before you call it done. Light, dark, keyboard.
- Plain words on screen: test, way, piece, draw, hand over, leave out, missing. Not: experiment, variant, winner, significant, proven, compliance. Sentence case. No em dashes.
- Update `docs/progress.md` before each commit.

## Commands

| | |
|---|---|
| Tests | `npx vitest run` |
| One file | `npx vitest run test/service/draw.test.ts` |
| Types | `npx tsc --noEmit` |
| The page, without Jira | `npm run ui` then open `/?show=running` |
| Build the page | `npm run build:ui` |
| Check the manifest | `forge lint` |
| Development site | `npm run build:ui`, then `forge deploy`; the first time also `forge install` |
| Live changes | `forge tunnel` |
| Live version | `forge deploy -e production`, **only when the owner says so** |

## When stuck

Reproduce it in a test. Read the current documentation, then document 06. Change one thing at a time. After three tries that failed, stop and tell the owner what you know, what you tried and what you would try next.

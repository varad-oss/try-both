# Progress

## Now

Phase 0, task 2: first deploy and the ten checks.

Test site: https://one-atlas-j1w7o.atlassian.net (free demo site, made with `forge site provision` on 21 December 2026, active, expires 21 March 2027).
Code: https://github.com/varad-oss/try-both (private).

## Done

| Task | Proof |
|---|---|
| 1. Repository with a working engine | `npx vitest run`: 33 passed. `npx tsc --noEmit`: clean. `speakFrom: 4` made 5 tests fail; put back. `src/engine` equals `reference/engine` apart from import paths (checked with diff) |

## Open

- Task 2: manifest, deploy, install, the ten checks of document 06, `docs/VERIFIED.md`.
- Phase 1 (tasks 3 to 8) can go on while the site is not ready.
- The owner's week by hand with a coin (document 08). Reminded on 21 December.
- A second person on the test site (see below).

## Answers from the owner (21 December 2026)

- Atlassian account: yes. Test site: Claude makes a free one with `forge site provision`. Done: one-atlas-j1w7o.
- Second person: asked what it is for; explained. Not named yet.
- Codegeist 2026 deadline: **not aimed for.** Quality first, even past the deadline.
- Code: a private GitHub repository. Done: varad-oss/try-both.

## Proposals waiting for the owner

Raised in the first message, not answered yet. None is built. Ask again when its phase comes.

1. **Live page may give the way away (rule 3).** While a test runs, a watcher sees an item leave the open list and a stick appear in one lane within 10 seconds. Proposal: open item keys only to their maker; sticks sorted by length, not finishing order, while running; no single-stick animation while running. Due: phase 3, tasks 12 and 16.
2. **Leave-outs and predictable lots.** Blocks of 4 or 6 let a frequent maker sometimes guess the next lot and leave a piece out before the draw. Proposal: a careful line in "How sure is this?" when many are left out. Due: task 12. Needs a test first.

## Decisions taken

- The blueprint arrived as a zip; unpacked into `try-both/`, which is the repository.
- Machine: macOS 27.2.1 arm64, Node 26.15.1 (upgraded by the owner from 26.11.0, below the 26.12.1 floor), npm 11.21.3, Forge CLI 16.2.0, git 2.55.
- `package.json` uses `"type": "module"`. TypeScript options as in task 1, plus `noUnusedLocals` and `noUnusedParameters` (the rule "no unused code").

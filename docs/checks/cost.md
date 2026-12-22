# Cost review, 22 December 2026

Task 21, with the `forge-cost-optimizer` skill, against the costs planned in document 03. No usage numbers yet: the usage page is in the developer console, which only the app's owner account can open. Where it says "less", that is reasoning, not a measurement.

## Changed

| Where | Before | Now | Cost it cuts |
|---|---|---|---|
| `src/service/results.ts`, `rebuild` | Every rebuild wrote the whole summary (about 20 KB at 40 pieces) and moved the change number, even with nothing new. A summary over two minutes old is rebuilt whenever someone opens the page or a finished piece's panel, and every open page then reloaded the full view | A rebuild of a running test that finds the same content keeps the summary and the number, and writes only `checked:{testId}`, a time, so the next check waits two minutes again (the first version wrote nothing, which made every later read rebuild; found in the gate 6 review) | Storage writes, the dearest part, and one full-view call per open page each time. Test: `test/service/results.test.ts`, seen failing first |
| `ui/src/live.ts`, `follow` | Every 10 s while the page is visible, for as long as it stays open | The same for the first five quiet minutes, then every 30 s until the number moves; any change goes back to 10 s | About two thirds of the calls from a page left open. A change now shows within 30 s on a quiet page instead of 10 s. Test: `test/ui/live.test.ts`, seen failing first |

## Already in line with the guide

| Lever | What the app does |
|---|---|
| Calls per opening | One call when the page opens (`listTests`, 2.3 KB on the site), one more when a test opens (1.4 KB). The panel makes one call |
| Polling | Reads `rev`, a few bytes, and only while the tab is visible; the full view only when it moved |
| Triggers | None: no scheduled or product triggers, so nothing runs when nobody looks |
| Data volume | Answers are built field by field and carry only what the screen shows |
| Logs | One short line per agent tool (its name) and error types; no payloads |
| Storage reads | Known keys and `getMany`; listing only to fill the screen or clean up |
| Outside calls | None |

## Needs measurement

- **Memory.** Functions run with 512 MB. The work is small (at most 80 pieces in memory), so 256 MB would likely do and would halve the GB-seconds of each call, but it can also make calls slower. **Decided 22 December: keep 512 MB.** The usage page (below) shows the whole build month used about 0.12% of the free compute, so halving it saves nothing anyone pays for, while slower calls would make the page and panel, already above document 08's targets, slower still.
- **Forge Realtime** in place of polling would remove the polling calls entirely, but it needs a new package (`@forge/realtime`), which needs the owner's yes.
- **The usage page**, read on 22 December in the developer console (Usage and charges, 1 to 22 December, both environments, both sites; data may lag an hour). This month held all of the building: the forty questions twice, the twenty-draw check, both people's site checks, the timings and a clean install with a full sample.

| Usage type | Included free | Used | Charge |
|---|---|---|---|
| Functions, compute | 200,000 GB-seconds | 245.67 GB-seconds | $0 |
| Key-value store, reads | 0.1 GB | 0.0007 GB | $0 |
| Key-value store, writes | 0.1 GB | 0.0001 GB | $0 |
| Logs written | 1 GB | 0 GB (rounded) | $0 |
| SQL, object store, containers, LLM credits | | 0 | $0 |

  Reads of 0.7 MB for a month of heavy testing fit document 03's estimate. A real team still needs a real test before a per-team figure is claimed.

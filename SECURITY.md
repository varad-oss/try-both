# Security review, 22 December 2026

Task 21, with the `forge-security-review` skill, on branch `phase6-quality`. The rights audit of every function is in `docs/checks/audit.md`; this review adds the platform's own rules.

## Result

**No exploitable finding.** One hardening change: the manifest no longer allows inline styles (`permissions.content.styles: unsafe-inline`). The page draws the same without it (checked on the site: lanes, sticks, averages and the progress bar, with no policy errors in the console).

## What ran

| Tool | Status | Result |
|---|---|---|
| The skill's 46 Forge rules, run with Semgrep 1.179.0 (already installed; the rules are in OpenGrep's format, which Semgrep reads) | ran, 0 errors | 40 rules apply to TypeScript; 0 findings in 42 files of `src`, 69 with `ui/src` and the manifest |
| gitleaks 8.30.1, whole git history | ran | 56 commits, no secrets |
| FSRT (Atlassian's Forge scanner) v0.1.1, run 22 December 2026 at the owner's request | ran, 0 findings, with a limit | Downloaded from `atlassian-labs/FSRT` and checked against the skill's pinned SHA-256. **On the repository as it is**, FSRT could not read six of the seven handlers ("Not a function"): resolver functions are registered in a loop and the five actions are taken from an object, which it does not follow, so it checked only `panelLabel`. **On a throwaway copy** where only `src/index.ts` writes each of the 28 resolver functions and five actions out by name, every checker ran with no errors and found nothing. What it may still not reach: each resolver function goes through a lookup table inside `call()`, and Jira is called through an injected port, so its data-flow checks may stop before the service code and the three `asApp()` calls. Those are covered by hand below and in `docs/checks/audit.md` |
| OpenGrep itself | not run | Same reason; Semgrep ran the same rules instead |

## By hand

| Area | What was checked | Seen |
|---|---|---|
| Who asks | Every resolver and action | The person comes from Forge's context only; an `accountId` in the input is ignored (tests in `test/entry`) |
| `asApp()` | All three calls (`src/ports/forge-jira.ts:127, 131, 134`) | Item IDs come from an item the person opened with their own rights (and edit rights, for a draw: `src/service/pieces.ts:31-36`) or from the app's own stored records. The app property holds only kinds of work, no names or times |
| Input | Every function and action | Strings cut to limits, numbers checked as whole numbers in range, IDs matched against the project's own tests. 65 calls with bad input in `docs/checks/audit.md` |
| Tenants | Module-level state | Only constants (`NAMES`, `READS`, `PATHS`, `FIELDS`, `TAKEN`). Storage is per installation |
| Egress | `permissions.external` | None. No outside address |
| Page | HTML sinks | No `innerHTML`, `dangerouslySetInnerHTML`, `eval` or `new Function`. All text goes through React |
| Agent | Rovo actions | Same services and rights as the page; UPDATE actions are confirmed by Rovo; a note planted in an item's description did not change what the agent said (forty questions, 33) |
| Consent | `NEEDS_AUTHENTICATION_ERR` | Rethrown in `src/entry/resolver.ts` and `src/entry/actions.ts`; never swallowed |
| Logs | `forge logs` and every `console.*` | Tool names and error types only |

Category indexes not loaded, because their signals are absent: web triggers and scheduled triggers, egress and remotes, SQL.

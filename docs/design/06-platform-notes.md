# 06. Platform notes

Read on 19 and 20 December 2026. **Documented** means I read Atlassian's page or package. **Reported** means another developer wrote it down. **Nothing here has been run by me.** Forge changes often: before you rely on a line, open its source again.

## Prove these first

Ten small checks on a real site, before any real code. Write what you saw into `docs/checks/verified.md`: date, what you did, what happened. If one fails, use the fallback and tell the owner what changes.

| # | Check | Passes when | If it fails |
|---|---|---|---|
| 1 | **The panel appears at once.** Write the app property as the app, then open three items: a new one of the kind, an older one, one of another type | Only the first shows the panel, on first opening | Add a trigger on created items that sets the issue property (up to 3 minutes late), and a button "Draw from here" on the page |
| 2 | **The store refuses a taken key.** Write one key twice with `FAIL_IF_EXISTS`; then 20 at the same moment | One succeeds, 19 get `KEY_ALREADY_EXISTS` | Stop. The draw depends on it. Look at transactions with a condition on a custom entity |
| 3 | **The panel's parts.** Chips made of `Pressable` in a wrapping `Inline`; `UserPicker` gives an account ID | Nine chips wrap in two or three rows at the panel's width; the picked person's ID arrives on the server | Chips: a `Select`. People: a `Select` filled from the project's people |
| 4 | **The page loads** as one classic script, follows dark mode, and opens a work item with `router.open` | Seen in both themes. Note the first load time on a new site | Compare with a page made by `forge create` and change one thing at a time |
| 5 | **Who is asking.** Log the second argument of an action called from Rovo chat | `context.principal.accountId` is the person; a read as that person works after Allow access | Find where the ID is. Never take it from the input |
| 6 | **From outside.** Admin turns the tools on; an outside assistant lists and calls `get-way-for-item` | Five tools listed; the answer comes back for a person who has used the app once | Leave the MCP bonus for later. The app does not depend on it |
| 7 | **The label on the closed panel** from `dynamicProperties` | "Draw" shows on a new item, "Done" on a finished one | Leave the label out |
| 8 | **A comment with a mention** reaches the person | Their Jira notification shows it | Use the item's assignee field, if the owner agrees |
| 9 | **Counting work** with `approximate-count` | Equals a search in Jira | Count pages of a normal search, up to 200 |
| 10 | **`app.rovo`** passes the logged-in `forge lint` | No error | Leave it out until Atlassian asks for it, and watch the changelog |

## Facts to build on

| Topic | Fact | Kind | Source |
|---|---|---|---|
| Versions on 20 December | Forge CLI 16.2.0, `@forge/api` 8.6.1, `@forge/bridge` 7.5.1, `@forge/kvs` 2.1.5, `@forge/react` 12.6.2 | Package | S13 |
| Node for the CLI | 22.23.4 or later in the 22 line, 24.22.1 or later in the 24 line, or 26.12.1 and up | Reported | S13 |
| Run times | `nodejs26.x` (recommended), `nodejs24.x`, `nodejs22.x` | Documented | S17 |
| Function time | 25 seconds for calls from a screen; 55 for an action | Documented and reported | S12, S13 |
| Calls from screens | 1,200 a minute per person; 7,000 a minute and 300 a second per installation | Documented | S12 |
| Store | 240 KiB a value; keys up to 500 characters of letters, digits, space and `: . _ - #`; 4,000 reads and 4,000 writes a minute, in steps of 10 KB; 25 keys in one batch; a query gives 10, at most 100 | Documented | S11 |
| Free each month | 200,000 GB-seconds, 0.1 GB of reads, 0.1 GB of writes, 1 GB of logs | Documented | S12 |
| Events | May take up to 3 minutes | Documented | S9 |
| Conditions | They only hide things. They protect nothing. Check rights in code | Documented | S18 |
| Condition context in an item | `user`, `app`, `issue`, `project` | Documented | S18 |
| Numbers in expressions | One team compares the work type ID as text (`+ ''`), another reads app properties as an object, a third got the property's value back as text from the REST call. So: store numbers, test both forms in check 1 | Reported | S10 |
| App property | Written with `asApp()`. The permission `write:app-data:jira` is optional today; Atlassian recommends it and says it will become mandatory | Documented | S10 |
| Closed panel's label | Return `{ status: { type: 'lozenge', value: { label, type } } }`, with type `default`, `inprogress`, `moved`, `new`, `removed` or `success` | Documented and reported | S19 |
| Panel refresh | Listen for `JIRA_ISSUE_CHANGED` through the bridge. It may lag a few seconds | Documented | S19 |
| Agent | Name up to 30 characters. Action description up to 255, at most 10 inputs | Documented | S8, S13 |
| MCP | One module an app, up to 50 tools. Preview: supported, with shorter notice of changes. Off until an admin turns it on | Documented | S8 |

## Traps others fell into

Reported by this year's teams (S13, S15).

1. **Allow access.** Each person is asked once. If your code catches that request and shows "no permission", they are stuck for good.
2. **The first page on a new site takes 10 to 60 seconds.** Say so on the screen.
3. The Try Both tab may sit under **More** until it has been opened once, and a panel may start closed.
4. Ship the page as one classic script. The module build was run as a classic script and failed.
5. Fonts as files. Fonts inside the CSS are blocked. (We use Jira's own font, so there is nothing to ship.)
6. `window.confirm` does nothing inside Forge. Build the question into the page.
7. Links that leave the app go through `router.open`.
8. Logs of the live app are in the developer console, not on the command line.
9. After turning MCP tools on, some had to turn them off and on once before they worked.
10. A new permission means a new major version, and every installer has to approve again.
11. Keys of functions and other modules must not be the same.

## For the contest and for sharing

| Topic | Fact | Source |
|---|---|---|
| Test site | `forge site provision` makes a free Codegeist site. Ordinary trial sites may lack Rovo | S20 |
| Install link | Developer console, the app, Distribution, Sharing. Works for anyone who has it | S21 |
| Paid licensing | Leave it **off**. With it on, the live app cannot be installed until the Marketplace approves it | S21 |
| Marketplace | Do not list the app that judges will install: its link stops working once it is listed | S21 |
| After the deadline | The entry is frozen. A new live version can reach judges without them doing anything, so deploy nothing until results are out | S20 |

## Tools that help

| Tool | For | Licence |
|---|---|---|
| `atlassian/forge-skills` | Atlassian's own help for coding assistants: building, reviewing, debugging, cost, security. In Claude Code: `/plugin install forge-skills@claude-plugins-official` | Apache 2.0 |
| `forge-sim` | Runs a Forge app on a laptop with mocked Jira. Good for logic. Permissions always pass in it, so it proves nothing about access. Not from Atlassian | MIT |
| `forge tunnel` | Live changes on your own site while you work | Part of the CLI |

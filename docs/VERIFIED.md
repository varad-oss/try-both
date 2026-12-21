# Verified on a real site

What we have seen work, where, and when. Site: https://one-atlas-j1w7o.atlassian.net (free demo site). App: Try Both, development environment.

## Set-up, 21 December 2026

| What | What happened |
|---|---|
| Developer Space | Atlassian now requires every new Forge app to be in a Developer Space. The owner created "Try Both" with `forge developer-spaces create` and registered the app with `forge register`, accepting the terms. Not in document 06 |
| Runtime | `nodejs26.x`, as Atlassian's Node.js runtime page recommends today. The reference manifest had `nodejs24.x` |
| Bundling | `forge deploy` failed with "TypeScript emitted no output" while `tsconfig.json` had `noEmit: true`. Forge's bundler reads our `tsconfig.json`. Fix: no `noEmit` in the file; type checks run `tsc --noEmit` |
| Deploy | `forge deploy -e development`: deployed (version 2.0.0). Forge said this version is eligible for the Runs on Atlassian program |
| Install | `forge install --site one-atlas-j1w7o.atlassian.net --product jira -e development`: complete, with the five scopes and no others |
| Page build | Vite 8, output `iife`, classic `<script src="./assets/app.js">` at the end of the body, 28 KB compressed for the check page |

## The ten checks of document 06

| # | Check | Date | Result | Notes |
|---|---|---|---|---|
| 1 | Panel appears at once | 21 Dec 2026 | **pass** | Space TB (team-managed, project 10201). Created TB-1 (Task), then published `{kinds:[{p:10201,t:10205,l:'',s:now}]}` as numbers with `asApp` (PUT 201). Then TB-2 (Task) and TB-3 (Workstream). TB-2 showed the panel on first opening; TB-1 and TB-3 did not. Set the item property on TB-2, cleared `kinds`, created TB-4 (Task): TB-2 kept its panel, TB-4 had none. Reading the app property back over REST gives `value` as **text** (a JSON string), yet the expression reads it as an object. The text form was not tried; we store numbers |
| 2 | Store refuses a taken key | 21 Dec 2026 | **pass, with a change** | One key twice: first ok, second refused, value kept. 20 at the same moment: 1 succeeded, 19 refused. The refusal is `ForgeKvsError` with code **`KEY_CONFLICT`** ("Provided key already exists and cannot be overwritten"), not `KEY_ALREADY_EXISTS` as document 03 says. `setNew` must test for `KEY_CONFLICT` |
| 3 | Panel's parts | 21 Dec 2026 | **pass** | Nine `Pressable` chips in `Inline shouldWrap` wrap into two rows in the narrow item view; the chosen one shows its selected style. `UserPicker` `onChange` gives `{ id, name, ... }`; the ID reached the server as a string equal to the account ID. In the check panel a long unwrapped `Code` line made the panel wider than the sidebar; the real panel must not have long unbreakable text |
| 4 | Page loads, dark mode, `router.open` | 21 Dec 2026 | **partly** | One classic script loads. `view.theme.enable()` reports `light`, matching Jira. **Dark not seen yet**: the owner's Jira theme is Light, and emulating a dark system does not change it. `router.open` opens a **new tab** (the docs say so too); `router.navigate('/browse/TB-2')` opens the item in the same tab. Use `navigate` for our own items. Times: cold first call answered about 5.2 to 6 s after navigation; warm, script ran at 136 ms and the first call answered at 1.2 s |
| 5 | Who is asking, from Rovo chat | 21 Dec 2026 | **pass** | Rovo chat on TB-2, agent Try Both, "Which way should I do TB-2?". The agent called `get-way-for-item` with `TB-2` and repeated `say` word for word. `context.principal.accountId` = the person; `context.accountId` = undefined. `asUser()` read of `/myself` gave the same ID (200). No Allow access was asked: the owner installed the app |
| 6 | From outside (MCP) | | open | |
| 7 | Label on the closed panel | 21 Dec 2026 | **pass** | TB-2 showed the lozenge **Draw** before it was ever opened (the docs suggested it might not). After setting the item property and collapsing the panel, it showed **Done** |
| 8 | Comment with a mention | | open | Needs a second account |
| 9 | Counting with `approximate-count` | 21 Dec 2026 | **pass** | `project = 10201 AND issuetype = 10205 AND created >= -28d`: approximate-count 3, a paged `/rest/api/3/search/jql` counted 3 (TB-1, TB-2, TB-4). Small numbers; check again on a busier project |
| 10 | `app.rovo` passes the logged-in `forge lint` | 21 Dec 2026 | **pass** | `forge lint` with the `app.rovo` block (tag, description, keywords): "No issues found." Also passed inside `forge deploy` |

## Other things seen on 21 December 2026

- Jira now calls projects **spaces** in its own screens. Our words stay as they are; we never name a project on screen.
- The Try Both tab sat under **More** in the space until opened once (trap 3 of document 06, seen).
- Opening `/browse/TB-2` straight after sign-in showed Jira's one-time "What kind of work do you do?" page. Opening the item from the space's list avoided it.
- Rovo chat is available on the free demo site.

---
name: which-way
description: Use before helping with a Jira work item that may be part of a Try Both test, and when someone asks which of two ways of working is better for their team.
---

# Which way

Try Both lets a team compare two ways of doing the same kind of work. Each work item draws its way by lot. If an assistant ignores the draw, the comparison is worth nothing.

## Before you help with a work item

1. Call `get-way-for-item` with the key.
2. Do what its `do` field says. These are the cases:

| `state` | What to do |
|---|---|
| `not-in-test` | Help in any way you like. |
| `not-started` | Ask the person how long it should take until it is ready to use. Wait for their answer. Then call `start-item` with the key and the minutes. Draft nothing before that. |
| `yours` | Follow `way.how` exactly, even if another way would be faster. |
| `hidden` | Do not say, guess or hint which way it drew. |
| `your-answer` | Ask the person to answer the question in the Try Both panel: could they use it as it was? |
| `done` | Nothing to do. |
| `settled` | The team has chosen a way. Follow `way.how` unless the person wants something else. |

3. If the person wants to do it differently, tell them to choose "I will do it another way" in the Try Both panel. Then help them their way.

## When someone asks what works

- Call `get-result` for a running or finished test. Repeat `sentence` word for word. Add `detail` if they want more.
- Call `list-what-works` for what the team decided before.
- Never calculate, round or compare the numbers. Never sound surer than the sentence.
- To suggest a new test, agree on the question and both ways, then call `plan-test`. It saves a draft. A project admin starts it in Jira.

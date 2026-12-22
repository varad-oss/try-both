# Reference research

Done 22 December 2026 for the project page (phase 3), following the owner's System Design Rules (universal playbook 2.2, 2.3, 2.5 and 2.13). The pictures in `reference/screens/` and document 02 stay the design. References are used to check them and to settle what they leave open. Where a reference and our pictures disagree, the picture wins and the reason is written here.

Try Both's page is a work screen inside Jira, not a marketing site. So the 2.2 galleries were used for tone only, and the decisions come mostly from shipped products and design systems (2.3, 2.5).

| Reference | Category | What was studied | What was seen | Why it fits | How we adapt it | What we do not copy |
|---|---|---|---|---|---|---|
| Minimal Gallery, minimal.gallery | 2.2 gallery | Home page and its category list | Nearly all entries are marketing and portfolio sites with big headlines and photography | Little: our page is a tool inside Jira | Nothing taken beyond "restraint is a choice" | Hero headlines, dark full-bleed pages, large imagery |
| SiteInspire, siteinspire.com (minimal category) | 2.2 gallery | Its own browsing screen | One accent colour, hairline rules between sections, plain text navigation, headings left-aligned | Our pages are text first, like this one | Sections divided by space and hairlines, no cards around sections. Picture 4 already does this | Its red brand dot, image grid |
| Refero, refero.design | 2.3 product screens | Search "create experiment" | Results are unrelated without an account | None | Nothing | Limitation: the search could not be studied without signing in |
| GOV.UK Design System, error summary | 2.5 design system | Component page | A summary at the top of the form, "There is a problem", each line links to its field, same words as beside the field, focus moves to it | Our form has 4 questions and up to 9 errors; people need to find them | A summary above the form, linking to each field, in the same words as beside the field. Focus moves to it | Their heading and the "Error:" title prefix (our page title belongs to Jira) |
| GOV.UK Design System, radios | 2.5 design system | Component page | Radio left of its label, the question in a legend, short hints, no pre-selected option | The size question is a radio group with hints | Legend "4. How many?", each size has its hint line | Not pre-selecting: the engine and picture 4 make 40 the default, because a person who skips the question should get the size the simulations favour. Ruling recorded in docs/progress.md |
| Atlassian Design System, form usage | 2.5 design system | Form usage page (first 40k characters read; the rest was summarised) | One column, labels above fields, errors directly below fields, one primary button named after its action, left-aligned buttons, do not disable submit for missing fields, keep values on refresh, focus the first field | We live inside Jira; people expect its form manners | All followed. Buttons are disabled only while a save is under way, to stop a double save (playbook 4.6) | Red asterisks: every field is needed except the label, which says "if you want only some" |
| GrowthBook, docs.growthbook.io/feature-flag-experiments | Near competitor | Setting up an experiment | Saving and publishing are two steps; no hypothesis is asked; a warning that changing the split while running moves people | Same job: set up a fair comparison | Save as a draft, then Start. Once started, the plan cannot change (already a server rule) | Targeting rules, percentages and metrics: our lot and our one measure are fixed by design |

## What changed because of this

1. The planning form shows an error list at the top when a save fails, each line a link to its field, with the same words as beside the field. Focus moves to the list.
2. Opening a new plan puts the cursor in the first question.
3. While saving, the buttons say so and cannot be pressed twice.

## Visual direction (playbook 4.1), as already set by documents 02 and the pictures

Calm and plain, like Jira itself. Light and dark follow Jira's theme. One sans-serif family from Jira, one blue for the main action, grey hairlines, warm yellow only for care lines. No cards around sections, no gradients, no icons standing in for words. The one signature is the two lanes of sticks, which show each brief as a length of time.

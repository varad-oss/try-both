# Try Both: privacy policy

Last updated: 22 December 2026

Try Both is a Jira app that helps a team compare two ways of doing the same kind of work. This page says what it keeps, where, and for how long.

## Where your data is

Try Both runs entirely on Atlassian Forge. It keeps its data in Forge's storage for your Jira site, on Atlassian's infrastructure. It sends nothing to any other server and has no outside addresses. There is no analytics, tracking or advertising.

## What it keeps

For each test a team runs:

- the question, the names of the two ways, a one-line instruction for each, the kind of work and the planned number of pieces;
- for each piece of work in the test: the Jira item's ID and key, which way it drew, the minutes the person expected and spent, and the dates;
- the Atlassian account IDs of the person who did the piece, the person it was handed to, the person who answered how usable it was, and the people who guessed which way would be quicker;
- the team's decision at the end;
- also: the account IDs of the person who planned the test and of the person who decided it; the minutes the clock suggested at hand-over; which pieces were left out of the test, and when; and, when a maker chose to work another way, the short reason they typed.

It also sets a small marker on each Jira item in a test (an item property, `try-both`), and keeps the list of the kinds of work being tested in an app property, with no names or times.

It does not keep names, email addresses or the content of your work items. The only free text it keeps is what people type into Try Both itself: the question, the ways and their instructions, and a reason for working another way. Names are read from Jira when a screen needs them, as the person who is looking.

## Who sees what

People see only what their Jira permissions allow. While a test runs, which way a piece drew is shown only to the person doing it, and nobody's own times are shown next to their name. Results are shown as totals for each way.

## Logs

The app's logs, kept by Atlassian Forge, record which of the app's functions ran and the type of any error. They contain no names, questions or minutes.

## How long

Data stays while the test exists. A project admin can delete a test, which removes its records and the markers on its items. Removing the sample team removes everything the sample made. When the app is uninstalled, its storage is handled as Atlassian describes for Forge apps.

## Contact

Questions about this policy or your data: use the support contact shown on Try Both's installation page.

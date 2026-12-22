---
workflow: general-video
flow: automation
storyboard: no
message: "Try both ways on your own work, count the maker's and the fixer's time, and get one honest sentence"
destination: youtube
aspect: 1920x1080
language: en
audience: Codegeist judges and Jira teams who use AI
length: 4:45 (rules: under 5 minutes)
angle: show the real app, in the order of the story
---

## Intent

A captioned draft of the Try Both entry video, with no voice and no music. It follows the "The video" table in `docs/ENTRY.md` and shows only real pictures of the live app on a clean site. Calm and plain, like the app itself. The owner may later record a voice over it or replace it.

## Assets

- assets/01 to 12: real pictures of the live app, taken 22 December 2026 (01 to 10 on a clean site, 11 and 12 on a brand-new site). Each picture scene shows one or two of them.
- Eight chapters with a moving chapter timeline at the top: the question, the problem, Try Both, one piece of work, the turn, assistants, trust, try it.

## Customizations

- The stick (solid making, hatched fixing) drawn in the app's own colours: making #25476a, fixing #cf4f16 on #fbe3d8.

## Notes

- Sentence case, no em dashes. Never: experiment, variant, winner, significant, proven, compliance.
- The sample is labelled on every scene that shows it: "Sample team. The numbers are made up." on the page scenes, "Sample item. The team is made up." on the panel scenes.
- Captions repeat no result number of the sample: the picture shows the engine's own sentence. The only numbers in captions are document 08's allowed ones: Atlassian's survey (89% of executives say faster, 6% are sure of a return), 8,000 made-up teams, about 93 in 100, METR's own result.
- Inter, to match the app's own fallback font: a deliberate match with the pictures.
- Autonomous run (the owner asked for no questions): one monolithic composition with one clip per scene, since every scene is the same shape (caption column and picture).
- `hyperframes init` also wrote AGENTS.md and CLAUDE.md with its own tool notes. They were removed so the repository's own CLAUDE.md is the only set of rules; `npx hyperframes docs` gives the same notes.

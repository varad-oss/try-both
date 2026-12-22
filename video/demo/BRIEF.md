---
workflow: general-video
flow: automation
storyboard: no
message: "Try both ways on your own work, count the maker's and the fixer's time, and get one honest sentence"
destination: youtube
aspect: 1920x1080
language: en
audience: Codegeist judges and Jira teams who use AI
length: about 4:30 (rules: under 5 minutes)nder 5 minutes)
angle: show the real app, in the order of the story
---

## Intent

A captioned draft of the Try Both entry video, with no voice and no music. It follows the "The video" table in `docs/submission/entry.md` and shows only real pictures of the live app on a clean site. Calm and plain, like the app itself. The owner may later record a voice over it or replace it.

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

## Version 2, 23 December 2026: the voiced, animated cut

Asked by the owner: "make the video more dynamic and filled with animations so it's more interesting, premium and looks like a lot of effort of a professional animator were put into it", with a script that explains rather than reads the screen, and the owner's own voice recordings stitched in.

- **Length:** about 4:30 (owner's choice; the rules say under five minutes).
- **Look:** product launch film. Deep dark stage, the real app screens in floating tilted windows with camera moves, kinetic type, the two-colour sticks drawn and animated in vector.
- **Sound:** the owner's voice, eight recordings `video/voice/vo-01` to `vo-08`, from `video/SCRIPT.md`. A quiet licensed music bed, ducked under the voice; its licence goes in `docs/third-party-licences.md`.
- **Review:** no storyboard; the owner gives notes on the full animated cut.
- **Flow:** companion (inferred: built together, the voice arrives later). Scenes are timed to placeholder lengths until the recordings arrive, then retimed to the real voice.
- Unchanged: the real pictures in `assets/`, the sample labelled every time, only document 08's numbers, no em dashes, none of the banned words.

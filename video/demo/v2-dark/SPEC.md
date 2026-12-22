# Try Both, version 2: spec

GOAL:    a judge finishes believing two things: "the fixing time is the cost nobody counts" and "this app counts it fairly, even with assistants". Then they install it.
OUTPUT:  HyperFrames, 1920 x 1080, 30 fps.
TIME:    about 270 s (4:30) x 30 = 8,100 frames. Eight scenes, one per voice recording (vo-01 to vo-08). Until the voice arrives, each scene runs to its script estimate; then each scene's slot becomes its recording plus 0.6 s, and its beats move to their anchor words.

## LOOK

- Medium: a dark photo studio with paper on it. The ground is graphite #14161b, never flat: a 2.5% grain and an 8% vignette, and a soft key light from upper left (a radial lift to #1d2028 at 30% x, 20% y). On it sit real sheets of white paper and app windows (#ffffff, 14 px radius), each with a contact shadow 0 30px 80px rgba(0,0,0,0.55) plus 0 2px 6px rgba(0,0,0,0.4).
- Ink on the ground: #f2f0ea (warm white) for words, #8b8f99 for quiet words.
- The stick is the film's one object and its colour code, everywhere:
  - making: solid #5b8bd6 on the ground, the app's #25476a on paper;
  - fixing: hatched stripes 135 deg, #ef6a2c and transparent, 6 px / 12 px, with a 3 px #ef6a2c edge. On paper the app's own #cf4f16 on #fbe3d8.
- Accent: orange (fixing) only, and only where something is the cost nobody counts or the thing that turned the answer. One accent use per shot.
- Type: Inter. Display 900, 7-9% of frame height (76-96 px), tracking -3%. Statement lines 700 at 56-64 px. Quiet lines 400 at 34-38 px, #8b8f99. Nothing smaller than 28 px.
- Product: the real page, captured at 2x from its own code (`assets/ui/`), and the Jira panel and Rovo chat rebuilt from the real pictures (`assets/03`-`10`) with their real labels at 1.8x. Product UI is flat to the camera while it acts; windows may tilt (max 8 deg rotateY) only while travelling.

## OBJECTS

- The stick: a rounded bar 1:12, solid then hatched, that grows left to right. Its hatched part keeps growing after the solid stops.
- A brief: a white A4 sheet titled "Campaign brief" with grey text lines that draw themselves; later red fix marks (strike lines, a scribble, margin ticks) in #cf4f16.
- The lot: two cards with the way names that roll like a slot window, about 0.1 s a roll, slowing to land.
- The cursor: a black arrow with a white edge, 64 px tall (6% of frame), entering from a frame edge, its click causing the next thing on the same frame, 0.94 scale dip on press.
- People: plain circles with initials (R for Ravi, the maker; A for Asha, the next person), #2b2f38 with a 2 px ring. No faces.

## MOTION

- Enter: expo.out 0.6-0.9 s. Move and camera: power2.inOut 0.5-0.7 s. Exit and zoom-through: power3.in, 40-50% of the entrance.
- Springs only on the stick landing and chips: back.out(1.3) (damping about 0.75). Never on opacity or colour.
- Titles: per word blur 8 px to 0 and opacity in 0.15 s, 0.08 s apart, no translate. Then dead still until they leave with a 0.2 s blur-out.
- Stagger: list items 0.06 s, chips 0.05 s.
- Something new every 2-4 s. A demo framing holds up to 8 s while the UI acts.

## TRANSITIONS (five kinds, each caused by something on screen)

1. Object becomes the world: the gap between the two survey bars fills with hatching and grows into the stick of scene 2 (1 to 2).
2. Carry across: the stick shrinks into the logo (2 to 3); the stick a brief became drops into the lane (4 to 5).
3. Zoom through a button: "Plan a test" into the form (3); "Play the next two weeks" into the playing lanes (5).
4. Hatched wipe: a band of fixing stripes sweeps the frame (3 to 4, 6 to 7).
5. Blur swap on one stage: inside scenes, one statement to the next.

## SHOTS (placeholder times, seconds inside each scene)

1. The question, 30 s. 0-6 "Is AI making your team faster?" builds per word. 6-10 "Not does it feel faster. Is it?" (feel struck through in orange). 10-22 "In Atlassian's own survey": bar 89% grows long (making blue) with its count-up, bar 6% stays short; label lines. 22-30 the gap between the bars fills with hatching and swells to fill the frame's width: "That's a huge gap." Hand-off: the hatched gap becomes scene 2's stick.
2. The problem, 30 s. 0-9 a brief sheet; Rovo writes it (lines draw fast), R's bar grows solid and stops: "making". 9-18 the sheet slides to A; red fix marks appear; the hatched part grows and grows: "fixing". 18-24 two brackets: "what we count" over solid, "what it costs" over both. 24-30 three opinion chips collide ("Faster!", "Slower!", "Depends"), then fall away; the stick shrinks toward centre. Hand-off: carry across into the logo.
3. Try Both, 30 s. 0-4 logo lockup lands. 4-10 the first-visit page in a Jira window flies in; cursor clicks Plan a test. 10-22 zoom through into the form; question, work type and ways fill in. 22-30 push down to "How many": the app says what each size can find. Hand-off: hatched wipe.
4. One piece, 45 s. 0-12 a sample work item, panel "Which way": cursor picks 1 h 30, Draw my way. 12-20 the lot rolls and lands on "We outline, Rovo fills it in"; "Only the maker sees this". 20-34 Hand over: the brief flies from R to A; A's panel: "Could you use it as it was?", After small fixes, 15 min, Send. 34-45 the brief becomes one stick: solid making, hatched fixing, labelled. Hand-off: the stick drops into a lane of many sticks.
5. The turn, 50 s. 0-4 "Sample team. The numbers are made up." lands first and stays pinned top left on paper for the whole scene. 4-14 the sample page at day 9, push in to its sentence. 14-38 click Play; the real frames play; the camera moves between the sentence and the lanes; the day line ticks. 38-50 the last sentence large; a bracket over the first lane's hatched tails: "quick to make, slow to fix". Hand-off: whip.
6. Assistants, 40 s. 0-18 Rovo chat: the message types in, Please review card, cursor Confirm selected, the agent's reply builds: it asks for the outline. 18-40 the five tools fan out from "Atlassian MCP" to an outside assistant; a call and its answer; a hidden way stays a locked card. Hand-off: hatched wipe.
7. Trust, 30 s. 0-14 a field of made-up teams fills in; "When it says 9 in 10 sure" then "right about 93 in 100". 14-22 "METR's published study: the same result METR reported". 22-30 "Runs on Atlassian Forge. No outside servers."
8. Try it, 15 s. the two ways become the logo; "Stop guessing. Try both."; "Install from the link below. Start with the sample team." held 3 s.

## BANNED

The defaults in the skill's spec list, and for this film:
- a void: every dark frame carries the light, grain and a paper or window object filling at least 40% of a side;
- glow, neon, particles, gradients on objects, glass cards;
- the old cut's chapter timeline and the corner wordmark;
- any number not in document 08 or not the sample's own (and the sample's only after "made up" is on screen);
- experiment, variant, winner, significant, proven, proves, guarantees, em dashes.

## QA

Frames to check: 1 at 8 s (struck "feel"), 1 at 26 s (gap swelling), 2 at 20 s (two brackets), 3 at 15 s (form filling, text >= 28 px), 4 at 16 s (lot landing), 5 at 2 s (sample label before any number), 5 at 44 s (last sentence), 6 at 12 s (agent reply readable), 7 at 10 s (93 in 100), 8 last frame (held call to action).

# 04. The engine

The engine turns finished pieces into one honest sentence. It is written, tested and simulated already: `reference/engine`, `reference/tests`, `reference/simulation`. **Copy it. Do not rewrite it, and do not "improve" a number without running the simulations again.**

It is plain TypeScript, about 600 lines, with no dependency and no chance in it: the same pieces always give the same answer, in any order.

| File | Does |
|---|---|
| `lots.ts` | `drawLots(seed, count)`: the ways for a whole test, in order |
| `analyse.ts` | `analyse(rows)`: compares the two ways |
| `read.ts` | `read(analysis, words)`: turns the comparison into sentences. `RULES` holds every limit |
| `judge.ts` | `judge(rows, missing, words)`: **the only function the app calls for a result** |
| `plan.ts` | Sizes, weeks, and what each size can tell |

## What it compares

**Total minutes:** making plus fixing. Against the maker's own forecast, so that a big brief is not held against the way it drew.

It compares **average** time, not typical time. A way that is usually quick but now and then causes a four-hour redo is charged for the redo. My first version compared typical times and missed this; a simulation showed it.

In words: the logarithm of a piece's total time depends on the forecast, on the maker, on the way, and on luck. Each way may have its own amount of luck. The engine weighs every plausible combination and adds up how often the second way comes out cheaper. That is the chance behind "about 9 in 10 sure".

## What it assumes

Weak starting beliefs keep a handful of pieces from producing a bold claim. All are in `ASSUME`.

| Belief | Value | In plain words |
|---|---|---|
| How far apart two ways usually are | 0.3 on a log scale | Two in three differ by less than 35% |
| How much single pieces vary | 0.6, anywhere from 0.27 to 1.3 | METR's real tasks: 0.58 and 0.62 |
| How much people differ | 0.3 | |
| One way may be more of a gamble | 0.3 | |

## When it says what

| The calculated chance | It says |
|---|---|
| Fewer than 8 finished for either way | Too early to say. |
| Under 75% | Too close to call |
| 75 to 85% | Leaning to …, about 3 in 4 sure |
| 85 to 92.5% | … is probably quicker for the team, about 8 in 10 sure |
| 92.5 to 99% | … is probably quicker for the team, about 9 in 10 sure |
| 99% and more | … is almost certainly quicker for the team, about 19 in 20 sure |
| 80% sure that the gap is under 10% | It makes no difference that matters |

**The words promise a little less than the calculation.** That is deliberate. See the next table.

## Are the words honest?

8,000 made-up teams in eight kinds, with tests of 24, 40 and 80 pieces. How often the way that was named really was better:

| It says | All eight kinds | Best kind | Worst kind |
|---|---|---|---|
| about 3 in 4 | 76% | 79% | 71% |
| about 8 in 10 | 85% | 90% | 79% |
| about 9 in 10 | 93% | 96% | 86% |
| about 19 in 20 | 99% | 100% | 95% |

The eight kinds: ordinary teams; real differences half as big as assumed; one way more of a gamble; one way with rare disasters; extreme pieces common; people differing a lot; people learning the second way as they go; everyone getting 30% faster during the test. The stated range ("anywhere from …") held the truth 80 to 91 times in 100. Full output: `reference/simulation/results/honest.txt`.

**On real data.** METR's 246 tasks, through this engine: AI changed the average time by +19%. METR published +19%. The engine says: "Without AI" is probably quicker, about 9 in 10 sure. With 40 tasks picked at random from the 246, it pointed the right way 85 times in 100 and named the wrong way in 1 or 2. (METR's file has no licence, so it is not in this folder.)

## What a test can tell

1,000 made-up teams per row, spread as in METR's tasks.

| Pieces | If one way really saves | It is ahead at the end | The app names it | The app names the wrong one |
|---|---|---|---|---|
| 24 | 10% | 63% | 28% | 11% |
| 24 | 20% | 76% | 40% | 7% |
| 24 | 30% | 88% | 58% | 1% |
| 24 | 40% | 96% | 78% | under 1% |
| 40 | 10% | 68% | 34% | 10% |
| 40 | 20% | 84% | 56% | 3% |
| 40 | 30% | 92% | 75% | 2% |
| 40 | 40% | 99% | 91% | under 1% |
| 80 | 10% | 73% | 46% | 10% |
| 80 | 20% | 91% | 73% | 2% |
| 80 | 30% | 98% | 92% | under 1% |
| 80 | 40% | 100% | 99% | under 1% |

A small team can find big differences. It cannot find small ones. The app says so before the test starts.

**When nothing differs,** a test of 40 says "too close to call" 56 times in 100, "about 3 in 4" 22 times, "8 in 10" 14 times, "9 in 10" 9 times and "19 in 20" once in 170. Nothing is lost then, because both ways are as good. It is the reason the app never says "proven".

## What can spoil it

| Danger | What I measured | What the app does |
|---|---|---|
| **Bad pieces vanish** | No real difference, 15% of one way's pieces never reported: that way is named in 57% of tests | Pieces count for the way they drew, even when done differently (18%, like chance). Missing ones are tested as if they had gone badly (down to 27%). More than 1 in 5 missing: no answer at all |
| **People shade their minutes** | 20% too little for the way they like: a test of 40 with no real difference names that way in 54% of tests | The clock suggests the time. The next person's minutes are independent. A line warns when typed times fall short of the clock more often for one way. **It cannot be cured by maths** |
| **Looking all the time** | Offering to stop as soon as it is almost certain, from 10 pieces each: right 94 to 100 times in 100 | It offers only then. Any other early stop is marked for good |
| **No forecast** | 30% saving, 40 pieces: ahead at the end in 81% instead of 92% | The tap before the draw is required |
| **The answer rests on one odd piece** | | The engine names that piece |

## Tried and dropped

Giving three lots in four to the way that is ahead. With 40 pieces and a true saving of 30% it moved only 2 pieces away from the worse way; with 80, about 9. Right answers stayed the same. It would have needed more rules and more tests.

## How it was checked

1. An independent version in Python, with a different formula and far finer steps, gave the same chance to within 0.001 on 60 made-up tests.
2. 33 tests pass. `cases.json` holds 16 worked examples with every number and sentence.
3. I broke the engine on purpose in 13 ways (wrong sign, no fixing time, biased lots, speaking too early and so on). The tests caught all 13.

## Moving it into the app

1. Copy `reference/engine` to `src/engine`, and `reference/tests` to `test/engine`.
2. Forge's bundler may not accept `.ts` in import paths. Remove it from the copies: `./normal.ts` becomes `./normal`.
3. Run the tests. All 33 must pass before anything else is built.
4. Cost: about 2 ms for one analysis, about 150 ms for `judge` with 80 pieces, because it leaves each piece out once. Run it on the server, after a change, and store the result.

To run the simulations again: `node reference/simulation/simulate.ts honest 1000` (Node 22.18 or later, about a minute).

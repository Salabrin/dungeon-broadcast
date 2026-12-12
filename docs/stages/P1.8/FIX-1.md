# P1.8 fix round 1 (planner, 2026-12-12)

For the builder's existing P1.8 conversation, on `stage/p1.8-floor-generator` after `2bbffc6`. One rule of the brief was wrong and is replaced; one tap is fixed; the census gains two lines. Nothing else changes. [Review](REVIEW.md).

## 1. Enemy levels by the share of the way, not by the step

The brief's rule (item 3, "1 plus 0.45 for every 8 steps of the shortest way") was the planner's and overshoots: floors differ in length, climbs and detours count as steps, and the levels outrun the experience on offer.

New rule: **a room's level is 1 plus the whole part of (its walk from the start, divided by the gate hall's walk, times `RULES.gateDepth`, times `RULES.levelPerDepth`)**, capped at `RULES.maxLevel`. `gateDepth` is a new number in `rules.ts`, **11**. The gate hall keeps its extra level. A room farther from the start than the gate hall goes on rising by the same rule, up to the cap.

So every floor climbs the same levels however long its route: the gate hall's rooms are level 5 and the gatekeeper 6. Today's fixed floor was the same rule with 13 (gatekeeper 7).

Counted by the planner on your tip, 30 seeds, changing that one line:

| | Finished careful / hands / tool / builder / bold / rush | Knock-outs a floor, careful / bold | Experience on offer | Her level at the gate (careful) |
|---|---|---|---|---|
| As pushed (by the step) | 28 / 29 / 29 / 29 / 29 / 0 | 26.7 / 18.7 | 636 | 3 to 6 |
| By share, 13 | 30 / 29 / 29 / 29 / 28 / 0 | 0.1 / 31.8 | 489 | 3 to 5 |
| By share, 12 | 30 / 30 / 30 / 30 / 27 / 0 | 0.0 / 32.6 | 472 | 3 to 5 |
| **By share, 11** | **30 / 30 / 30 / 30 / 30 / 1** | **0.0 / 0.1** | **452** | **3 to 5 (17 floors at 4)** |

With 11, careful takes 12.3 minutes a floor (22.6 at most), hands 10.8, tool 13.6, builder 26.6; careful ends on 128.8 viewers and bold on 169.0. The three red progress tests pass. `tests/generation.test.ts` then fails where it asserts the old level rule: change that assertion to the new rule. That is the rule changing, not a check being weakened; say so in the note.

The floor still offers less than P1.7's (about 14 groups against 19). Do not close that; the stage after this one sets what a floor is worth.

## 2. A tap on a ladder reaches the ladder

On a phone at 1.55 the exhaustion badge can take a tap meant for the middle of a ladder. The badge must not take taps meant for what is under it.

## 3. Two lines for the census

`npm run floors` also prints the walk to the gate (average, least, most) and how many rooms a floor has at each level. Regenerate `FLOORS.md`.

## Checks

- `npm test`: 310 of 310.
- `npm run bot 30` before (`2bbffc6`) and after, every line, added to `BOT.md`. If any policy other than rush does not finish 30 of 30, say so first.
- `npm run floors`, `npm run build`, and the one capture suite for this stage (the phone ladder tap by a real tap). No full capture run.
- Report as before. Do not merge.

## Assumed by the planner

- 11: the gatekeeper is level 6 until the stage that sets what a floor is worth. Chosen because it is the highest value at which every policy but rush finishes every floor.
- A room past the gate hall's distance is stronger than the gate hall's rooms, as side passages were before.

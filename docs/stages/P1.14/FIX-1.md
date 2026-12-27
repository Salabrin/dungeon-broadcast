# P1.14 fix round 1: a piece already on the floor comes again less often

For the builder's EXISTING conversation. Branch `stage/p1.14-budgets-and-tables`, on top of part one (`c2d8444`, note at `027a743`). Part one stopped at its gate, correctly: three checks in `tests/walls.test.ts` fail (builder on seeds 6 and 22, hands on seed 16).

His words (2026-12-14), on being shown the cause: "We can reduce weight for pieces that have already been found but not eliminate them completly, that gives us the right blend of diversity prefernce while keeping random and emergent behaviors".

## The cause (planner's probe, on `027a743` and on `7a272ea`)

Not the budgets. With every find a free draw, a floor of 14 finds holds 3.6 copies and about 10 different pieces, where the game before had 13.6 different ones. Mara wears one piece a slot, so she reaches the level 6 gatekeeper with less on.

| At the gate | before (`7a272ea`) | part one |
| --- | --- | --- |
| Seed 6, builder | 8 pieces worn, 11 armour, no knock-outs | 5 pieces, 6 armour, lost |
| Seed 16, hands | 10 pieces, 9 armour, level 5 | 3 pieces, 4 armour, level 4; 76 minutes |

Seed 16 dealt three vests, three pots, two plates, two colanders and two rings. The automated players never combine twins, so a copy is worth nothing to them; to a person it adds 1 to the piece.

Seed 22 is a second, separate thing: the builder player stands in room 16 with no stamina and no supplies, `go` to its camp answers `noRoute` because room 17 on the way was walked through without being cleared, and it waits for the rest of the run. `go` to room 17 is allowed; a person would press it. That is a dead end in the player's policy, not in the game.

## What changes

1. **A piece already on this floor is less likely to be drawn again** (his). When a find is drawn, each row's weight is divided by `repeatDivisor` once for every copy of that piece already placed on the floor, the "always near the start" pieces and the sealed rooms' pieces included. First value **4** (a quarter each time). 1 means free repeats as built. It is never zero: a table of one piece still gives that piece every time. It is one number on the floor type, beside the finds budget, kept with the budgets a game was created with.
2. **The automated player's dead end** (`tools/botlib.ts`, the low branch of `chooseCareful`): when it is low, away from a camp, and `go` to the camp is refused for want of a route, it goes to the nearest room it knows to be empty and may enter, as a person would, and tries again from there. No time limit, test limit or other policy changes. **Commit this alone, before the rule**, with `npm run bot 30` before and after, so its effect is seen apart from the rule's.
3. **Then the gate again**, as the note has it: `npm test` whole, census and every automated player before and after, in the note. If it holds, go on to part two.
4. **In part two**: the Budgets section (item 6) shows the number as a control ("A piece already on the floor: a quarter as likely"), beside copies and different pieces a floor from 200 seeds; the census and `npm run floors` (item 11) report copies and different pieces; text exchange carries it (item 13).

## The planner's trial (throwaway patches on `027a743`; expect numbers near these)

Seeds 1 to 200 for the pieces; the 30 floors of `tests/walls.test.ts` (hands in 60 minutes, builder in 120) for play.

| Divisor | Copies a floor | Different pieces | Most of one piece | The 30 floors |
| --- | --- | --- | --- | --- |
| 1 (as built) | 3.6 | 10.3 | | builder 6 and 22, hands 16 fail |
| 2 | 2.6 | 11.4 | 4 | all finish once the dead end is fixed; hands 4 knock-outs in all, builder 7 |
| **4** | **1.9** | **12.1** | **3** | **all finish once the dead end is fixed; hands 3, builder 6** |
| 8 | 1.3 | 12.7 | 3 | builder 22 stalls without the dead-end fix |
| 16 | 1.0 | 13.0 | 3 | all finish |

`npm run bot 30` at 4 with the dead-end fix: careful, hands, tool, builder and bold 30 of 30 (0 to 0.2 knock-outs a floor), rush 7 of 30.

## Checks

- Tests: divisor 1 gives exactly part one's floors; at 4, copies on seeds 1 to 200 fall near the table above; a huge divisor repeats only where a tier has no other piece; a one-piece table still fills every find; the same seed gives the same floor twice.
- The three failing checks pass with their limits untouched. No number is tuned to a seed.
- The dead-end fix: a test that puts the player in that state (low, no supplies, an uncleared empty room between it and its camp) and sees it move.

## Assumed by the planner (say if any is wrong)

1. **"Already found" is read as already placed on this floor**, since the floor is dealt before Mara walks it. Pieces she already carries from earlier floors can count too when a run has several floors.
2. **A quarter each time** is the planner's first value; a half also holds.
3. **One number on the floor type**, not one for each loot table.
4. **The automated player is changed**, in one named place, because it waited where a person would walk on.

---

Built: player and repeat rule. Gate failed on movement.

## Results

### Fix 1 · player only (600fd01)

Compared `npm run bot 30` on `027a743` and after changing only the low branch of `chooseCareful`. Each cell gives wins, mean minutes (including timeouts), and total knockouts. The baseline rerun matched the previous gate output byte for byte.

| Player | Before | Player fix |
|---|---:|---:|
| careful | 30/30 · 12.9 · 1 | 30/30 · 12.9 · 1 |
| hands | 30/30 · 13.7 · 57 | 30/30 · 13.7 · 57 |
| tool | 30/30 · 14.2 · 3 | 30/30 · 14.2 · 3 |
| builder | 28/30 · 42.6 · 116 | 29/30 · 35.5 · 116 |
| bold | 30/30 · 9.9 · 1 | 30/30 · 9.9 · 1 |
| rush | 6/30 · 200.8 · 5687 | 6/30 · 200.8 · 5687 |

Only builder on seed 22 changed its run result. It cleared the scouted empty room and reached the gate at level 4, winning in 27.7 minutes with one knockout instead of standing still until 240 minutes. Builder still lost seed 6. Hands still took 76.4 minutes on seed 16. Rush retained the same 24 losses. The corridor test failed before the edit and passed afterwards. It also checks that a merely detected or occupied room is avoided. No game or loot rule changed in this commit.

### Fix 1 · repeat rule and gate

**Stopped at the gate.** All three original failures in `tests/walls.test.ts` now pass with the same limits. A different check failed in `tests/walking.test.ts` on builder seed 11. No part-two work started.

**Built.** Player fix `600fd01` came first. The rules checkpoint adds `budget.repeatDivisor`, default 4. The deal tracks placements across tables, including sealed and guaranteed finds. Each prior copy divides the row's weight again. No extra random draws. A game snapshots the divisor with the rest of its budget. No change to movement, the three wall checks, any bot outside the named low branch, or any other balance value.

#### Census, seeds 1–200

The player fix does not enter generation. The before column applies both before and after that fix. Only the twenty equipment rows changed in the two `npm run floors` reports. Counts below also use the deal records for those same 200 seeds.

| Measure | Free repeats | Divisor 4 |
|---|---:|---:|
| Different pieces | 10.435 (6–14) | 12.08 (7–15) |
| Extra copies | 3.575 (1–8) | 1.93 (0–7) |
| Floors with repeats | 200 | 182 |
| Most of one piece | 5 | 3 |
| Floors with a shield | 40% | 57% |
| Groups | 14.595 (13–16) | 14.595 (13–16) |
| Occupied eligible rooms at 21–23 / 24–27 / 28+ rooms | 89.81% / 78.48% / 66.29% | 89.81% / 78.48% / 66.29% |
| Experience | 481.24 (318–746) | 481.24 (318–746) |
| Finds | 14.01 (13–15) | 14.01 (13–15) |
| Carried / lying / sealed | 8.855 / 2.805 / 2.35 | 8.855 / 2.805 / 2.35 |
| Guaranteed near / all within depth three | 3 / 4.37 | 3 / 4.37 |
| Crates | 16.09 (14–18) | 16.09 (14–18) |
| Floors short | 3 | 3 |

Both deals placed 2,919/2,922 groups, 2,802/2,802 finds and 3,218/3,218 crates. Seeds 4 and 13 had 15 rooms for 16 groups and seed 32 had 14 for 15. No emergency floors. The same budget now gives 1.645 more distinct pieces on average, while repeats still occur on 91% of floors.

#### All automated players

Three `npm run bot 30` runs, 180 games each. Cells give wins, mean minutes including unfinished runs, and total knockouts.

| Player | 027a743 | Player fix 600fd01 | Player fix and divisor 4 |
|---|---:|---:|---:|
| careful | 30/30 · 12.9 · 1 | 30/30 · 12.9 · 1 | 30/30 · 13.2 · 1 |
| hands | 30/30 · 13.7 · 57 | 30/30 · 13.7 · 57 | 30/30 · 11.9 · 3 |
| tool | 30/30 · 14.2 · 3 | 30/30 · 14.2 · 3 | 30/30 · 13.9 · 2 |
| builder | 28/30 · 42.6 · 116 | 29/30 · 35.5 · 116 | 30/30 · 27.8 · 6 |
| bold | 30/30 · 9.9 · 1 | 30/30 · 9.9 · 1 | 30/30 · 9.8 · 2 |
| rush | 6/30 · 200.8 · 5687 | 6/30 · 200.8 · 5687 | 7/30 · 185.5 · 5164 |

- Builder 6 went from 73 knockouts and a loss to a win at 55.3 minutes with none. It reached the gate at level 5 instead of 4.
- Hands 16 went from 76.4 minutes and 53 knockouts to 17.6 minutes and one knockout. Builder 22 went from the policy-only win in 27.7 minutes to 27.4 minutes and one knockout.
- Rush won seed 24 in 13.5 minutes after previously losing it. On its 23 losses, repeated knockouts exhausted the 240-minute window. Seed numbers below have knockout counts in parentheses.
- Reached the gate without winning on 4 (199), 8 (116), 9 (126), 14 (195), 16 (186), 18 (252), 19 (165), 27 (206).
- Never reached the gate on 1 (202), 3 (396), 5 (234), 6 (167), 7 (211), 10 (162), 12 (369), 13 (326), 15 (252), 20 (155), 22 (366), 23 (186), 26 (197), 28 (225), 30 (248).

#### Check totals and known wrong

- `npm run build` passed. All eight budget tests passed, including the SHA-256 comparison of all 200 full generated floors and outgoing RNG states at divisor 1 against the pre-rule fingerprint. At the largest safe integer divisor every random repeat had exhausted its tier's unplaced choices. A one-piece table filled every find. Replays at 4 matched.
- Full `npm test` passed 497/501 across 34 files on its first run. One assertion still counted 336 settings. The test now checks all 336 previous settings, exactly one new divisor, 337 overall and exact membership. Editor rerun passed 4/4. The two natural-play checks exceeded 5 s and 30 s under load. Rerun alone passed 12/12 in 26.28 s, with limits unchanged. The walking file reproduced the failure, 5/6. Across the full run and targeted reruns 500 distinct tests passed. No all-green run.
- **Builder seed 11, 834.1 s.** A fight interrupts a stride from step 12 toward 11 in room 20. Mara is 0.733333 through the stride when walking resumes toward room 17. `nextStride` sees the integer step 12 at the ladder. The walk branch in `src/sim/game.ts` starts climbing before unwinding the partial stride. At rung 0.266667 her foot is still at 11.266667 instead of the ladder's 12. Both states coexist for 14 ticks. This violates the movement check even though the player wins. The movement code and walking test are untouched.
- A diagnostic replay of the careful, bold and builder policies over seeds 1–30 at 0.1-second steps found no other simultaneous stride and ladder. Separately, builder 22 at 1373.9 s crosses 19 → 20 → 24 in one tick. Both doors are open at the same step 2 in room 20, both climbs zero. The distance is 0.2 + 0.066667, within the tick limit. The current checker expects a direct edge except after climbing. This second case may surface after seed 11 is repaired.
- Items 6–18 and FIX-1 item 4 are still pending. No workbench release, browser suite, captures, browser save comparison or director play in this round.

#### Assumed by the builder

- “Known empty” for the fallback means a scouted room with no remembered group and a legal go order. Cleared rooms already allow transit. Distance uses the existing route length. A detected room alone is insufficient.
- Count all placements already made on the current floor. Positive safe integer divisors are valid in simulation. The hidden tuning descriptor spans 1–16. Cancel the common divisor power within the eligible tier to preserve ratios and avoid underflow on a lone choice. Keep a positive lower bound on each originally positive weight.
- The failed movement invariant triggers the requested stop even though every required player finishes and the three original checks pass.

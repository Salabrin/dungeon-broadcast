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

Built: not yet
Results:

# P1.14 fix round 2: a climb waits for the stride, and the walking check learns the foot of a shaft

For the builder's EXISTING conversation. Branch `stage/p1.14-budgets-and-tables`, on top of fix round 1 (`cfcce26`). Fix round 1 did what it was for: the three wall checks pass, every careful player finishes 30 of 30, 12.08 different pieces a floor. It stopped, correctly, on one check in `tests/walking.test.ts` that the new rolls walked into. The walking code is the same as before this stage (`git diff 7a272ea -- src/sim/game.ts` is the deal's three lines); the defect was always there.

## What changes

1. **A climb never starts while a stride is partway** (`src/sim/game.ts`, the `walk` branch). On builder seed 11 at 834.1 s a fight interrupts a stride from step 12 toward 11; when walking resumes toward the ladder at step 12, the climb starts with her foot still at 11.27, and both states last 14 ticks. She must first walk the part of the stride back to the ladder's step, at walking pace and at its stamina cost, then climb. The planner's trial: the condition that starts a climb also asks for no stride in progress, which lets the existing unwinding run first. Any other place where a ladder can begin under a stride gets the same rule. With a test that builds that state directly. **Commit it alone.**
2. **The walking check measures one more legal move** (`tests/walking.test.ts`, `checkMove`). Once item 1 is in, builder seed 22 at 1373.9 s goes from room 19 to room 24 in one tick through room 20, a shaft: 0.2 steps to the doorway, none across the shaft, whose two doorways share its centre step, and 0.067 beyond, against a limit of 0.267. The check knows only neighbouring rooms and refuses it. It may measure a move through one room between the two: both openings real and open (no wall, rubble, barricade or shut door), the cost counted as the steps to the first opening, the climb, the steps between the two openings inside the middle room, the climb, and the steps beyond, held to the same limit. Nothing else in the check changes, and no limit moves.
3. **Then the gate again**, as in fix round 1: `npm test` whole with no failure, census and every automated player in the note. If it holds, go straight on to part two.

## The planner's trial (throwaway patch on `cfcce26`)

Both changes together: `npm test` 501 of 501. `npm run bot 30`: careful, hands, tool, builder and bold 30 of 30, rush 7 of 30, the same as fix round 1 to the decimal shown.

## Not changed here, for the review

Crossing the foot of a shaft costs no steps, since P1.8: its doorways on both sides meet at its centre, so Mara covers a cell four steps wide at once. That is how item 2's move is legal. It goes to the director as a known wrong; do not change the geometry in this stage.

## Checks

- The state of item 1 as a test: a stride interrupted partway, a walk resumed toward a ladder at the step she left; her foot is on the ladder's step before the first rung, and the time and stamina match the steps walked.
- Item 2: a move through a shaft's foot inside the limit passes; the same move over the limit, through a shut door, or through two rooms fails.
- The whole of `tests/walking.test.ts` and `tests/walls.test.ts` pass with every limit untouched.

---

Built: not yet
Results:

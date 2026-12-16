# P1.17 review (planner, 2026-12-16)

Branch `stage/p1.17-patrols` at `dced4aa` (rules `923e8ea`, the view, census and tests `ff09e4c`, one capture fixture `216070f`, results `dced4aa`), cut from P1.16 `eeef0d6`. Reviewed as built by the planner; not played by the director, not accepted, not merged.

## Verdict

Built to the [brief](NOTE.md). Patrols walk their rounds and hunting kinds roam, through rooms other groups are in. One function, `mayShare` in `src/sim/living.ts`, answers whether a group may enter an occupied room; it is the place the faction rule will go. A round is no longer drawn across rubble, and a patrol kind that gets no round of two rooms is a group that guards. Looks, blind entries, fights, rewards and clearing count every group in a room, and two groups in a room are drawn apart with a plate each. The gate held with no limit changed.

## What was checked, and how

- `npm run build` clean. `npm test` 569 of 569 in 41 files (558 before). Of the old tests only the four named in the brief changed.
- `npm run bot 30`, my own run, equal to the builder's table and close to my trial: careful 30 of 30 at 12.8 min with 14 knock-outs (12.7 and 1 before), hands 12.2 with 20, tool 13.5 with 16, builder 25.7 with 13, bold 10.2 with 24; rush 8 of 30.
- `npm run floors`, 200 seeds: the P1.16 census plus three lines (3.92 patrols a floor, 0.32 patrol kinds left guarding, 2.75 rooms to a round). No other line moved.
- **My own count** (seeds 1 to 200, Mara left at the start for five minutes): 781 of 784 patrols walk their whole round (133 of 848 before); the other 3 never move; 64 patrol kinds guard for want of a round (they were patrols with nowhere to go, or with rubble in the way). 374 of 489 hunting kinds leave their room (161 before). A room that holds any group holds two for 12% of the time, three or more for 1.2%, never more than five.
- A build with `VITE_WORKBENCH=0` has none of the workbench's words.
- Full `npm run shot`: 27 suites. One, `p113-rooms`, failed in the full run and in three of four runs alone: it presses a button in the status panel while the 200-floor count is still running (110 of 200 in its last picture). The P1.16 build also fails it in one run of two. Not from this stage, and no error from the game.
- Code read against the brief: the one sharing rule and every place that asks it; rounds and the guard rule in `src/sim/fill.ts`; the way back checked before a walker's side trip; the paid look (one roll, a reading for each group); the blind entry counted per unread group; clearing only when no group is left.
- **By real clicks on the built game**, a generated floor left to run until two patrols shared the room next to the start (seed 13, 140 seconds in), 1440 by 900 and 390 by 844, no console errors: through the open doorway both rats show, side by side, each with its own level plate; the room's memory holds two groups. Sent in, she is met by the first rat, the second joins two seconds later, and each pays its own 16 experience when it falls.

Not checked by the planner: a paid look through a shut door at two groups and a room cleared only after the second group (the builder's tests cover both), three or more groups in one room on screen (the builder looked at seeds 54 and 187), a save and reload with two groups in a room, the pack capture fixture he approved.

## Findings

1. **The capture script's early press** in `p113-rooms` (above). It should wait for the count before pressing in the status panel. Goes with the two other capture races ([P1.15](../P1.15/REVIEW.md), [P1.16](../P1.16/REVIEW.md)).
2. **Three patrols of 784 still never move.** Not traced. Each has another group on its round, as 651 walking ones have.
3. **`npm run docs:check` fails on the builder's Windows checkout**: line endings count toward the caps there. The check should count the file as git stores it.

## For his eye

- **The floor is harder.** Careful play is knocked out 14 times on 30 floors, against once. Minutes barely move. Whether that feels fair is the fun question.
- **Crowds.** Up to five groups can meet in one room. It is rare, and nothing limits it.
- **A fight comes to her more often.** With things moving, the first blow is as likely at her own door as at theirs.
- An older save keeps its old rounds, rubble and all, until a new floor is made.

## Known wrong

Rush still fails 22 of 30. The capture suite `p113-rooms` is unreliable. Carried: see the [P1.16 review](../P1.16/REVIEW.md).

## Next

His play. The capture races and the small findings of P1.15 and P1.16 in one round.

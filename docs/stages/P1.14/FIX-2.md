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

Built both movement items before part two.

## Results

### Fix 2 · movement gate passed

- `f291e3b` guards the start of a climb during walking and save resumption. A direct regression checks the foot, elapsed time and stamina, including both directions of the interrupted step. It failed before the change and passed after.
- The walking check now measures both open edges, both climbs and all three horizontal distances for a tick with one intervening room. Its new test accepts the shaft crossing and rejects excess travel, either shut door and two intervening rooms. No limit, geometry or player policy changed.
- `npm test` passed **503/503 in 35 files**, including walking and walls, in 140.06 s with one worker. A separate replay of 90 careful, bold and builder runs at 0.1 s per tick found zero simultaneous strides and climbs. Builder 22 still crossed rooms 19 → 20 → 24 at 1373.9 s.
- `npm run floors` matched FIX-1 byte for byte. Seeds 1–200 averaged 14.595 groups, 481.24 XP, 14.01 pieces (8.855 carried, 2.805 lying, 2.35 sealed, 3 guaranteed near), 12.08 distinct, 1.93 extra copies and 16.09 crates. Eligible occupancy was 89.81%, 78.48% and 66.29% by increasing size band. Seeds 4, 13 and 32 each lacked one group slot. All other budgets filled.
- `npm run bot 30` matched FIX-1 line for line, including all 23 rush losses described in [NOTE.md](NOTE.md). Each cell gives wins, mean minutes including timeouts, and total knockouts.

| Player | FIX-1 | FIX-2 |
|---|---:|---:|
| careful | 30/30 · 13.2 · 1 | 30/30 · 13.2 · 1 |
| hands | 30/30 · 11.9 · 3 | 30/30 · 11.9 · 3 |
| tool | 30/30 · 13.9 · 2 | 30/30 · 13.9 · 2 |
| builder | 30/30 · 27.8 · 6 | 30/30 · 27.8 · 6 |
| bold | 30/30 · 9.8 · 2 | 30/30 · 9.8 · 2 |
| rush | 7/30 · 185.5 · 5164 | 7/30 · 185.5 · 5164 |

**Known wrong.** A shaft's two doorways meet at the centre. Crossing that four-step cell costs no horizontal distance. Kept for director review.

**Assumed by the builder.** The additional path measurement is for player ticks between rooms without a partial climb at either end. The earlier last-rung case remains intact.

### Part two

The passing gate was committed in `65a3923` before starting the editor. `041ab55` implements NOTE items 6–18 and FIX-1 item 4. See [the workbench results and builder assumptions](NOTE.md#part-two) for the full account.

- Final `npm test` passed 508/508 in 36 files. Both builds passed, including a scan of the disabled build. The complete Chrome suite passed 24/24 with 866 captures and zero warnings or console errors. All ten requested views were read at all three sizes. A separate private-drop fight and reload kept the normal save byte-identical.
- No change to the six player lines or the earlier census rows. Placed 2,919 of 2,922 groups, 2,802 of 2,802 finds and 3,218 of 3,218 supplies. P1.13 custom enemy shares matched in all 5,193 rooms on seeds 1–200. No change to shaft geometry, player policy, simulation limits or game values.
- The shaft crossing remains for director review. Human play and acceptance are pending.

The extra `npm run docs:check` failed on the Windows checkout only. CRLF made unchanged STATUS 4,112 bytes and DECISIONS 12,321 bytes, over their 4,096 and 12,288 byte caps. The same command passed on the `041ab55` export with Git's LF bytes (4,068 and 12,265). Neither protected file was edited.

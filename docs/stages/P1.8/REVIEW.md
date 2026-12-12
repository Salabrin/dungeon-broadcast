# P1.8 reviewed (planner, 2026-12-12, at `2bbffc6`)

Branch `stage/p1.8-floor-generator`, on top of P1.7 at `87a28b8`. The builder's own account is in the stage note on the branch, with [FLOORS.md](https://github.com/Salabrin/dungeon-broadcast/blob/stage/p1.8-floor-generator/docs/stages/P1.8/FLOORS.md) and [BOT.md](https://github.com/Salabrin/dungeon-broadcast/blob/stage/p1.8-floor-generator/docs/stages/P1.8/BOT.md).

## Checked here

- `npm run build`: clean, footer `2bbffc6 (2026-12-12 18:29 UTC)`.
- `npm run shot` on the software renderer: 18 of 18 suites, 403 pictures, 0 errors, 72 readback notices (the known four a suite). Read by eye: the 40 new pictures' desktop set and the two whole-floor fits.
- `npm test`: 307 of 310. Red: the three progress tests (`sim.test.ts`, `senses.test.ts`, `walls.test.ts`), as reported.
- `bot 30`: line for line the builder's "After" block.
- `npm run sheet`: twelve floors with every room named, read against board 20.

## Findings

1. **The generator does what he asked for.** Twelve floors, twelve different buildings: long and low, deep, blocks, warrens; halls, lofts, shafts, stairs, ladders up a wall. Two hundred seeds all valid, 1.09 tries a floor, 18 floors made again, the fallback kind never forced, no blacklisted pair joined. Every odds number left the generator's code for a table; step 1 reproduced P1.7's floors and bot run exactly before the old generator was replaced.
2. **The census works as the balancing tool.** One page shows it: a plain room is 9.8 of 26 rooms, a dining hall is on 40% of floors and a great hall on 28%, kitchen beside dining hall happens on 12% of floors. It also shows the floors are very upright: 10.1 hatches with ladders against 7.8 doorways a floor, where the sketch had 8 against 11.
3. **Enemy levels climb too fast, and that is the planner's rule** (assumption 9: a level for every 8 steps walked, at today's rate). Climbs and detours count as steps, so a gate 237 steps away sits behind level 8 rooms that she meets at level 2. Careful fails 2 floors of 30 and averages 26.7 knock-outs a floor, against 0.3. She reaches the gate at level 3 to 6 against a level 8 gatekeeper; before, at 5 or 6 against level 7.
4. **Counted here, a rule that holds.** A room's level by its share of the way to the gate, so every floor climbs the same number of levels however long it is. With the gate at today's level 7 bold still fails 2 floors: the floor offers 30% less experience than today (14 groups against 19) and she arrives a level short. With the climb one level shorter (gate at 6) every policy finishes 30 of 30 with almost no knock-outs, and the three red tests pass. The figures are in [FIX-1](FIX-1.md).
5. **Less to fight, as expected.** 14.8 groups and 636 experience a floor against 19.3 and 699. The budget he picked is the stage after this one; finding 4 is the bridge until then.
6. **For his eye when he plays** (the builder's notes, seen in the pictures here where marked): room kinds share stand-in art, so a dining hall looks like a bunk room (seen); low rooms squeeze their props (seen); props sometimes sit on a flight of stairs; a long floor is small at the far zoom on a phone; the exhaustion badge can take a phone tap meant for a ladder; two figures overlap at the head of a climb.

## Verdict

Not built yet: three tests are red, from the planner's level rule. Playable now on the play link; some floors are much too hard past their middle until [FIX-1](FIX-1.md) is in.

## Fix round 1, reviewed (2026-12-12, at `ac2f88b`)

One commit of code (`81f7524`): enemy levels by the share of the walk to the gate with `gateDepth` 11, a touch on a ladder passing through the exhaustion badge, two more census lines. Then the note and bot report. Checked here: build clean, footer `ac2f88b (2026-12-12 19:34 UTC)`; 310 of 310 tests; `bot 30` line for line the builder's "After" block and the planner's own trial; the P1.8 capture suite passes with the ladder tap made by a real touch. No full capture run, as the fix note said. Published to the play link.

Every policy but rush finishes 30 of 30. Careful: 12.3 minutes a floor, no knock-outs, at the gate at level 3 to 5 against a level 6 gatekeeper. Rush finishes 1 of 30. For Gilad's eye: with no knock-outs at all it may now be too gentle; the stage that sets what a floor is worth settles that. Finding 6 above still stands.

**Verdict: built.** Not played by Gilad yet.

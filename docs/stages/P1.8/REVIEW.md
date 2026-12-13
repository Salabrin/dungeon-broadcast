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

## Fix rounds 2 and 3, reviewed together (2026-12-13, at `5cd1169`)

Round 2 ([FIX-2](FIX-2.md), code in `1f72dfa` and `1953c74`) and round 3 ([FIX-3](FIX-3.md), code in `114e24d`), from his [play notes](PLAY-1.md) and his pick "A. One die over Mara". Checked here: build clean, footer `5cd1169 (2026-12-12 22:58 UTC)`; `SHOT_SOFTWARE=1 npm run shot` 20 of 20 suites, 443 pictures, no errors; 326 of 326 tests; `npm run bot 30` identical, line for line, to the builder's "After FIX-3" block. Published to the play link.

What the pictures and the code show:

- **Nobody appears without walking.** Opening a door or hatch onto enemies leaves Mara where she stands; every living enemy inside shows "!" and walks to her (`opened-onto-slime`, `reached-at-door`, `opened-from-above`). A noticed peep no longer pulls her in; the enemy gets the first blow when it reaches her.
- **Enemies walk the building.** One route-finder for her and for them; a patrol is drawn on the stairs and on the ladder under a hatch (`patrol-stairs`, `patrol-hatch`). A property test checks every enemy on 30 floors for ten minutes.
- **No warning from an enemy she cannot see** (`unseen-no-eye`, `unseen-no-chase-mark`).
- **One hunch roll.** A die over her head, then a green tick with "7 of 10 read" or a red cross with "Nothing stands out", then rings on the containers she read; a log line either way. Containers read at skills 0 to 3: 25.7, 41.1, 56.7 and 72.5%, as intended.

Numbers: every policy but rush finishes 30 of 30. Careful takes 13.0 minutes a floor (12.3 before round 2) with no knock-outs. Rush finishes 9 of 30 (1 before): enemies that must walk to her give a runner more room.

Two faults, both the planner's:

1. **When the roll happens.** FIX-3 said "when Mara first enters a room". Before, the hunch came when a room was cleared: on entry if empty, after the fight if not. The planner wrote "enters" without checking the code, so the die now also tumbles as she walks into a fight. Put to Gilad as a card.
2. **The pace of intuition.** With 5 hunches a level, 26, 8 and 1 of 30 careful floors reach levels 1, 2 and 3, against 30, 14 and 2 before this round. The planner's count of 27, 15 and 4 was taken before round 2 changed how floors play out. Counted at this tip: with 4 a level it is 28, 22 and 9, which is the pace intuition had before the dice came in (29, 20 and 9, P1.6 review). The planner will ask for 4 with the answer to the card.

For Gilad's eye, from the builder: waiting at the head of a long ladder is very safe, since a climber can be struck and cannot strike back; figures overlap at the head of a ladder; on a phone at the near zoom part of the ripple is off screen; the first container can be crowded by Mara and a dropped item.

**Verdict: built.** Played by Gilad once before these rounds; not accepted.

## Fix round 4, reviewed (2026-12-13, at `42eca70`)

[FIX-4](FIX-4.md) in his words: the roll is for what is visible and in range, whatever the fight, and one roll and one die for everything that comes into range within about a second. One commit of code (`3499bd1`), then pictures and the note.

Checked here: build clean, footer `42eca70 (2026-12-13 07:55 UTC)`; full capture run on the software renderer, 20 of 20 suites, 481 pictures, 0 errors; 393 of 393 tests, 25 files; `bot 30` line for line the builder's "After at `3499bd1`" block. Save version 16. Read by eye: the doorway, fight, long hall and second-die pictures at desktop size.

- **Built as written.** A container is judged when it is on her line of sight and within 16 steps (`scanHunches`, on every step, rung, opening and change of gear), through an open door or hatch, fight or not. Everything that arrives within `RULES.hunchWindow` (1 s) shares one d20, one plate ("4 of 4 read") and one log line; what arrives while a die is showing waits for the next die. Each container keeps the number it had in round 3, so which die sees it does not change what it takes to read it.
- **Seen in the pictures:** from a doorway she reads four containers in a dark room she has not entered, and their marks show there; a die rolls and reads during a fight with a slime; in a long hall the near containers get one die and the far ones a second as she walks.
- **Numbers (the builder's count on careful, 30 floors; not recounted here):** 18.1 dice a floor and 3.85 containers a die (14 at most), against the planner's trial of 16.4 and 4.3; 248 of 543 dice read something. Floors reaching intuition 1, 2, 3: 30, 23, 11 (round 3: 26, 8, 1; before any die: 29, 20, 9). Time, finishes and knock-outs are unchanged for every policy.
- **The builder's choices:** things arriving together are taken in room then container order; a container already in a batch stays in it if a door shuts before the roll; with reduced motion the verdict and marks appear together when the window closes.
- **For his eye:** on a phone at the far zoom the "Open door" label touches the die's lower edge; a slime can stand over a container's glint; on a phone at the near zoom far marks fall outside the screen. The planner's four readings in FIX-4 (a 1 s window with the die tumbling for it, one die at a time, 16 steps, practice once a batch and 4 a level) are still his to overrule.
- **Not on the play link by itself.** The play link shows P1.9, which was cut before this round. A trial merge here has one conflict, the save line in `src/main.ts`. The P1.9 conversation merges this branch; the merged build is published after its checks.

Verdict: built. Played by Gilad once, before rounds 2 to 4; not accepted.

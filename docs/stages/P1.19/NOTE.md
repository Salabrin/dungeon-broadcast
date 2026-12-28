# P1.19: The proving floor (walking and bodies)

For a NEW builder conversation. Branch `stage/p1.19-proving-floor`, cut from `main`. P0 to P1.18 are accepted and on main.

## Fun question

On one floor built from areas with a purpose, does moving feel like bodies in a place: no stutter, no blink through a doorway, nobody jumping, nobody standing inside anybody?

## His words

Play notes of 2026-12-28 ([PLAY-1](../P1.18/PLAY-1.md)): "Movement isn't smooth. Feels like there's a lot of stuttering and teleporting"; "when you walk into a room you get teleported inside instead of walking through the door"; "I don't want node based, stilted movement, stacking items and enemies, etc. I want physical behavior." On scale and construction ([DECISIONS](../../DECISIONS.md), same day): "imagine chambers, not rooms"; "mix and match": barracks with "a bunch of smaller room", "bigger halls where clans live", "a boss room that has a size that corresponds to the boss and a gimmick". His picks: "Friends pass, foes block", and "One hand-built floor first". Research, the model and the mock: [RESEARCH-2026-12-28-space](../../reference/RESEARCH-2026-12-28-space.md).

## Today, checked against the code on main (the game at `ce090bb`)

- A place is a room and a whole step: `hero.at`, `hero.step`, with `hero.stride` for the part of a step under way (`src/sim/positions.ts`, the walk in `tick()` in `src/sim/game.ts`). A room has one floor. Routes run from room to room (`distances` in `src/sim/geometry.ts`).
- The rules move every `RULES.step` (0.1 s). The scene draws her where the last tick left her, so her drawn place changes ten times a second.
- A doorway has no length in the rules: `nextStride` gives a door `units: climb(r,next)`, which is 0, while the scene draws a wall there. She crosses it in one step's time.
- An enemy's place is a whole step (`Foe.step`). Entering a room puts every member on one step (`f.step=edgeStep(...)` in `moveGroups`, `src/sim/living.ts`); `placeGroup` puts a group at the room's middle when a floor starts and after a lost fight. On 200 floors, 1049 of 1201 pairs start on one step.
- The scene invents places the rules do not hold: `standingPlaces`, the `index*9` offsets and the walk-in glide in `src/view/FloorScene.ts`.
- Sizes: a step is 30.75 px. Mara is drawn about 0.85 steps wide and 1.95 tall. A storey is 5.4 steps. Rooms are 4 to 24 steps wide.

All of that stays as it is in this stage. The old floor cannot hold a chamber (one space with many floors, stairs and bridges inside it), so the new model is built beside it and proven on one fixed floor.

## Scope

1. **A second model of space in `src/sim`, beside the old one**, with its own state, its own `issue()` and `advance()` of the same shape, exact replay from a seed, and no browser, Phaser or `Math.random`.
   - A floor is data: **spaces** (each belongs to a named **area**), **surfaces** to stand on (a space's floor, a platform, a bridge, a ledge), **ways** between surfaces (a doorway through a wall, stairs, a ladder, a hatch), and solid walls and floors. Lengths are in steps and need not be whole.
   - A **place** is any point on a surface or a way. A **body** is a place, a width, a height and a facing.
   - A doorway is as long as its wall is thick and as wide as one body.
   - Time advances in fixed ticks. Keep `RULES.step` unless the model needs a finer one; say which and why.
2. **The proving floor**, one data file, about 244 steps long and 20 tall, laid out like "A floor of areas" in the [mock](../../reference/mocks/space/index.html) (the last branch of `makeWorld`; there one "level" is 2.7 steps, half of today's storey):
   - a way in and a way out (12 by 2.7 each);
   - **barracks**: 15 rooms of 11 by 2.7 on three levels, doorways between neighbours, five ladders through hatches;
   - **a clan hall**: 70 by 10.8, two tiers at each end with stairs and ladders, a bridge 50 long under the roof;
   - **warrens**: two tunnels 2.7 tall under the barracks and the hall, reached by two hatches, opening into the boss arena;
   - **a boss chamber**: 90 by 19.5, a ledge at each end, an arena 3.3 below them, a gallery over it reached by ladders, and one brute 5 wide and 6 tall on a chain that lets it go 20 steps from the arena's middle.
   The numbers are a start. The file must be easy for the planner to change.
3. **Mara walks freely.** A press on any place she can reach sends her there at today's walking speed (`RULES.steps` in `RULES.walkTime`), along floors, through doorways, up and down stairs and ladders, by the shortest way. A new order takes over from exactly where she is.
4. **Enemies are bodies that live there**, about 36 of them, as in the mock: groups that stand (side by side, each on its own place), groups that walk a round in file and pause at its ends, bats that circle in the air, the brute pacing on its chain. Use today's kinds and looks; the brute is a today's look drawn large. They do not notice, chase or fight in this stage.
5. **Nothing stands inside anything.** Mara and an enemy never overlap: each stops at the other. A walking group stopped by her waits, then turns round. Enemies may pass through each other while walking, never come to rest overlapping, and go through a doorway one at a time. Put a few loose items and crates on the floor: they lie side by side, never on one spot.
6. **The scene draws only what the rules hold**, on every frame, placed between the last two ticks. No offsets or glides of its own. The whole floor is shown (no fog yet). Camera, zoom, drag, the keys of P1.18 and the speed control work as in the game. Hovering a space names its area.
7. **Getting there**: a "Proving floor" button beside Dev, and `#proving` in the address, in workbench builds only. It never touches his saved game; leaving it returns to that game as it was.

## Out of scope

Sight, fog, noticing, chasing (next stage). Fights, health, stamina, costs. Searching, containers, camp, loot, the pack, gifts, viewers. Doors that shut or lock, holes, the pickaxe. The generator, and the workbench editing this floor. Saving a proving run. New art or sound. Any change to the old floor's rules, and the small findings of the P1.15 to P1.18 reviews.

## Checks

- Tests on the new model: a route exists from the way in to a place in every area; her speed is the same on every tick of a walk that crosses a floor, a doorway, stairs and a ladder (a ladder may have its own steady speed); a doorway takes its wall's thickness to cross; the same seed and orders give the same state; a new order mid-walk starts from her exact place.
- A scripted walk over the whole floor, ten minutes of floor time, checked on every tick: Mara overlaps no enemy; no two bodies at rest overlap; no two items overlap; the brute is never past its chain; every walking group finishes its round at least twice.
- An automated walker in `tools/` that reaches every area and the way out by orders alone from a fresh start.
- A capture suite with assertions on the drawn frames at 1× and at 4×: while she walks, her drawn place changes on every frame and never by more than one and a half frames of walking, through a doorway, on stairs and on a ladder; the same for every enemy in view. Pictures for the planner: the whole floor, each area close, a group in file, a group standing, Mara stopped at an enemy, the brute beside her.
- The old game is untouched: `npm test`; `npm run bot 30` and `npm run floors` identical line for line to runs made at the start of the branch; a build with `VITE_WORKBENCH=0` holds none of this; the whole `npm run shot`; no console error or warning.

## Assumed by the planner (say if any is wrong)

1. The new model lives beside the old game until it can do what the old floor does; later stages move sight, fights and the rest onto it, then the generator learns areas, then the old floor goes.
2. No fog and no enemy awareness in this stage; they come together in the next one with his cone.
3. Enemies block her with no fight yet, so the floor has a way round each block (the warrens, the gallery).
4. Every doorway is open; doors return with sight.
5. One body width for a doorway; bodies as wide as they are drawn.
6. The proving floor is one row of areas; spreading areas in both directions waits for the generator.
7. It is offered only in workbench builds, like Dev.

## Results

Built 2026-12-28 on `stage/p1.19-proving-floor` from `023f252`. Game commit `1d5d408`, tested footer `Prototype build 1d5d408 (2026-12-28 01:11 UTC)`. Later edits cover capture assertions and handoff only. Planner review, publication and Gilad's play verdict are pending.

- The [floor data](../../../src/sim/provingFloor.ts) defines 243.8 by 19.5 steps, 21 spaces in six named areas, 18 open doors, seven hatches, 13 ladders, four stairs, 37 enemies and eight objects. [Routes](../../../src/sim/provingPaths.ts) and [simulation](../../../src/sim/proving.ts) live beside the old game. [Walker](../../../tools/proving.ts) and [capture](../../../tools/shot-proving.mjs) are opt-in.
- Try Proving floor beside Dev or `#proving`. Home fits the floor. Press the left tiers in the hall, then a tunnel, then the brute. To pass it, take the stairs back to the left ledge and cross the gallery. Back to game or Escape returns to the suspended game.

**Reversible choices.** All seven planner assumptions held.

- Keep 0.1 s ticks. Spending the remaining distance through each junction and drawing by time along that tick's path preserves speed and corners. All ways including ladders use 8/3 steps per second. Project presses to the nearest walkable point, split at landings and both exact feet, minimise length around current bodies, or approach the block if there is no clear route. A new block ends the order. Press again when clear.
- Use the sketch's 0.6 walls, 2.2 high openings, 1.1 hatch cuts, one lane, half a body of clearance at blind ends, and step coordinates from the entrance sill. Fit each existing shape to its box. Mara wears the blue boilersuit (0.85 × 1.95), guards use armour (0.85 × 1.6), the enlarged gatekeeper is the brute. Squatters are 0.65 × 1.15, rats 1.3 × 0.52, slimes 1.25 × 0.82 and bats 1.1 × 0.44. Four crates, two bottles, a cleaver and a shield use passable 0.85 squares.
- Reposition residents to keep a route without fighting. Barracks guards walk the middle level, rats patrol west of the hatch, the gallery watch walks below the far ledge. Two bats circle above the gallery. Friends can pass. Separate beats and resting places prevent piles on this layout. Standing gaps are 0.3, files have 1.6 between centres. Patrols start at the left limit, walk at 1 step/s (brute 2), wait 1 s at ends or contact and turn together. Bats fly at 2.5 with seeded phases. The chain limits the brute's centre.
- Use seed 13, an isolated full-window canvas and the existing shapes, speed buttons, wheel and keyboard conventions. V frees the camera, Home fits, arrows and WASD pan. F has no fog to toggle. Hover names the area in the footer. The whole view also labels areas. The button keeps the current address. No run survives leaving.

**Checks.** Logs and local evidence under `artifacts/p119/` and `artifacts/shots/`, excluded from Git.

- Baseline 570/570 in 41 files, final 575/575 in 42. An earlier unintended filter hit the existing workbench probe timeout. Clean runs used three and two workers respectively with unchanged assertions and timeouts.
- Nine orders from spawn through all six areas to the exit by tick 1569. All 6,000 ticks checked over ten minutes, zero violations. Completed rounds in data order 7, 42, 8, 20, 14, 18. Extra eight-seed check with 743 orders, 48,000 ticks and 144,000 intermediate samples found no overlaps. Early tests caught a low bat orbit and a guard obstructing a hatch. Raised the orbits and verified stopping and reissuing at that hatch.
- Bot 30 and census logs matched byte for byte and in order. Bot 215 lines, 158/180 finishes (30/30 each except Rush 8/30). Census 198 lines over 200 seeds, 18 rebuilds, zero emergency floors.
- Both builds passed. No proving markers in the disabled HTML, CSS or JS. In Chrome the disabled build ignored the hash. The enabled build made zero save writes through play and reload with a sentinel. Return restored the original paused state and save exactly.
- Capture tools through `7471f25`. All 29 suites passed, 979 PNGs, all clocks 1.00×, zero console errors, warnings or readback diagnostics. See `artifacts/p119/shots.csv`. At 1× and 4× the canvas checks covered all 38 figures over 5,745 and 1,433 frame intervals. Mara moved on 5,731 and 1,431, including 199/49 through doors, 367/91 on stairs and 151/39 on ladders. All 16 moving figures observed at both rates. Zero still frames during motion, largest moves 1.0071 and 1.0006 frames of travel. All six hover names checked.
- Inspected all 12 PNGs in `artifacts/shots/p119-proving-2026-12-28T01-28-41-818Z/` plus both normal headers. The file spans a doorway, the idle pair is separated, Mara touches the squatter and brute at their edges. Widened the boss picture after the first crop cut the brute off. The new button fits beside Dev at 1440 and 390 px.
- Docs check passed for all seven live files and their links on a clean LF export of the index. The unchanged ROADMAP is 8,180 bytes there. Windows CRLF adds 34 bytes and fails the 8,192-byte cap locally. No cap or roadmap edit.

**Known limits.** Figures are tiny at whole-floor scale. Zoom in to judge contact. On a narrow phone at close zoom, centring Mara can crop the far side of the brute. Drawing trails the simulation by one tick. The authored patrol routes have separate resting ranges, so this floor does not exercise two patrols passing each other. No known unmet brief line. Movement feel awaits Gilad's verdict.

**Verdict** (Gilad, 2026-12-28, after playing `1acc3d8`): "Seems OK for now, we can keep going and I'll give further notes on this when we fold the other fixes in as well". Merged to main (`1178d54`) as the base for the sight stage; his further notes are to come. His three notes on the old floor are in [PLAY-1](PLAY-1.md).

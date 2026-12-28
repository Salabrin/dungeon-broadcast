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

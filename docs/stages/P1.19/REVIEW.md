# P1.19 review (planner, 2026-12-28)

Branch `stage/p1.19-proving-floor` at `1acc3d8` (the rules `e96a58f`, drawing between ticks `1d5d408`, captures `05526ad` and `7471f25`, results `1acc3d8`), cut from main at `023f252`. Reviewed as built. The director played it the same day ("Seems OK for now, we can keep going and I'll give further notes on this when we fold the other fixes in as well") and it is merged into main (`1178d54`), where the merge commit says what meeting UI.1 needed.

## Verdict

Built to the [brief](NOTE.md). A second model of space sits beside the old game in `src/sim` (`proving.ts`, `provingPaths.ts`, `provingFloor.ts`): a place is a point on a line, a body has a width and a height, and the floor is one data file of 21 spaces in six areas. Mara walks by presses at one steady speed along floors, through doorways as long as their wall, up stairs and ladders, and stops at an enemy's edge. Thirty-seven enemies stand side by side, walk rounds in file, circle in the air or pace on a chain, and stop at her. The scene asks the rules where each body is on every frame and adds nothing of its own. The old game's rules did not move.

His two complaints this stage is for, stutter and stacking, are gone on this floor by measurement. Whether it feels right is his to say after playing.

## What was checked, and how

- `npm run build` clean. `npm test` 575 of 575 in 42 files (570 before; the five new ones are the model's).
- `npm run bot 30` and `npm run floors`, my own runs: identical to the P1.18 results kept by the planner (211 and 194 lines).
- `tools/proving.ts`: nine orders reach all six areas and the way out by tick 1569; every walking group finishes its round at least seven times in ten minutes.
- A build with `VITE_WORKBENCH=0` holds none of it: no word, style or rule of the proving floor in the three files.
- Full `npm run shot`: 28 of 29 suites pass here, 970 pictures. The proving floor's own suite passes: 2320 and 580 frame intervals at 1× and 4×, every moving body at most 1.0006 frames of travel, both clocks exact. The one failure is `p118-watch` at "same paused picture", the failure this machine had before the stage ([P1.18 review](../P1.18/REVIEW.md), finding 1); the builder's machine passed all 29.
- Code read against the brief, line by line of its scope.
- **By real presses on the built game**, 1440 by 900, with a probe of my own that finds Mara's drawn pixels on every frame after the game has painted (kept with the planner, not in the repository):
  - 1×, from the way in to the second tier of the hall (103 steps: floor, six doorways, stairs, a platform, a ladder): 2307 frame intervals, she moved on every one, between 0.70 and 1.45 frames of walking each, and her pixels were never more than 0.8 of a pixel from where the rules put her;
  - 4×, down a hatch, along the tunnel, across the arena, up the stairs, over the gallery and out: 1288 intervals, the same, at most 1.21 frames of walking;
  - new orders in the middle of a walk, on a ladder and on a platform: she turns from where she is, no jump;
  - on no frame of about 6200 did her drawn box overlap an enemy's;
  - walking into the file on the hall floor: she stops at its edge, "Blocked" shows, the file waits a second and turns back;
  - the brute walks up to her in the arena, stops with no gap and no overlap, and turns;
  - "Back to game" and Escape leave; her saved game and the paused old game are the same text before and after; nothing is saved from inside; `#proving` opens it;
  - no console error or warning.

Not checked by the planner: touch gestures, and frame pacing on a real graphics card (this machine draws in software at a steady 60).

## Findings

1. **With a walking file in her way she takes a long way round instead of waiting.** Pressed from the hall's door to the hatch 34 steps along the hall floor while three squatters walk between: she turns back, goes down through the barracks into the tunnel and comes up from below, 100 to 106 steps. The rule is "the shortest way that is clear at the press", and a file that will have moved in three seconds counts as a wall. It will matter less once contact starts a fight, but the next brief should say what she does about a body in her way.
2. **Nothing in the rules stops two enemies coming to rest on each other.** The brief asked for it (scope 5). On this floor it holds because every round was placed clear of every other group, and the builder says so. No two enemies ever pass each other here either, so "friends pass" is not shown. The rule is owed in the next stage, before anybody chases.
3. **A file she blocks bounces off her for ever**: wait a second, walk to the far end, come back, stop at her again. Right for a stage with no noticing; it goes with sight.
4. **A press in open air goes to the nearest thing she can stand on**, which in the tall hall can be the bridge under the roof rather than the floor below the pointer.
5. On a phone the eight header buttons take three rows and are 32 pixels high. Same as the game's own top bar; it belongs to the player screen work.

## For his eye

- The brute is the gatekeeper's look made large, a blue box with a yellow mark. Stand-in.
- At the whole floor the floor is a thin strip and figures are a few pixels; zoom in to judge contact.
- Rooms in the barracks are one level high (2.7 steps), less than half of today's storey, with Mara at 1.95.

## What the next brief takes from this

The rule for enemies against enemies (finding 2), what she does about a body in her way (finding 1), and the two branches' meeting point: `stage/ui.1-frame` removed the page-wide header and footer styles this floor's window leans on, and the two clash in `src/dev/workbench.css` and `tools/shot.mjs`. Whichever merges second carries that.

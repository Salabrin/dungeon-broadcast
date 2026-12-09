# P1.3: One building, cut open

Fun question: with nothing in the rules changed, does the floor read as one place? At a glance: which rooms touch, where the ways through are, what is in the way, and which wall she broke herself.

Drawing only. `src/sim` changes by one display field (item 6). The full `npm run bot 30` output must be identical to `07c3f14`.

The look to match is on the mock canvas, copied into the repository: [Floor](../../reference/mocks/map-readability/Floor.dc.html) (board 14b), [Doors2](../../reference/mocks/map-readability/Doors2.dc.html) row B, [Ladders2](../../reference/mocks/map-readability/Ladders2.dc.html) card A, [Breaking2](../../reference/mocks/map-readability/Breaking2.dc.html). Shapes, proportions and colours are in `floor.mjs` and `look.mjs` beside them. The mocks show intent; where they and this note differ, this note wins. All art stays stand-in.

## Scope

1. **Stone, not darkness.** The gap between rooms becomes stone: a wall between neighbours on a storey, a slab between storeys, one mass with masonry courses that also fills everything outside the rooms. Each known room is cut out of it and has a lighter rim, the cut face. Unknown rooms stay solid stone, as today. The gap may grow a few pixels if the wall needs it; every marker and measured position must follow.
2. **Lit and dim.** A cleared room is lit; a room seen or detected but not cleared is clearly dimmer, furniture included. Today's four knowledge states keep their meaning.
3. **Doorways are arches.** An arched hole through the wall with a stone frame replaces the door block. Light from a cleared room spills onto the floor of an uncleared neighbour. The click target and the marker stay where they are.
4. **What stands in an arch.** A barricade is boards across the arch with a brace on her side. Under attack the boards jolt, splinters fly and a mark shows above it, for as long as the attack lasts. Rubble is a pile sitting in the arch. A secret passage keeps its own colour on the frame.
5. **Hatch and ladder.** A way between storeys is a hole in the slab with its lid thrown back and the ladder standing inside the lower room, at today's position. Barricaded, the hatch is boarded over. Rubble sits on the hatch.
6. **Breaking through shows on the stone.** A cracked wall or slab carries its crack on the stone itself. While she works the crack widens in three steps with the job's progress and chips fall. At the end: one burst (flash, flying blocks, dust, about 300 ms, a shake of at most 4 px; with reduced motion only a fade). Afterwards the opening is ragged, with a small pile at its foot, for the rest of the floor: a wall she broke never looks like a built arch. For that the edge needs one mark saying it was broken through, set where the knock-through completes; it changes no outcome. Older saves load without it and show an arch.

## Out of scope

Rooms of different sizes, stairs, shafts, doors that shut, tap to move, ranges, anything about fights, the drop through a hole and building a way down (all decided in direction, each a later stage). The far view (board 18). Loot that pops, the exhausted look and the viewer popout (boards 11 to 13, a display stage). New furniture. Any tuning.

## Depends on decisions

[DECISIONS](../../DECISIONS.md), 2026-12-09: "I like this direction" on board 14b and "Let's go with the suggested" on 15b to 17b. Planner assumptions for this stage: the action marker and its countdown stay on a knock-through, as P0.8 left them; a broken floor still gets its ladder at once, as the rules do today; the three steps of the crack follow elapsed job time.

## Checks

- Tests: the broken mark is set by a knock-through of a cracked wall and of a plain wall, and by nothing else; a save without it loads. All existing tests pass.
- `npm run bot 30`: identical to `07c3f14`, every line.
- `npm run shot`, every suite, PNGs read. The measured marker checks still pass after any change to the gap. New suite for this stage: a stretch with lit, dim, detected and unknown rooms; an arch with spill; a barricade at rest and under attack; rubble in an arch; an open hatch with its ladder; a boarded hatch; a cracked wall, the three steps of the work, the burst, the ragged hole after; the same for a slab; phone width. Put three of them beside the matching mock in the stage note. Zero console errors, clock 1.00×.
- Draw the stone once, not every frame, and report the frame time at full zoom-out before and after.

## Deliver

Branch `stage/p1.3-cut-open`, from `origin/main` if STATUS there says P1.1 is accepted, otherwise from `origin/stage/p1.1-gifts`. Push, fill in the part below, and report. Do not merge, do not open a pull request, and do not edit STATUS or DECISIONS; list what you had to choose under "Assumed".

---
## Built

Game commit `452c322` on `stage/p1.3-cut-open`, based on `10381f6` from main. The tested footer reads `Prototype build 452c322 (2026-12-09 15:40 UTC)`.

For play review, follow a doorway from a cleared room into a dim one, then use a pickaxe and compare the opening with a built arch. Zoom out once both are on screen. [Local play build](http://127.0.0.1:4181/)

### Results

- 183 tests passed across 12 files. Coverage includes cracked and plain knock-throughs, interrupted work, rubble clearance, building, removal, a hunter breaching boards and a passage found by searching. A browser capture reloaded a version 11 floor with the new field absent and showed its ordinary arch. Typecheck, production build and document checks passed.
- The complete output of `npm run bot 30` was byte-identical to a fresh run on `07c3f14`, including the npm header. Both files were 1,891 bytes with SHA-256 `33bb0d1b55695f80f876cac4af77bba3b4c1ec70052d24faf2823721c19c1e09`.
- All five capture suites passed. Reviewed 173 PNGs, comprising 66 earlier regression captures, 24 actions, 8 viewers, 51 gifts and 24 cutaway captures. Zero console errors. All five clocks measured 1.00×. Largest measured marker-centre error was 0.021 CSS px.
- Mean frame interval at full zoom-out was 5.715 ms before and 5.715 ms after. The 95th percentile was 5.8 ms in both. Each build ran in headless Chrome at 1440 × 900 with seed 7, the same revealed floor, paused simulation, zoom 0.3235 and 180 frame intervals after warm-up. The masonry uses one repeated two-course texture, drawn once at scene creation.
- The new suite covers four knowledge states, light spill, barricades at rest and under attack, rubble, the secret frame, open and boarded hatches, both orientations of the three-step break, the burst and remaining hole, reduced motion and a 390 px phone. The downward cracked slab uses a prepared vertical pair. Both breaks run through the normal work order and completion path.

The left side of each comparison is the repository mock. The right side is a crop from the stamped game.

![An arch between a cleared room and a dim room, with light crossing its threshold](arch.png)

![An open hatch with the lid raised and the ladder continuing through the room below](hatch.png)

![A completed wall knock-through with irregular stone and a pile at its foot](hole.png)

### Assumed

- The original 16 px gap leaves enough stone for the cut faces. Room centres, ladder columns, walking positions and marker geometry stay at their existing coordinates.
- The work steps use equal thirds of elapsed job time. The finish lasts 300 ms with at most 3.5 CSS px of horizontal shake. Reduced motion shows a stationary fade. A broken slab gets its ladder immediately.
- The brace stays on Mara's construction side during play. Saves carry no construction side, so a restored brace faces away from a known attacker or toward Mara's side of the map. Only the broken-through mark is persisted.

### Known wrong

At full-floor zoom the small pile at a broken opening can blend into a ladder or action marker. The ragged outline reads more clearly close up. Mara also works from her existing standing position and can appear well away from the crack.

Verdict: accepted by Gilad on 2026-12-09 after fix round 1 at `e9816a0` ("1.3 is approved").

### Fix round 1

The tested game footer is `Prototype build dc16818 (2026-12-09 17:06 UTC)`. For review, look at the strip of floor between the hatch and the arch in all three states below. The wall debris now lands on the far side of the opening from the ladder. The two restored P1.1 loot positions are 211 and 19 map units from the left ends of their respective rooms. Containers draw in front of the frame. One masonry background continues behind the map and the viewer chip on desktop and at 390 px.

![Three hatch states beside the same arch, a broken wall beside a ladder, and finds on both sides of a doorway](fix-1-openings.png)

#### What the floor costs

On the pre-fix build `589ee19` at full zoom-out, a frame took 23.88 ms. Hiding only the stone tile brought that to 17.31 ms. Hiding only the opening sprites brought it to 21.75 ms, and hiding both brought it to 15.10 ms. The stone tile cost the most. The viewer rail and transparent map now share one tiled CSS background. Each opening uses a texture cropped to its shape.

| Paused view | Baseline `07c3f14` | Fixed `dc16818` | Change |
| --- | ---: | ---: | ---: |
| Start | 19.20 ms | 17.42 ms | 9.3% faster |
| Full zoom-out | 16.10 ms | 13.07 ms | 18.8% faster |

Both builds ran on the same machine in headless Chrome at 1440 × 900 with SwiftShader, vsync and the frame cap disabled. [The benchmark](../../../tools/bench-floor.mjs) pauses seed 7 with all unsealed rooms revealed and fixes the map canvas at 1140 × 618 so both cameras have the same origin and zoom. Each view warms up for 30 frames, then measures 120 frame intervals with a one-pixel WebGL readback per frame to wait for rendering. The table gives the means across three interleaved runs per build. The earlier 5.715 ms result measured display pacing and is superseded by this comparison.

#### Checks

- All 183 tests passed in 12 files. Typecheck and production build passed. The complete `npm run bot 30` output matched a fresh run on `07c3f14` byte for byte, including the npm header (1,891 bytes). The fix changes no files in `src/sim`.
- All five capture suites passed under SwiftShader. Reviewed 176 PNGs across earlier regressions (66), actions (24), viewers (8), gifts (51) and cutaway (27). Zero browser console errors. Every clock read 1.00×. Marker checks passed with their original tolerances.
- Each of the three adjacent hatch states has a visible strip of floor before the arch. A six-pixel sample at the centre of that strip retains the exact floor colour within two RGB levels. On desktop and at 390 px the mortar courses continue behind the viewer chip.

**Assumed.** Keep the original ladder column, turn the lid toward the middle of the room, and narrow the stone and wood at the threshold. The shared background moves and scales with the camera. Room, marker and resting coordinates keep the P1.1 geometry.

**Known wrong.** The ring in the right-hand room is drawn whole over a sack and is difficult to distinguish against its colour. At full-floor scale the debris is small. The ladder still covers much of a broken slab's edge, and Mara can work several steps from the crack.

Accepted by Gilad on 2026-12-09 ("1.3 is approved").

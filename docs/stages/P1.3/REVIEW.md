# P1.3: planner review

Reviewed 2026-12-09 at `589ee19` on `stage/p1.3-cut-open` (game code `452c322`, cut from main at `10381f6`). The builder's results and assumptions are in that branch's NOTE.md; this file is kept on main so the builder's branch has one writer.

Re-run by the planner in a fresh worktree: 183 of 183 tests; `npm run bot 30` identical to `07c3f14`, every line; build clean. `npm run shot`: four of five suites pass (122 PNGs, no console errors, clock 1.00×); the gifts suite fails here, see finding 1. On the play link, footer `589ee19 (2026-12-09 15:52 UTC)`.

The rules changed by one optional field, `Edge.brokenThrough`, set where a knock-through completes and read only by the drawing. Tests cover a cracked wall, a plain wall, a hidden passage, and that rubble, boards, dismantling and a hunter's breach never set it.

Read in the pictures: the floor is one mass of coursed stone with rooms cut out of it; cleared rooms are lit and uncleared ones clearly dimmer; arches with a keystone and light spilling into the dimmer neighbour; boards across an arch with a brace, and under attack the jolt, a red mark above and the countdown; rubble sitting in an arch and on a hatch; the secret passage keeping its teal frame; a hatch with its lid thrown back and the ladder in the room below; a boarded hatch; the crack on a wall and on a slab growing in three steps beside the countdown; the ragged hole with its pile afterwards; an older save showing an ordinary arch; phone width. All six items of the brief are built.

## Findings

1. **The floor costs more to draw, and the builder's number does not show it.** In this container (software rendering, 1440 × 900, paused, the same prepared floor) a frame takes 25 to 28 ms on `07c3f14` and 40 to 41 ms here, three runs each. The builder's 5.715 ms before and after is the refresh interval of that machine, so it only says both builds keep up there. Likely causes: the stone tile across the whole floor and one 164 × 244 sprite per opening, most of it empty. The gifts screenshot suite fails here at two timed captures for the same reason; traced frame by frame, the award itself runs as on `07c3f14` (fill 433 ms, hold 483 ms, flight 667 ms). Wanted: openings drawn at their own size, and the cost measured as work per frame, not as the interval between frames.
2. **A dark brown band sits above the stone.** The strip that holds the viewer chip still has the old cave colour, which used to match the map.
3. An arch is wider than the old door block and hides part of the loot lying beside a doorway.
4. A hatch lid lies across the wall to its right, and across an arch when there is one there, because every ladder stands 38 px from the room's right edge.
5. The burst is about 50 px across for 300 ms, smaller than on board 17b. Caught frame by frame: a flash with rays, then dust. Whether it lands is for Gilad's eye.
6. A broken floor looks close to a built hatch without its lid: the ladder covers most of the ragged edge.
7. From the builder, confirmed: at full zoom-out the pile at a broken wall blends into a ladder or a marker beside it, and Mara works from her usual spot, which can be far from the crack. The second goes away with P1.5 (a place in the room).

Builder's assumptions to carry at merge are in the stage note: the 16 px gap kept; crack steps in equal thirds of job time; a 300 ms finish with up to 3.5 px of shake, a still fade under reduced motion; a brace on a reloaded barricade guesses its side.

## Fix round 1, reviewed 2026-12-09

Branch tip `e9816a0` (game `dc16818`), against [FIX-1](FIX-1.md). Checked in a fresh build: 183 of 183 tests; `npm run bot 30` identical to `07c3f14`, every line; build clean; all five screenshot suites pass here, 176 PNGs, no console errors, clock 1.00×. Nothing in `src/sim` changed. On the play link, footer `e9816a0 (2026-12-09 17:24 UTC)`.

All four items are built. Read in the PNGs: an open, a boarded and a rubble-covered hatch each with a strip of floor before the arch, the lid thrown back into the room; the pile at a broken wall on the side away from the ladder; containers, finds and crates whole on both sides of a narrower arch; stone courses running behind the viewer chip on desktop and at 390 px. The stone is now a page background under a transparent canvas, moved and scaled with the camera.

Frame cost, measured by the planner the same way as before (software rendering, 1440 × 900, paused, three runs each, interleaved): 20 to 22 ms a frame here against 27 to 29 ms on `07c3f14`. The redraw is now cheaper than the build it replaced. The gifts suite, which failed on `589ee19` for timing, passes.

Left as they were, by FIX-1: the size of the burst, a broken floor that looks close to a hatch, Mara working away from the crack. New and small: a hatch lid thrown inward can lie behind a container resting at that end of the room.

Verdict: accepted by Gilad on 2026-12-09 after fix round 1 at `e9816a0` ("1.3 is approved"). Carried, none blocking: the burst is small, a broken floor looks close to a hatch, and Mara works away from the crack until P1.5.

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
Built: not yet
Results:
Known wrong:
Verdict: not played yet

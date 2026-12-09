# P1.3 fix round 1: nothing drawn over anything else, and a cheaper floor

For the builder of P1.3, on the same branch (`stage/p1.3-cut-open`). Sources: Gilad's note after playing `589ee19` on 2026-12-09, quoted below, and the planner's [review](REVIEW.md), findings 1 to 4. Drawing only: nothing in `src/sim` changes and every line of `npm run bot 30` stays identical to `07c3f14`.

## 1. A hatch never overlaps a doorway

"Floor hatches sometimes overlap doors."

Every ladder stands 38 px from its room's right edge, so the hatch reaches to 10 px from the wall and its lid, thrown back to the right, lies across the wall and across the arch when that wall has one. Wanted: the hole, its rim, the lid, the boards of a boarded hatch and rubble on a hatch all stay inside their own room, clear of the wall and of any arch, with a visible strip of floor between hatch and arch. The simplest way is a lid thrown back toward the middle of the room; moving the ladder column is allowed only if every marker and measured position follows and the marker checks still pass. The same holds for the pile at a broken wall: it sits on the side away from a ladder when there is one beside it.

## 2. An arch never hides what lies beside it

An arch is 30 px wide across a 16 px wall, so it covers part of a container, a find or a crate resting next to the doorway. Wanted: containers, loot and crates are always drawn whole. Either the arch keeps to the wall and a thin frame, or those things are drawn in front of it; resting spots from P1.1 do not move.

## 3. No band above the stone

The strip above the map that holds the viewer chip still has the old cave colour (`#16120f`) and shows as a dark brown band over the stone, on desktop and phone. Wanted: the stone, courses included, runs to the top of that strip with no seam. Change its background only; do not restructure the chip or the bars, P1.4 is working on them.

## 4. The floor costs what it did

In software rendering (headless Chrome, 1440 × 900, paused, a prepared floor) a frame takes 25 to 28 ms on `07c3f14` and 40 to 41 ms on `589ee19`, three runs each. The 5.715 ms reported for both is the refresh interval of the machine, not the work in a frame. The gifts capture suite fails in that renderer for this reason: its timed captures miss their windows. Likely causes, to confirm before changing anything: one 164 × 244 sprite (a 328 × 488 texture) per opening, most of it empty, and the stone tile across the whole camera area. Wanted:

- Find where the time goes and say so in the note.
- Bring the cost in software rendering back to within 10% of `07c3f14`, measured the same way on one machine: mean time between frames with the frame cap off or under software rendering, the same floor, paused, at the start view and at full zoom-out.
- All five capture suites pass under software rendering.

## Not in this round

The size of the burst, the look of a broken floor, and Mara standing away from the crack (P1.5 gives her a place in the room). Loot that is hard to see against furniture of its own colour belongs to P1.4.

## Checks

- All tests; `npm run bot 30` identical to `07c3f14`; build clean.
- `npm run shot`, every suite, PNGs read. New or retaken: a hatch beside an arch in the same room, open, boarded and with rubble; a broken wall beside a ladder; loot and a container resting by a doorway on each side; the top of the map on desktop and at 390 px. Zero console errors, clock 1.00×, marker checks unchanged.
- The two frame figures from item 4, before and after, with how they were measured.

## Deliver

Push to `stage/p1.3-cut-open`, add a "Fix round 1" part to the Built section of the branch's NOTE.md, and report. Do not merge, do not open a pull request, and do not edit STATUS or DECISIONS; list anything you had to choose under "Assumed".

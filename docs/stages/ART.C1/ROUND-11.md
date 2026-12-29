# ART.C1 round 11: the same rooms, built without the faults

Brief for the builder, EXISTING concept conversation, branch `stage/art.c1-concept` (after `c96ec97`). Output in `art/concept/round11/`. Nothing under `src/`.

## What Gilad said about round 10 (his words, 2026-12-29)

He marked the six new sheets **Love** and both rooms **Fine**. One world: "Closer, but still blue stone behind and orange wood in front". Placement and sense: "Mostly, some things are still wrong". Richness: **"Rich enough; this is the approved look"**. Next: "One more room round first".

> AC1: Better. Some of the background (specifically the arches) look stretched and warpped, there's still some joint issues - for instance the flags, they're anchored half on one plane half on another plane in a way that doesn't work physically and breaks the illusion. The big arch on the left with the bars isn't centred to its arch. There's a break in the wood where the ladder comes up that breaks the timber in a way that doesn't make sense, the disconnected part would just drop. Also why do we need this break? Just have the ladder come all the way up to the top.

> AC2: Same issues as above, here you can see that the smaller portal in the top right section looks warpped and stretched, not centered correctly, and leads from the middle of the wall to a ground floor as if it's walkable and not a window

**Decided by him:** this amount of architecture and detail is the approved look. Do not add or remove richness, and do not change style, palette or finish. This round only mends faults.

## The planner's reading (checked in the pictures and the scripts)

| His note | What I found | Cause |
| --- | --- | --- |
| Arches and the small portal look stretched | The wide rib over the walkway and the squat window in AC2 are the same drawings pulled wider and flatter; their stones change shape | `assemble.mjs` scales a part to the placed width and height separately |
| Flags half on one plane, half on another | The banner rail in AC1 crosses the arch rib: one fixing on the wall, one over the rib | A hung thing checks that it meets a carrier, not that all of it meets the same one |
| The barred arch is not centred | The gate is about 60 px right of the centre of its bay and of the rib above it (it is on the right of the picture; I take "left" as a slip) | Openings are placed by the plan alone, bays by the piers |
| Break in the timber at the ladder | The plan cuts the walkway and the middle floor where each ladder arrives, leaving a short stub beside the gap with nothing under it | The plan has two ladders one step apart; each needs its own gap |
| The AC2 window leads to a floor | The view behind the high window is a passage with a floor | One "far" picture is used behind windows and archways alike |
| Blue stone behind, orange wood in front | Wall areas are 0 to 13% warm, front things 48 to 60% | Hardly any timber is in the wall plane and little stone in front; all stone is one blue, all timber one orange |

Planner's own findings, not his notes; fix them if it costs nothing: the stair comes down across the foot of the gate; the padlock is large enough to look like something to click; in the barracks the narrow doorways read as closed doors and the open hatch lid reads as a crate.

## Scope

**Step 1. Rules as data, before any picture.** Add to `kit.json` and the scripts:

1. **No stretching (rule 15).** A part is placed at one scale for width and height. For a wider span use a part drawn for that span, or build the arch from more stones of the same size. The check fails any part whose two scales differ by more than 2%.
2. **One surface per fixing (rule 2).** Every fixing of a hung or mounted thing lands on the same part of the same plane, and the thing's whole footprint lies on that surface. Banners, lamps, washing lines, racks and shelves all pass this check.
3. **No loose piece (rule 2).** Every piece of a walking surface is carried at both ends or by at least two supports. A gap for a ladder or hatch is framed, and what is left either side is carried.
4. **One run (rule 13).** In the clan hall the two ladders become one ladder on one centre line from the kitchen floor to the top walkway. It passes the middle floor at that floor's end or through a framed hatch, and a person can step off there. Change the concept plan for this and say so in the report. The space thread is told separately.
5. **Bays (rule 13).** Piers divide the wall into bays. An opening, the rib over it and the piers either side share one centre line within 2 px. A thing that cannot be centred moves to another bay or the bay changes.
6. **Views fit the opening (rule 14).** A window shows sky, weather or a far wall, never a floor. Only an archway or doorway at floor level shows a floor going on.
7. **Nothing crosses an opening** (planner's): no stair, ladder or support passes in front of an archway, doorway or window.

**Step 2. Pictures: at most four generations**, sheets as before, in the hand of the twelve existing sheets.

- Arches and ribs drawn for the spans the two rooms need, and the window drawn at its true size.
- Timber for the wall plane (wall plates, lintels over doorways, shutters, beam ends in pockets, a door leaf) and stone for the front (a stone landing or step, stone bench ends), so each material turns up in both planes.
- Variation inside each material, within the approved palette: some stone warmer or sootier near lamps and hearth, some timber old and greyed. No new palette.
- Views for windows.

**Step 3. Rooms.** AD1 the clan hall and AD2 the barracks, same plans except the ladder change, same light script, no repaint. Keep everything he has not faulted where it is.

## Checks

- Joints, plan, placement, typed openings, feet on floors, the detail window (quiet 10 to 35%, busy 40 to 65%, black 10 to 25%, mirror at most 0.6): as in round 10.
- New, each with a marked picture in `checks/`: stretch (rule 1 above), one surface per fixing, no loose piece, bays, views.
- One world: warm share of the wall plane at least 15%, cold share of the front plane at least 30%, wall detail at least a third of the front's, no plane more than 0.10 brighter under the same light.
- The table of all fifteen [room rules](ROOM-RULES.md) against both rooms.
- `npm run docs:check`.

## Report

As before: the pick sheet (`pick-kit3.png`, AD1 and AD2 beside AC1 and AC2), both rooms, every check picture, the figures, the rules table, what still looks wrong. Say for each of his notes above where to look to see it mended.

## Assumed by the planner (not decided by the director)

- Every number here (2%, 2 px, 15%, 30%, four generations).
- That "the big arch on the left with the bars" is the barred gate on the right of AC1.
- That "have the ladder come all the way up to the top" means one continuous ladder in place of two offset ones, and that the concept plan may change for it.
- That putting timber in the wall and stone in front, with variation inside each, closes the colour split without leaving the approved look.
- Rule 7 in Step 1 and the three planner's findings.

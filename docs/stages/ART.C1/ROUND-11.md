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
| Break in the timber at the ladder | The plan cuts the walkway and the middle floor where each ladder arrives, leaving a short stub beside the gap with nothing under it | The script cuts a gap in the floor wherever a ladder arrives |
| The AC2 window leads to a floor | The view behind the high window is a passage with a floor | One "far" picture is used behind windows and archways alike |
| Blue stone behind, orange wood in front | Wall areas are 0 to 13% warm, front things 48 to 60% | Hardly any timber is in the wall plane and little stone in front; all stone is one blue, all timber one orange |

Planner's own findings, not his notes; fix them if it costs nothing: the stair comes down across the foot of the gate; the padlock is large enough to look like something to click; in the barracks the narrow doorways read as closed doors and the open hatch lid reads as a crate.

## Scope

**Step 1. Rules as data, before any picture.** Add to `kit.json` and the scripts:

1. **No stretching (rule 15).** A part is placed at one scale for width and height. For a wider span use a part drawn for that span, or build the arch from more stones of the same size. The check fails any part whose two scales differ by more than 2%.
2. **One surface per fixing (rule 2).** Every fixing of a hung or mounted thing lands on the same part of the same plane, and the thing's whole footprint lies on that surface. Banners, lamps, washing lines, racks and shelves all pass this check.
3. **No gap for a ladder (rules 2 and 13).** His correction, 2026-12-29: "don't have a break in the wood just have the ladder come all the way up to the top, the gap for a ladder is not a real thing in the world". A timber floor or walkway runs whole past a ladder. The ladder stands in front of the floor's edge and comes all the way up to the top of the floor it serves, hooked or lashed there. Both ladders in the clan hall stay where the plan has them. The check fails any walking surface that is cut at a ladder.
4. **No loose piece (rule 2).** Every piece of a walking surface is carried at both ends or by at least two supports. A real trapdoor in a stone floor, as in the barracks, keeps its framed opening and its lid.
5. **Bays (rule 13).** Piers divide the wall into bays. An opening, the rib over it and the piers either side share one centre line within 2 px. A thing that cannot be centred moves to another bay or the bay changes.
6. **Views fit the opening (rule 14).** A window shows sky, weather or a far wall, never a floor. Only an archway or doorway at floor level shows a floor going on.
7. **Nothing crosses an opening** (planner's): no stair, ladder or support passes in front of an archway, doorway or window.

**Step 2. Pictures: at most four generations**, sheets as before, in the hand of the twelve existing sheets.

- Arches and ribs drawn for the spans the two rooms need, and the window drawn at its true size.
- Timber for the wall plane (wall plates, lintels over doorways, shutters, beam ends in pockets, a door leaf) and stone for the front (a stone landing or step, stone bench ends), so each material turns up in both planes.
- Variation inside each material, within the approved palette: some stone warmer or sootier near lamps and hearth, some timber old and greyed. No new palette.
- Views for windows.

**Step 3. Rooms.** AD1 the clan hall and AD2 the barracks, same plans, same light script, no repaint. Keep everything he has not faulted where it is.

## Checks

- Joints, plan, placement, typed openings, feet on floors, the detail window (quiet 10 to 35%, busy 40 to 65%, black 10 to 25%, mirror at most 0.6): as in round 10.
- New, each with a marked picture in `checks/`: stretch (rule 1 above), one surface per fixing, no gap for a ladder, no loose piece, bays, views.
- One world: warm share of the wall plane at least 15%, cold share of the front plane at least 30%, wall detail at least a third of the front's, no plane more than 0.10 brighter under the same light.
- The table of all fifteen [room rules](ROOM-RULES.md) against both rooms.
- `npm run docs:check`.

## Report

As before: the pick sheet (`pick-kit3.png`, AD1 and AD2 beside AC1 and AC2), both rooms, every check picture, the figures, the rules table, what still looks wrong. Say for each of his notes above where to look to see it mended.

## Assumed by the planner (not decided by the director)

- Every number here (2%, 2 px, 15%, 30%, four generations).
- That "the big arch on the left with the bars" is the barred gate on the right of AC1.
- That the barracks trapdoor in its stone floor is a real thing and may stay; his correction was about breaks in timber for a ladder.
- That putting timber in the wall and stone in front, with variation inside each, closes the colour split without leaving the approved look.
- Rule 7 in Step 1 and the three planner's findings.

## Results

### Builder report for director review

[Comparison at native and quarter size](../../../art/concept/round11/pick-kit3.png) · [Screen-sized board](../../../art/concept/round11/checks/preview.png) · [AD1 hall](../../../art/concept/round11/source/ad1.png) · [AD2 barracks](../../../art/concept/round11/source/ad2.png) · [Kit](../../../art/concept/round11/kit.json) · [Sheets, prompts and rejected placements](../../../art/concept/round11/SOURCES.md)

**I would keep the continuous timber and single-surface fixings in both rooms.** AD2 is the closer match to the approved composition. The biggest tradeoff is in AD1. A large gate in its old position and a stair clear of the opening cannot both fit this plan. The new gate has lost some of its presence.

I merged 7c81380 into c96ec97. The rule and script checkpoint was 92ef319, before any generation. Four built-in generations supplied four sheets in e9b88ff. The assembled comparisons and checks are at c2aaa14. No additional generation for AD2, no repaint. I retained the round 10 lighting function, detail judge and plan crops. This is concept evidence, pending director review.

### Where to look

- **Stretched arches.** Follow the stones above the two bridge guards in AD1. A dedicated long, shallow rib spans the gap. Compare its short neighbours and AD2’s ribs. Width sets one scale, and rise follows the drawing. The upper right AD2 window has a separate wide cut.
- **Flags and fixings.** In AD1 look between the left window and the bunk, below the spring of the rib. In AD2 look left of the meal, below the arch. Both ends of each rail and the entire hanging footprint fit a single wall field. Look beneath AD1’s supper deck and above AD2’s bedding for the repositioned laundry. The hanging lamp uses its soffit and the weapon rack stands on its floor.
- **Off-centre gate.** Follow the vertical axis through the short rightmost rib in AD1 to the gate at x = 23.21. Its piers are at 21.83 and 24.59. The stair finishes at 22. The frame starts at 22.20. I narrowed the 5.68-wide arch to 2.02, made the door 3.68 high, shifted the nearby cook 0.405 step to the right and used a barred drawing without the old padlock. The portal is still blocked.
- **Broken wood.** Look behind both ladder heads in the middle of AD1. The timber continues through both at x = 10 and 11. The rails are in front and the hooks meet the top. The four timber hooks are at least 1.10 steps from a butt joint. The 1-step stagger is 1.16 ladder widths. No plan change. In AD2 the real opening through stone retains a hinged lid and frame.
- **High portal with a floor.** Between the upper right shutters in AD2 the sky, flakes and ridges replace the receding tiled floor. Centre 19.315, width 1.38, sill 0.94 step up. The other glass is 0.66 wide at the same sill height. AD1 glass is 1.69 wide at a 0.97 sill. All floor-level cut doors retain thresholds and open passage interiors.
- **Orange against blue.** Compare the silvered bunk, grey chest, cask and stone-ended seating with the warm courses near the lamps, the wall plates and the vertical timber above the gate. The new bunk first failed because its rear feet ended above the floor. A single horizontal cut levels the five feet. The old bunk had six sampled feet. The final test still checks each visible foot.
- **Richness.** The three hall ribs, five barracks ribs, three light sources per picture and the original cast and activities remain. I adjusted the bays around the fixed routes. The gate’s timber lining and the shutters replace bare backing at the affected openings.

### Checks and pictures

Green marks pass. Red marks flag a miss. Plan cyan traces the walks, pink marks doors and climbs, yellow marks the lower margin cut. On the crossing check blue marks the neighbouring structure. The stretch picture outlines the placed source before trimming. Every check below used the brief’s limits.

| Check | AD1 | AD2 |
| --- | --- | --- |
| Joints and contacts | [AD1](../../../art/concept/round11/checks/joints-ad1.png) · 124 joints + 19 contacts, 143 good, 0 bad. Max 0 px | [AD2](../../../art/concept/round11/checks/joints-ad2.png) · 90 joints + 21 contacts, 111 good, 0 bad. Max 0.000088 px |
| Plan | [AD1](../../../art/concept/round11/checks/plan-ad1.png) · 8/8 at 72.1875 px/step | [AD2](../../../art/concept/round11/checks/plan-ad2.png) · 10/10 plus 1/1 lower margin hatch at 88.2353 px/step |
| Placement | [AD1](../../../art/concept/round11/checks/placement-ad1.png) · 112 passed. 18 owners and uses, 23 overlaps tested, 2 stacks | [AD2](../../../art/concept/round11/checks/placement-ad2.png) · 97 passed. 19 owners and uses, 25 overlaps tested, 2 stacks |
| Feet and openings | [AD1](../../../art/concept/round11/checks/feet-ad1.png) · 22/22 legs and bases, 5/5 body soles. Table gap 0.22 | [AD2](../../../art/concept/round11/checks/feet-ad2.png) · 23/23 legs and bases, 6/6 body soles. Table gap 0.31 |
| Uniform scale | [AD1](../../../art/concept/round11/checks/stretch-ad1.png) · 201 draws, 0 misses. Max 0.000% at report precision | [AD2](../../../art/concept/round11/checks/stretch-ad2.png) · 135 draws, 0 misses. Max 0.000% at report precision |
| One surface | [AD1](../../../art/concept/round11/checks/surface-ad1.png) · 25/25 placements and footprints | [AD2](../../../art/concept/round11/checks/surface-ad2.png) · 17/17 placements and footprints |
| Ladder continuity | [AD1](../../../art/concept/round11/checks/gap-ad1.png) · 2/2 intact receivers. 4 hooks and 4 feet clear splices | [AD2](../../../art/concept/round11/checks/gap-ad2.png) · 1/1 framed hatch with lid. 2 hooks and 2 feet |
| Support | [AD1](../../../art/concept/round11/checks/loose-ad1.png) · 29/29 carried, 96 rooted paths, 4 piers, 0 doubles | [AD2](../../../art/concept/round11/checks/loose-ad2.png) · 8/8 carried, 75 rooted paths, 9 piers, 0 doubles |
| Bay axes | [AD1](../../../art/concept/round11/checks/bays-ad1.png) · 3/3 aligned. Max 0 px at report precision | [AD2](../../../art/concept/round11/checks/bays-ad2.png) · 6/6 aligned. Max 0 px at report precision |
| Opening contents | [AD1](../../../art/concept/round11/checks/views-ad1.png) · 3/3. Glass, barred passage and doorway | [AD2](../../../art/concept/round11/checks/views-ad2.png) · 6/6. Glass, snowy sky and four doorways |
| Clear openings | [AD1](../../../art/concept/round11/checks/crossing-ad1.png) · 3/3 free of crossing structure | [AD2](../../../art/concept/round11/checks/crossing-ad2.png) · 6/6 free of crossing structure |
| Light and colour | [AD1](../../../art/concept/round11/checks/world-ad1.png) · All four targets met. Little margin in shade | [AD2](../../../art/concept/round11/checks/world-ad2.png) · All four targets met. Narrow upper window remains dark |
| Before lighting | [AD1](../../../art/concept/round11/checks/unlit-ad1.png) · One shared field follows the contact pass | [AD2](../../../art/concept/round11/checks/unlit-ad2.png) · Same function as the hall |
| Plane and light mask | [AD1](../../../art/concept/round11/checks/map-ad1.png) · Visible receivers and three light zones | [AD2](../../../art/concept/round11/checks/map-ad2.png) · Same mask for both readings |

[Hall audit](../../../art/concept/round11/checks/ad1.json) · [Barracks audit](../../../art/concept/round11/checks/ad2.json) · [Hall paint trace](../../../art/concept/round11/checks/trace-ad1.json) · [Barracks paint trace](../../../art/concept/round11/checks/trace-ad2.json)

All 11 hall timber spans have two end bearings. Six brackets have a maximum depth of 14.73% of span and a maximum height of 22.51% of clear space. The smallest of four gaps is 5.61 bracket widths. The minimum independent clearances are 0.440 and 0.739 steps against 0.430 required. There are no bracketed timber decks in AD2. Every sampled leg and base meets its receiver at 0 px error at recorded precision. Occupants use the game’s 0.65 × 1.15 and 0.85 × 1.60 boxes. The cutouts follow the original drawing at body height, so gestures can extend outside those boxes.

The checks use transforms, visible silhouettes and named surfaces. The 2 px centre test uses the bay, cut and rib axes. Doors seen edge-on use the centre of the cut masonry head. Feet use painted alpha and timber continuity includes a scan before drawing the rails. The sky and floor classification comes from inspecting the source and testing its assignment. These checks cannot establish how someone will interpret a doorway at small size. Each new check also caught its own deliberately invalid copy in both rooms.

### Measurements

| [Picture](../../../art/concept/round11/checks/measurements.json) | Quiet 10–35% | Busy 40–65% | Black 10–25% | Mirror ≤ 0.6 |
| --- | ---: | ---: | ---: | ---: |
| AD1 | 11.0% | 54.3% | 20.0% | 0.260 |
| AC1 | 10.7% | 57.0% | 21.1% | 0.139 |
| AD2 | 12.5% | 60.5% | 22.2% | 0.498 |
| AC2 | 12.5% | 50.5% | 23.0% | 0.439 |

Cells below give brightness / warm share / mean within-plane spread in 8 px squares. The sample is the whole visible plane in each zone, using the same mask before and after lighting. Individual patches can differ. The far mask includes grating or mullions inside the drawn aperture.

| Plane | AD1 before | AD1 after | AD2 before | AD2 after |
| --- | --- | --- | --- | --- |
| far | 0.218 / 8.6% / 0.068 | 0.170 / 0.0% / 0.052 | 0.331 / 0.0% / 0.063 | 0.260 / 0.0% / 0.050 |
| wall | 0.282 / 25.0% / 0.040 | 0.247 / 16.3% / 0.034 | 0.292 / 21.2% / 0.046 | 0.262 / 18.3% / 0.039 |
| structure | 0.277 / 36.8% / 0.054 | 0.224 / 26.6% / 0.043 | 0.263 / 10.7% / 0.043 | 0.201 / 7.8% / 0.033 |
| front | 0.353 / 61.7% / 0.114 | 0.326 / 43.6% / 0.098 | 0.357 / 59.7% / 0.115 | 0.327 / 43.1% / 0.101 |

| Lit target | [AD1](../../../art/concept/round11/checks/world-ad1.json) | [AD2](../../../art/concept/round11/checks/world-ad2.json) |
| --- | ---: | ---: |
| Warm wall ≥15% | 16.30% | 18.32% |
| Cold front ≥30% | 44.78% | 44.02% |
| Wall / front detail ≥⅓ | 0.34229 | 0.38890 |
| Brightness spread in shade / daylight / lamp ≤0.10 | 0.09926 / 0.02998 / 0.04492 | 0.08029 / 0.07124 / 0.04536 |

Both meet the targets. The hall has very little margin on relative detail and shade brightness. In round 10 the warm wall and cold front shares were 5.0% and 16.3% for AC1, 11.8% and 19.0% for AC2. The new palette balance comes from the pieces and their placement. The shared light calculation is unchanged.

### Fifteen standing rules

| [Room rule](ROOM-RULES.md) | AD1 • hall | AD2 • barracks |
| --- | --- | --- |
| 1. Approved look | Painted slate, worn timber and dark iron hold. | Same hand. Warmer stone near the table. |
| 2. Built to stand | Whole beams, two bearings, separate flag and laundry mounts. | The hatch serves the climb. Plate, flag and wash have single carriers. |
| 3. Materials | The blue-grey bench ends and aged wood carry colour across planes. | The cool bunk and cask work. Shutters look newer. |
| 4. Lived in | Watch, meal, sleep and stores remain in their bays. | Bedding, wash, weapon rack and supper read separately. |
| 5. Mood | Three sources. Gate interior very dark. | Three sources. Snow stays in shadow. |
| 6. Machine signs | Partial. Long rib blocks and straight hanging chains repeat. | Partial. The five arch crowns still have a regular rhythm. |
| 7. True scale | Game body boxes and plan preserved. | Same sizes at the closer crop. |
| 8. Depth | The deep gate clears the stair. Narrowing it sacrifices some grandeur. | The high window recedes less, as a window should. |
| 9. Colour accent | Red flag and cloth stand out against slate. | Cloth, bread and lamp draw the eye to the meal. |
| 10. People in light | Crisp outlines, strong amber on the cooks. Bridge pair nearly touch. | The window pair catches cold light and the lower guard catches amber. |
| 11. Game plan | All eight line checks pass, climbs remain at 10 and 11. | Four doors, four floors, ladder and both visible hatch cuts align. |
| 12. One world | Measured pass. Cool plaster still ends abruptly beside the niche. | Measured pass. The lower guards still have stronger outlines than the masonry. |
| 13. Placement | Gate and rib centred. Clear hooks, no notch, no dangling end. | Two centred windows, one ladder and a real stone throat. |
| 14. Real things | No lock cue. The stair ends clear of the passage. | Snow beyond the sill. Doorways and raised lid remain ambiguous at quarter size. |
| 15. No stretch | Every recorded part draw passes. The long span has its own drawing. | Every draw passes. The snow window has its own wide frame. |

I inspected the comparison, both rooms and the marked pictures. A second build reproduced all 46 PNG and JSON files byte for byte. The director’s remaining call is whether the smaller blocked gate and the material balance work at both scales. No art was integrated into the running game.

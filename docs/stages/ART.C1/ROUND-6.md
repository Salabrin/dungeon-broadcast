# ART.C1 round 6: the lead's model sheet, enemies, props, and rooms from the proving floor

Concept work. Nothing under `src/` changes. Same builder conversation, same branch `stage/art.c1-concept`.

## What Gilad said about round 5 (his words, 2026-12-29)

- Everything about the veteran without his scarf: love.
- "Yes, the veteran is the lead". His mark: "A, as he is".
- All four rooms at game scale, the far view and him in the stone hall: love.
- Room scale: "The scale is fine, but the painting went flat and boxy; bring back the depth and arches"
- "Overall it looks fine but it is too samey, boxy, and such - we have a task in the main thread to address this and you can see in the proving floor rooms of various sizes"
- "Definetly too boxy, and we definetly lost some of the detailing we had before. My comment on the physical space is about construction making logical sense. things beind layered correctly, attachment points being correct, physical space that actually works."

## The planner's reading (the brief for this round)

- **The lead is decided: the veteran, as drawn, with no added mark.** The scarf is an item he may or may not wear. His sheet can now be made properly.
- **The planner misread "physical space" last round.** It was never about scale. It is about construction: what holds each thing up, what is in front of what, where things join. A ladder is fixed at both ends and passes through a real opening. A platform rests on brackets, posts or the wall. A lamp hangs from a chain that reaches a hook in a ceiling. Furniture stands flat on a floor. Nothing floats, nothing passes through a wall, and nothing overlaps a thing it should be behind.
- **The scale is right; the boxes are wrong.** Round 5's rooms copied the grey block-out as a stone frame. The block-out fixes where a body can stand and climb. It does not design the walls. Walls, ceilings and backs of rooms get architecture with depth, as in `round4/source/m3-v3.png`: arches, niches, pillars, a back wall that sits behind the floor, and the detail that picture had.
- **Rooms are not all one size.** The proving floor already has small barracks rooms, a tall clan hall with platforms, stairs and a bridge, low warrens and a boss chamber. Take layouts from it.
- **Enemies and props have had no concept work yet.** Everyone drawn so far as a guard was a stand-in.

## What to make

Built-in image generation only, no hand edits, no game, studio, film, book or artist named in a prompt, prompts and rejected attempts in `SOURCES.md`, AGENTS.md content limits. Every person and creature in the drawing manner of the cast (`round5/source/p1.png`, `p3.png`), never realistic. Plain mid-grey backgrounds for sheets U, V and W.

### Sheet U: the veteran's model sheet

Reference `round5/source/p1.png`, `p2.png`, `p3.png`. No scarf, starting clothes.

1. A turnaround, one picture: front, three-quarter, side, back, all standing, same scale, feet on one line.
2. A construction picture: the side view again with his proportions marked by the script (height in heads, where the joints are), and his palette as flat swatches sampled by the script from the picture.

### Sheet V: enemies, wide

Sizes come from `sizes` in `src/sim/provingFloor.ts`. Each kind is drawn three different ways on one picture, beside a flat grey silhouette of the veteran at the right relative size. Each one should be a somebody: funny and a real threat at once, never cute.

1. The squatter (0.65 by 1.15 steps): a small scavenger who lives in the dungeon.
2. The armoured guard (0.85 by 1.6): someone paid, badly, to keep order.
3. The rat (1.3 by 0.52), the slime (1.25 by 0.82) and the bat (1.1 by 0.44): two ways each, on one picture.
4. The gatekeeper (5 by 6): the huge thing on a chain. Three ways. It is about three times the veteran's height.

### Sheet W: props

Two pictures of single objects in the stone hall's manner, each resting on a drawn floor line or hanging from a drawn hook, so the way it attaches is visible: a ladder with its top hooks and feet; a floor hatch open and shut; a door in its frame, open and shut; a hanging lamp with chain and ceiling plate; a wall bracket with a shelf; a bunk; a table and bench; a crate, a barrel and a chest; a weapon rack; a lever; a banner on its rod.

### Sheet X: three places from the proving floor

Extend `round5/blockout.mjs` so a block-out is cut from the real data: `spaces` and `lines` in `src/sim/provingFloor.ts`, for a window given in steps. In the block-out draw walkable surfaces, ladders, stairs, hatches, doors and bridges as thin dark lines and the open space as light grey. Do not draw a block frame round it. Then paint each place over its block-out with `round4/source/m3-v3.png` as the reference for surfaces, depth and detail.

1. Barracks: a window two rooms wide and two storeys tall, with its doors and a hatch. Small, close, lived in.
2. Clan hall: one end of the hall at its full height, with both platforms, the stairs, both ladders and the start of the bridge. Tall and grand, with one group living on a platform.
3. Boss chamber: the whole chamber drawn small, with both ledges, the stairs, the long bridge, the two tall ladders and the gatekeeper on its chain in the pit. A far view: the veteran is somewhere on a ledge at true scale.

For each, check and report against this list: surfaces match the block-out; every platform and bridge has visible support; every ladder is fixed at both ends and ends at an opening or a surface; everything that hangs has something to hang from; nothing floats or crosses a wall; the layering reads correctly (back wall, things against it, people, things in front). Reject a picture that fails, and say which rules the kept one still bends.

### Pick sheets (the script, extended)

`pick-model.png` (sheet U), `pick-enemies.png` (sheet V, every option also at its 12-pixel-per-veteran scale on a dark strip), `pick-props.png` (sheet W), `pick-places.png` (sheet X, each with its block-out small beside it and a quarter-size copy).

## Where it goes

`art/concept/round6/` on `stage/art.c1-concept`. Append results to this file under the line below. No changes to `src/`, the shared documents or `tools/shot.mjs`. No pull request. `npm run docs:check` passes. Look at every pick sheet before reporting.

---
Built: 2026-12-29 on `stage/art.c1-concept`. Round 6 awaits director review.

## Results

### [U · The veteran](../../../art/concept/round6/pick-model.png)

**I see the same person from all four sides.** The heavy lids, long nose and stubble carry the front and turns. From behind, the elbows, split hem, two narrow shins and broad heels do the work. The front looks a little straighter. The hair sweeps differently at the back and hides the silver streak. I kept the approved starting clothes, bare neck and ordinary hair.

U2 repeats the exact profile in U1. The highest curl sits 162 px above the chin and 733 px above the sole. That makes him **4.52 heads** tall in this stance. Shoulder, elbow, wrist, hip, knee and ankle are estimated under the clothes. The script samples the nine colours from this view.

### [V · Fifteen enemy options](../../../art/concept/round6/pick-enemies.png)

View at 100% for the small copies. The script fits the painted bounds, including carried objects, to both dimensions in [the floor data](../../../src/sim/provingFloor.ts). This squeezes some poses horizontally, especially the squatters. The original lineups in [SOURCES.md](../../../art/concept/round6/SOURCES.md) preserve the drawn proportions. The small strips all use the same scale.

| Kind | Pixels at a 12 px veteran | My read |
| --- | --- | --- |
| Squatter | 4 × 7 | A’s red bundle and shears make her the clearest scavenger. B’s skillet looks like a breastplate. C has a great profile up close but the spoons, knife and loupe merge into the basket. All three are hard to tell apart this small. |
| Armoured guard | 5 × 10 | B’s red coat survives and the empty purse explains the job. A could pass for another heavy fighter. C’s tall helmet works, but the clock and padlock vanish. |
| Rat | 8 × 3 | B’s pale back separates best. Its trap disappears. A’s rusty body nearly merges with the strip. |
| Slime | 8 × 5 | Both colours hold. A’s helmet gives it a victim. B has the stronger forward lunge, though the boot disappears and the orange can read as flame. |
| Bat | 7 × 3 | Neither holds up at this distance. Blue fades into the strip and red loses the moustache and fangs. B’s raised wings are more distinct at medium size. |
| Gatekeeper | 31 × 37 | A reads as a threat even before the broken key is visible. B could be mistaken for scenery in a stone room. C is bright, but the front fists obscure the legs and the teacup joke is lost. I used A in X3 for scale. |

### [W · How things attach](../../../art/concept/round6/pick-props.png)

W1 shows the two ladder hooks and shoes, hatch lid and hinges, door swing, pendant chain, ceiling plate, shelf braces and lever pivot. W2 shows the bunk, table, bench, banner fixings, stores and polearm sockets. The chest took three tries to get a hasp across the seam and keep the decorative straps clear of it. The painted views leave the door’s full swing and the opening clearance of the hatch untested.

### [X · Three cuts through the proving floor](../../../art/concept/round6/pick-places.png)

[blockout.mjs](../../../art/concept/round6/blockout.mjs) clips the actual spaces and lines, with solids supplying the doorway tops and hatch cut. It leaves the architecture to the painting. The overlay links below show the checks at plan resolution. Offsets are visual estimates. I treated ladders hooked over a clear front edge as reaching a surface.

| Check | [X1 · Barracks](../../../art/concept/round6/checks/check-x1-v4.png) | [X2 · Clan hall](../../../art/concept/round6/checks/check-x2-v4.png) | [X3 · Boss chamber](../../../art/concept/round6/checks/check-x3-v8.png) |
| --- | --- | --- | --- |
| Window and surfaces | Upper two storeys of the first two columns. Both floors run a little high, about 10–20 px. Central and right openings align broadly. | First 25 steps of the hall, full 10.8 steps high. Both decks and the stair follow the plan. The high bridge sits about 20 px high and the ground about 15 px low. | All 90 × 19.5 steps. Both ledges line up closely. Stairs are steeper and shorter than the guide. Pit and bridge walking lines sit about 15–20 px low. |
| Supports | Stone arches and piers carry the middle floor. The hatch cuts through the slab. | Braces land on the wall and piers. Stone carries the stairs. A pier and two pinned chains support the bridge. | Arches under both ledges. Four chains run from ceiling anchors to the bridge truss. |
| Ladders and landings | Metal shoes sit on the floor. Both hooks meet the clear opening. The basket on the left leaves little room to step off that way. | Both staggered ladders have shoes and hooks. The step across the shared landing is tight. The top climb ends at the front lip of the bridge. | Both ladders stand on their ledges with hooks over clear ends of the bridge. They are wider than the guide and the bottom fasteners are hard to see. |
| Hanging objects | Lamp chains reach ceiling plates. Banner rod has two mounts. The small hanging provisions have hooks but their pins are difficult to see. | I removed the two flags whose brackets hung in space. The remaining flag is bolted beside the window. | Pennants project from tower brackets. The ankle chain passes in front of the boots to the floor ring. |
| Contact and layering | Rack behind chest, bench in front of table, hatch lid behind the climb. The door arches read as deep passages and the extra blue door suggests an unplanned exit. | Camp sits on the lower deck, clear of the next floor. The glowing pot on wood still looks risky. The rear galleries can look walkable. | The gatekeeper stands in front of the receding arcade. Blue doors sit inboard of the side boundaries. Bridge-end arches suggest extra routes. |

The X3 plan gives about 45 px for the veteran and 138 px for the gatekeeper. The painting comes to roughly 48 and 149 px. The yellow rectangles show example positions for comparing heights. The veteran is on the left ledge.

### Checks and remaining work

I inspected all four sheets and the alignment checks. [The source log](../../../art/concept/round6/SOURCES.md) records the references, complete prompts and 19 rejections from 29 built-in generations. All 29 paintings matched the original output files byte for byte. Rebuilding with [pick.mjs](../../../art/concept/round6/pick.mjs) reproduced all four sheets, three guides and 16 overlays byte for byte here. I checked the 15 small samples against their 4× enlargements, all nine swatches against U1 and the quarter views against the larger paintings.

The veteran is settled. The enemy choices and construction studies are for review. Actual movement clearance, occlusion in motion and legibility in the running game remain untested.

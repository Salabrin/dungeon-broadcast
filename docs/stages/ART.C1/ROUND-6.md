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
Built: not yet
Results:

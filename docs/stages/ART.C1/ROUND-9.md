# ART.C1 round 9: a kit that joins properly, and two rooms built from it

Concept work. Nothing under `src/` changes. Same builder conversation, same branch `stage/art.c1-concept`.

## What Gilad said about round 8 (his words, 2026-12-29)

- AA1, built from layers: no, but chosen as closest. "The layering seems like the actual scalable solution, the issue here is that the attachment points all look bad. There's a pillar infront of a pillar, attachment points that are between planes, material mismatch, stairs that are built from nowhere into nowhere, etc."
- AA2, the round 6 hall edited: fine. "This is better but we're very much back in the 'Looks generated' category"
- AA3, a fresh painting: no. "The overly oil paint looking background doesn't fit the material, not a fan of the look"
- Still AI-made: "Better, but something still gives it away". How dark: "Moodier with real shadow, like AA2 and the stone hall". Next: one more room round.

## The planner's reading

Layering is the method. What failed in AA1 is that it was a pile of separately painted pictures, not a kit. The back wall had its own piers and arches, painted without knowing where the structure would stand. Each part was generated alone, so stone and timber differ from part to part. Parts were placed by position, with no record of what holds what.

Games solve this with a **kit**: a small set of parts designed together as a system, with fixed sizes and fixed places where they join. Joel Burgess of Bethesda: "Kits, first and foremost, are systems"; pieces snap on a grid and "always exist within the footprint"; and a kit must be stress-tested, because "Only testing a kit as it was intended won't teach us anything useful" (https://gamedeveloper.com/design/skyrim-s-modular-approach-to-level-design). Ian London calls the place where two pieces meet an interface (https://ianlondon.github.io/posts/modular-level-kit-geometry). Both write about 3D kits; applying it to flat painted parts is the planner's step.

The prop sheets he loved were each **one picture holding many objects**, which is why their materials agree. The kit is made the same way.

## Standing rules

Read [ROOM-RULES.md](ROOM-RULES.md). Apply every rule to every picture and report a table of rule against picture.

## What to make

### Step 1: the plane and joint plan (data, no pictures)

`art/concept/round9/kit.json`, written before any picture is generated:

- **Four depth planes.** Far: the vista seen through openings. Wall: the back wall, flat masonry with shallow features only (window, niche, door, wall brackets). Structure: everything that carries weight or is walked on. Front: furnishings and people. Every part belongs to exactly one plane.
- **The wall plane has no piers, columns or free-standing arches.** Those exist only in the structure plane. An arch in the wall is an opening to the vista, and the plan says where.
- **Part types with sizes in steps** (the game's unit) and **named joints**: for example a pier has a foot (stands on floor) and a cap (carries a beam end); a landing section has two ends (each rests on a cap or a wall bracket) or hanger points (each takes a chain from a ceiling plate); a stair run has a top lip (flush with the upper floor) and a foot (on the lower floor) and is solid or carried by stringers along its whole length; a ladder has hooks (over a landing edge) and feet; a wall bracket needs wall directly behind it.
- **Assembly rules** that turn a plan from the game into a list of parts: where piers go, when a landing hangs, how a stair meets a floor.

**Sizes come from the game** (`src/sim/provingFloor.ts` on main: `level=2.7, wall=.6`; reported by the space thread, the two constants checked by the planner). All in steps:

- A storey is 2.7 clear; walls and floors are 0.6 thick, so floors repeat every 3.3. Platforms inside a tall room sit at multiples of 2.7. A doorway is 2.2 high through a 0.6 wall. The veteran is 0.85 by 1.95.
- Rooms today run from barracks cells 11 by 2.7 to the clan hall 70 by 10.8 and the boss chamber 90 by 19.5, and a generator of areas comes later. So **parts tile to any width and to heights in whole storeys**; no part is made for one room.
- **Never draw something that reads as walkable or solid where the game has none**: no ledge, wall, pillar or stair without a line in the plan. In the game, walls, floors and shut doors also stop sight.
- **Every walkable line in the plan has a part that visibly carries it.**

### Step 2: the kit sheets

Generate the kit as **sheets, several parts in one picture**, in the manner of `round6/source/w1.png` and `w2-v3.png`, with `round4/source/m3-v3.png` as the style reference: one sheet of structure parts, one of wall parts (plain wall, window, door, vista opening), and one of fittings (brackets, hangers, caps, lamps). Flat even light on the sheets; the script lights the room. Reuse the round 8 furnishings and the prop sheets for the front plane. Six generations at most for the whole kit. Cut the parts by script.

### Step 3: two rooms from the one kit

Assemble both by the script from `kit.json`, at the game's true sizes:

- **AB1**, the west end of the clan hall on `round6/layout/plan-x2.png`.
- **AB2**, the barracks on `round6/layout/plan-x1.png`, from the same kit with no new generation. This is the stress test: if the kit cannot build a second room, say what is missing.

The script adds what makes layers sit together: a contact shadow where a part meets the plane behind it, darker undersides, and the three planned lights as painted falloff. Mood as he chose: real shadow, readable.

- **AB1-U**, a comparison only: AB1 given one light repaint pass whose only job is to join materials and shadows. One attempt. Report honestly whether it brought the machine look back.

### Checks (script)

- **Joints.** Every joint in the assembly lands on its partner's joint within 4 pixels, in the same plane or on the wall directly behind. Every walked surface is carried at both ends or hung at two points. Every support chain ends at the floor, the ceiling or the wall. No structure-plane pier stands in front of a pier-like shape in the wall plane. Draw `checks/joints-ab1.png` and `joints-ab2.png` with a green dot on each good joint and a red one on each bad.
- **Plan.** Floors, stairs, ladders and doors on the game's plan, as before.
- **Detail window**, by `measure.mjs`: quiet 10 to 35%, busy 40 to 65%, black 10 to 25%, mirror at most 0.6. Never reach it with a filter.

### Pick sheet

`art/concept/round9/pick-kit.png`: the kit sheets small, then AB1, AB2 and AB1-U at full size, each with its quarter size, joint check and figures; beside them the round 4 stone hall and round 8's AA1.

## Where it goes

`art/concept/round9/` with `kit.json`, `source/`, `checks/`, the scripts, `SOURCES.md` and the pick sheet. Commit and push to `stage/art.c1-concept`. No pull request.

## Out of scope

Anything under `src/`. Shared documents. New enemies. Hiding a bad joint with a prop or a pillar. Any blur, noise or filter used to hit a number.

## Assumed by the planner (say if any is wrong)

1. Four planes and the rule that the wall carries no piers. That is how the planner reads "a pillar infront of a pillar".
2. The kit is generated as sheets so materials agree; that this fixes "material mismatch" is untested.
3. The barracks as the second room.
4. The numbers: 4 pixels for a joint, black 10 to 25%.

## Results

(the builder appends: the kit's parts and joints, the joint check totals, the figures, the rule-against-picture table, what the kit could not build, what still looks wrong)

### Two builds and one repaint

[Pick sheet](../../../art/concept/round9/pick-kit.png) · [Smaller board](../../../art/concept/round9/checks/preview.png) · [Kit](../../../art/concept/round9/kit.json) · [Inputs, full prompts and checks](../../../art/concept/round9/SOURCES.md)

**I would keep AB1.** I can follow the stair from the stone floor into the supper walk, see the two climbs through their slots and trace the bridge load up to the ceiling. The room gives up some of AA1's depth. The repeated knees and straight chains still look like stock pieces. **AB1-U brings some of the machine look back.** It seats the pot and the boxes better, but the faces blur together at quarter size and the metal takes on the same rounded finish as the timber. I would keep its shadow treatment as a reference.

### Parts, joints and size

I committed the four-plane plan in `e2ee929` before generating the sheets. All six kit calls supplied parts for both rooms. One further call was the single comparison pass. There was no barracks-only painting.

| Plane | Parts and connections |
| --- | --- |
| Far | A receding vault behind a keyed opening. Nothing attaches to it. |
| Wall | Flat stone and plaster, leaded window, recessed opening, passage and sconce. Rims, heads, sills and bolts register to backing. No wall pier, column or free arch. |
| Structure | Slabs on solid beds, masonry at the actual partitions, landing ends on bolted knees. Bridge ends sit in iron saddles hung by chains from ceiling eyes. Each stair tread has two seats along the raking stringer or on the floor at the toe. Ladder hooks and feet meet the lips and lower walk. The hatch has two rim irons. The hanging lamp hooks to the underside. |
| Front | The flag and laundry have paired wall pins. Furniture and the cast make base contacts on the front edge of each walk. Bedding rests on its chest or crate. |

The game data here matched main at `eadf111`. AB1 uses 72.1875 px per step and AB2 uses 88.2353. Clear height is 2.7, slab and wall thickness 0.6, pitch 3.3, internal walks 2.7 apart, passages 2.2 high and hatches 1.1 wide. The 0.85 × 1.95 veteran sets blind-end clearance. The occupants are 0.65 × 1.15 squatters and 0.85 × 1.6 guards. I used the real body sizes with staged positions. The veteran is absent.

**Size limits.** No numeric room dimension had to change for either cut. The kit tiles courses and varies beam spans, trimming the final course or fitting a beam to the remainder. The wall decoration and dressing were placed for these two views. The script does not generalize every crop, reverse a stair or build an arbitrary multi-storey climb. Fitting a short beam or a broad opening changes some painted proportions. I cannot certify all possible widths and heights from two builds.

**Barracks.** It built all four cell floors, four through doors, the internal hatch and ladder, plus the opening at the bottom crop edge. The lower ladder continues outside this view. I couldn't make all four door cuts read clearly as passages at quarter size. The hatch lid has little apparent clearance over the hooks. Door swing, climbing clearance and movement are untested.

### Script and visual checks

| Picture | Quiet | Busy | Black | Mirror | Connections | Plan |
| --- | --- | --- | --- | --- | --- | --- |
| [AB1](../../../art/concept/round9/source/ab1.png) | 17.0% | 41.3% | 17.7% | 0.197 | [109 joints + 18 contacts good, 0 bad](../../../art/concept/round9/checks/joints-ab1.png) | [8 of 8](../../../art/concept/round9/checks/plan-ab1.png) |
| [AB2](../../../art/concept/round9/source/ab2.png) | 11.5% | 43.0% | 21.9% | 0.407 | [48 joints + 16 contacts good, 0 bad](../../../art/concept/round9/checks/joints-ab2.png) | [10 of 10 + bottom cut](../../../art/concept/round9/checks/plan-ab2.png) |
| [AB1-U](../../../art/concept/round9/source/ab1-u.png) | 17.0% | 48.3% | 20.1% | 0.130 | [121 local matches, 6 flagged](../../../art/concept/round9/checks/joints-ab1-u.png) | [Visual overlay at AB1 scale](../../../art/concept/round9/checks/plan-ab1-u.png) |

All three are within the window. Maximum socket errors were 1.44 px and under 0.01 px respectively. All 30 checked walk or climb parts in AB1 and eight in AB2 have two bearings. All 87 and 40 supported parts trace to a root. Zero doubled piers. The tests caught a shifted knee, missing bearing, chain on the wrong plane, forbidden wall column and displaced ladder. Green dots check declared attachment geometry. I also looked at both maps, the plan overlays and the board.

The repaint is a flattened 1774 × 887 image. I compared patches at the original anchors after mapping the picture back to plan size. All 109 joint locations matched. Four weak and two displaced matches concern front objects or people. The [match record](../../../art/concept/round9/checks/ab1-u.json) measures image agreement only. A new structural audit would require separate parts.

### Standing rules against the three room pictures

| Rule | AB1 | AB2 | AB1-U |
| --- | --- | --- | --- |
| 1. Approved look | Close in chipped stone, oak and red cloth. Less carved depth than the stone hall. | Same materials. The large fields look plainer. | Colours hold. The finish is softer. |
| 2. Built to stand | Bearings pass. Two hangers crowd the little bridge end beside the hook. | Bearings pass. Rim irons meet the hooks, though the hinge is hard to read. | Stair and hangers still line up by eye. Support graph unavailable. |
| 3. Materials | Oak joins oak. Some bolts look too bright for the shadow. | Iron, wood and stone stay distinct. Plaster brush marks stretch. | Timber seams improve. Iron loses its hard edges. |
| 4. Lived in | Supper, laundry, sentries and a delivery by the stair. | The bunk, wash and tally marks work. The lower right end feels spare. | The supper group survives. Some small belongings merge. |
| 5. Moody light | Three sources. Cool window competes with supper. | Three sources. The upper right is dim but readable. | Better contact under the pot. Warm pools are too round. |
| 6. Machine signs | Partial. Repeated knees, chains and reversed bundles give the kit away. | Partial. The cell rhythm and recurring slab chips show. | Partial. Uniform edges and softened faces look generated. |
| 7. True sizes | Checked against game boxes. | Same boxes at the larger scale. | Close by overlay. Exact body extents unverified. |
| 8. Depth | The cavern recedes. Its surround reads a little like a picture frame. | Weakest here. The two partitions and slab dominate the recess. | Stronger arch shadow, still a framed view. |
| 9. Colour | Red repairs, flag and headdress against slate. | Banner, painted hand and clothing hold the accent. | Red remains distinct. |
| 10. People in light | Cooks catch amber. Guards look pasted on. | Crisp outlines. Window pair takes too much pale light. | Better shared light, weaker outlines. |
| 11. Game plan | Both deck cuts, bridge, stair, floor and door align. | All routes covered. Some doorways can look shut. | Major edges hold by overlay. Individual painted rung spacing varies. |

The kit solves the doubled pier in these views. It only partly solves the material mismatch. This is a concept comparison for the director. No game art or movement was integrated.

# ART.C1 round 12: one stone, one wood, ladders to the top

Brief for the builder, EXISTING concept conversation, branch `stage/art.c1-concept` (after `2e46903`). Output in `art/concept/round12/`. Nothing under `src/`. Read [the room rules](ROOM-RULES.md) first; rules 3, 12 and 13 were sharpened today. The planner's review of round 11 is in [REVIEW-ROUND-11](REVIEW-ROUND-11.md).

## What Gilad said about round 11 (his words, 2026-12-29)

He marked the round **No**.

> The four new sheets: The blue wood on the crates, bedsm and barrels, looks odd. I understand the reasonig but it's not working

> AD1, the clan hall with the faults mended: The materials are all over the place now, too many colors, textures, seams, etc.

> AD2, the barracks with the faults mended: Same issues with the ladder as before, why don't they  go all the way to the top? Also same issues with the background materials and colors, doesn't look humogonous

The faults he named in round 10: "Mostly, some remain". One world: "Better, but the way it was done looks wrong". The gate: "Either; it is only a concept room". Next: "One more room round first".

## The planner's reading (checked in the pictures)

| His note | What I found | Cause |
| --- | --- | --- |
| Blue wood looks odd | Bunks, crate, barrels and shutters are painted grey-blue, the colour of the stone | The planner's round 11 target "front cold at least 30%" was met by repainting wood. That target is withdrawn |
| Materials all over the place, seams | AD1's wall is a patchwork: rectangles of brown-grey brick, blue brick, blue plaster and dark boarding meet on straight lines; floors change from timber to stone slab along one run | The target "wall warm at least 15%" was met by tinting blocks of wall and adding boarded panels |
| Background not homogeneous | AD2's lower wall is grey-brown brick, its upper wall blue brick, with plaster patches that end abruptly | The same |
| Ladders do not go to the top | In AD2 the ladder's wooden sides stop under the stone floor; only two iron hooks reach a black hole with a hatch lid beside it. In AD1 both ladders stop under the floor edge they serve | Round 11 mended the timber break but kept a hole in stone floors, and hangs every ladder from hooks under the floor. The planner had assumed the stone trapdoor could stay; that was wrong |

**Why stone and wood split in the first place (measured by the planner, for your information).** In the stone hall he loved (`round4/source/m3-v3.png`) the dressed stone of piers, arches and floor edges is grey: saturation 0.10 to 0.26. The wall behind is a darker slate (brightness 0.30 against 0.38 for the piers) and sinks into shadow, and lamp light pools warm on wall and floor alike. In the kit since round 10 every stone is blue at saturation 0.40 to 0.50 and the wall is as bright as the piers. The kit's stone drifted to about twice as blue as the approved hall. The wood did not drift (0.54 in both). So the mend is the stone going back to the approved grey, not the wood changing.

These figures are a description, **not a target to hit**. Round 11 showed that a number gets met in ways the eye rejects. Judge every picture beside `m3-v3.png`.

## Scope

**Step 1. Undo the recolouring.** Take out of the kit: the grey-blue furniture (`ash`), the boarded wall panels (`oakwall`) as wall covering, the tinted blocks of wall, plaster as a second wall finish, the panel of boards over the gate. Wooden things go back to the natural wood of round 10 and the loved prop sheets (`round6/source/w1.png`, `w2-v3.png`). Keep from round 11: arches cut for their true spans (`springers`), fixings wholly on one surface, the gate centred in its bay, timber whole at ladder heads, the shuttered window with sky behind it, the stone bench, table and trough in front.

**Step 2. Materials as data.** Each room gets a list in `kit.json`: one wall masonry, one dressed stone (the same stone, cut finer and lighter, for piers, arches and floor edges), one timber, one iron, cloth for accents. Every part names its material from the list. The stone's colour is set once in the kit and every stone part takes it. A check fails on a part whose material is not on the room's list.

**Step 3. One wall.** A room's wall is one masonry from end to end and from floor to ceiling. Its variety comes from what is built into it (piers, arches, niches, windows) and from wear inside the one masonry, never from a patch of something else. A floor run is one material from end to end. Check: the wall plane before light, sampled in patches away from parts, is even from patch to patch, and has no straight edge longer than two steps that is not the edge of a part.

**Step 4. Stone back to the approved hall.** Set the stone from `m3-v3.png`: grey dressed stone, a darker wall that falls into shadow behind the structure. Make the clan hall twice, differing in stone colour only: **AE1** with the approved hall's grey stone, **AE1-B** with round 10's blue. The director chooses.

**Step 5. One world by light and by real things.** The one script light does the joining: lamp light falls warm on the wall, the floor and the things near it alike, and things away from a lamp sit in the room's cool shade. No part is tinted by plane. Timber in the wall plane only as real things with a use (a door, shutters, a shelf on brackets, a beam on corbels, a peg rail), each carried as rule 2 asks. Stone in front only as real things (bench, table, trough, hearth).

**Step 6. Ladders to the top.** No floor is cut, holed or hatched for a ladder, timber or stone. A ladder stands in front of the edge of the floor it serves and its own wooden sides rise to that floor's walking surface or a little above it, where they are fixed. Remove the hole and the hatch lid in the barracks. Check: every ladder's top is at or above its floor's top surface, and no floor band has an opening.

**Step 7. The rooms.** AE1 and AE1-B the clan hall, AE2 the barracks in the stone the planner recommends (grey). Same plans, same amount of architecture and detail as round 10: richness is decided. The gate may be either size, centred, with nothing crossing it.

## Out of scope

`src/`, new rooms, new characters, any change to richness or drawing style, any change to the plans other than removing ladder holes, more than **three** generations (say what each was for; natural-wood furniture already exists in the kit and needs none). No key is written into the repository, a prompt, a log or the chat.

## Checks

- Every round 11 check still passes (stretch, surface, gap, loose, bays, views, crossing, joints, placement, plan, feet).
- New: materials on the list; wall even and seamless; one material per floor run; ladder tops; no openings in floors.
- The window (quiet 10 to 35%, busy 40 to 65%, black 10 to 25%, mirror at most 0.6) is reported, not chased.
- `git diff --stat` shows only `art/concept/round12/`. Logs go to `artifacts/`.

## Report

One commit. The table of rules against pictures. A sheet `pick-kit4.png` with AE1, AE1-B and AE2, and beside each a close-up of one ladder head and one stretch of bare wall. Generations used. What your own eye still finds wrong. Do not call anything approved; the director decides.

## Assumed by the planner

- That the stone's blue is the cause of the split, and that the approved hall's grey mends it. AE1-B exists to test this.
- That "go all the way to the top" means no hole in any floor and the ladder's sides reaching the walking surface. The game's plan keeps its ladder places; whether sight passes a floor at a ladder is the space work's question, not this round's.
- That plaster and boarded panels go altogether rather than being drawn better.
- Every number.

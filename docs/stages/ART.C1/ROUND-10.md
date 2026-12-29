# ART.C1 round 10: the kit grows up (one world, placed with care, real things)

Brief for the builder, EXISTING concept conversation, branch `stage/art.c1-concept` (after `9241d1b`). Output in `art/concept/round10/`. Nothing under `src/`.

## What Gilad said about round 9 (his words, 2026-12-29)

He marked the kit, AB1, AB2 and AB1-U all **Love**. "Yes, the construction reads as built". "Built right but too plain and flat; bring back architecture, depth and variety". On the repaint: "I see no real difference". Next: "One more room round: keep the joints, make it richer". And:

> - The front layer feels detached from the back layer in selection of materials. The joint system works well and this definetly feels more well constructed but the front layer and the back layer feel like 2 different worlds. Maybe this can be addressed with lighting later? Other thoughts on why this is?
> - I want more thoughtfulness on how we place some things, for instance in AB1, below the top ladder, the ladder isn't centered and the bracing joints below the platform are too big relative to the platform and almost touch eachother - we need some rules on alignemnts and such here
> - Some props don't make sense. The arch is basically treated like a big window, but that's not a thing. It either goes all the way down and is access to another room in the background or it's smaller and is a window, what we have here is an in-between thing that doesn't exist. Also, look at the table and bench - the table isn't sitting on the floor, and they're stacked in an odd way. Need more attention to detail here.

**Decided by him:** rooms are built from this kit with its joints. The repaint pass is dropped.

## The planner's reading

**Why front and back are two worlds.** Measured on `round9/source/ab1.png` (brightness 0 to 1; "detail" is the mean spread of brightness inside 8 px squares; "warm" is the share of pixels with a hue from red to yellow):

| Area | Brightness | Warm | Detail |
| --- | ---: | ---: | ---: |
| Plain wall, middle | 0.21 | 8% | 0.017 |
| Plain wall, low | 0.15 | 3% | 0.008 |
| Bunk bed | 0.34 | 73% | 0.108 |
| Barrel and crate | 0.31 | 70% | 0.091 |
| Two guards | 0.24 | 44% | 0.087 |
| Kit ladder | 0.28 | 58% | 0.099 |

So three things separate them, and light is only one. (1) **Drawing:** the front has six to ten times the detail of the wall, and dark outlines; the wall has neither. (2) **Materials:** everything behind is cold stone and everything in front is warm timber, with nothing crossing over. (3) **Light:** each front part keeps the even light of the sheet it was made on; the room's lamps tint the wall and not the things standing in them, and contact shadows are hard dark plates. Light can mend (3) and soften (2). It cannot mend (1). That needs the wall drawn by the same hand.

The plain wall is the planner's doing: round 9's brief kept all architecture off the wall plane.

How others handle it, fetched 2026-12-29: a platformer developer on tinting separately made assets with coloured lights as "essentially ... an overlay filter on separate areas", and as a finishing touch rather than the base of the work (Gran, The Everdream devlog, https://theeverdream.itch.io/the-everdream/devlog/835175/cheating-colour-cohesiveness-with-lighting); a forum critique of a character against its background, "You have lots of smooth gradients in the background, but none at all in the foreground" and "You have no shadows at all" (a light breeze, https://gamedev.net/forums/topic/702578-character-art-compared-to-background-scene/5407554/); and on pasted-looking composites, "Without cast shadow, subjects float" (Mia Tanaka, https://dev.to/miatanaka/why-composited-people-look-pasted-lighting-and-color-coherence-111o). The last is about photographs; applying it to painted parts is the planner's step.

**Placement and real things.** In AB1 the lower ladder hooks over a seam between two slabs and sits about one ladder width left of the ladder above; three brackets crowd a short landing and are nearly as deep as it is long. The arch has a sill halfway up the wall. The bench is drawn through the table's legs, and table and crates stand on a dark plate, not the floor. The kit had joints but no rules for where a part may go, how big it may be, or what a thing is.

## Standing rules

[ROOM-RULES](ROOM-RULES.md), now fourteen. Rules 12 (one world), 13 (placed with care) and 14 (every thing is a real thing) are new today; rule 8 is sharpened. Report the table of rule against picture again.

## What to make

Keep `round9/kit.json`, its joints, its six sheets and its scripts as the base. Copy forward; do not start again.

### Step 1: rules as data (no pictures)

Add to the kit file, and commit before generating:

- **Placement.** Stacked ladders share a centre line (or are offset by at least one whole ladder width, on purpose). A hook lands on a solid slab at least a quarter of a ladder width from any seam. Supports are sized to the span: a bracket is no deeper than a sixth of the deck it carries and no taller than a third of the clear height under it; neighbours keep a gap of at least two bracket widths; a deck shorter than three bracket widths takes one support at each end and no more. Nothing structural within half a ladder width of a ladder.
- **Openings are typed.** `window`: sill at least 0.9 above its floor, no wider than 3, shows sky, glass or a far view, nobody could walk through. `doorway` and `archway`: reach the floor, have a threshold, and show a floor continuing behind them. Nothing else exists. Decide which the large arch in the clan hall is (the plan has no route there, so if it is an archway it is visibly barred, fallen in or railed off; say what you chose).
- **Furniture.** Every leg and base meets the floor line of its plane. Things overlap only as a stated stack or a stated group (a bench beside its table, never through it). Every prop has a use and an owner you can name in a word.
- **Architecture parts with joints**, in the wall and structure planes: piers that carry a beam end or a rib; ribs or wall arches that spring from a pier and land on a pier or the ceiling; recesses and niches; beam pockets; plinths. One pier per position: nothing structural is doubled by a look-alike in the plane behind.

### Step 2: the sheets that are missing (at most six generations)

Style references as before (`round4/source/m3-v3.png`, `round6/source/w1.png`, `w2-v3.png`) plus round 9's own sheets so the new parts match them.

- **The wall in the front's hand:** coursed, outlined stone with the line weight and detail of the timber sheet, in variants (clean, patched, damp, soot above a lamp), plus timber that lives in the wall (lintels, door frames, wall plates, beam ends).
- **Architecture parts** from step 1.
- **Stone and iron for the front** (steps, a hearth or plinth, a trough), so materials cross planes.
- **Variants** of the repeating fittings: at least three brackets, worn and mended chains, two ceiling plates.
- If the table, bench and crates cannot be made to stand properly from the old sheet, redraw that furniture on a sheet beside a strip of the new wall.

### Step 3: one light for everything (script)

Every part, front and back, takes the room's light where it stands: cooler and brighter in daylight, warm near a lamp, falling into readable shadow away from both. Soft contact shadows shaped by the object, never a plate. People are lit the same way and keep their dark outline. No repaint pass.

### Step 4: the two rooms again

- **AC1**, the clan hall on `round6/layout/plan-x2.png`.
- **AC2**, the barracks on `plan-x1.png`, with no generation beyond step 2.

### Checks (script, with pictures in `checks/`)

- Joints and plan, as in round 9.
- **Placement:** every rule in step 1 measured, drawn as green and red marks (`placement-ac1.png`, `placement-ac2.png`).
- **One world:** brightness, warm share and detail per plane, measured as in the table above, before and after the light pass. Aim: wall detail at least a third of the front's; no plane more than 0.10 brighter than another under the same light; some warm in the wall and some cold in the front. Report, do not chase a number at the cost of the look.
- **Real things:** every opening typed and passing its type; every leg on its floor line.
- The window from round 9 (quiet 10 to 35%, busy 40 to 65%, black 10 to 25%, mirror at most 0.6).
- If a figure of yours differs from one here, report yours and carry on. Do not stop.

### Pick sheet

`pick-kit2.png`: the new sheets, AC1 and AC2 each beside its round 9 version, at full and quarter size.

## Out of scope

Anything under `src/`; new rooms beyond these two; new people or enemies; a repaint pass; a pull request.

## Assumed by the planner (say if any is wrong)

1. Every number in step 1 and in the checks. They are first guesses to be corrected by what looks right.
2. That drawing the wall with outlines and the front's detail closes most of the gap. Untested.
3. That a script can relight separately made parts well enough. If it cannot, say so; real lighting in the game is a later stage.
4. The large arch may become either a true archway or a true window; the builder chooses and says why.

## Results

**Verdict**: not built yet

### Builder delivery for director review

[Full comparison](../../../art/concept/round10/pick-kit2.png) · [Smaller comparison](../../../art/concept/round10/checks/preview.png) · [AC1](../../../art/concept/round10/source/ac1.png) · [AC2](../../../art/concept/round10/source/ac2.png) · [Kit](../../../art/concept/round10/kit.json) · [Six full prompts, rejected arrangements and build steps](../../../art/concept/round10/SOURCES.md)

**I would keep AC1 as the stronger example.** Follow the cool window down past the bunks to the warm meal, then along the landing to the gate. The ribs, beam ends and stair now describe the height of one hall. In AC2 the two dining pieces finally have visible air between their legs. Its five ribs make the bays look too evenly furnished.

I merged the brief at 1b5cc6c. I committed the carried kit and rules at fc1ae51 before generating the six new sheets in 901e1ef. Six generations total, all used. The same cuts serve both rooms. No repaint. The comparison and checks are in 0a66d0c. Director judgment is pending.

**I chose a barred, floor-height archway.** The paving beyond the 5.68 × 6.12 opening preserves the receding space. Iron bars reach the threshold behind the stairs because the plan has no route through this wall. I kept one surround. Its outsized lock could make a player look for a key. The two small blind niches are solid-backed wall recesses.

### Geometry, placement and real things

Green marks pass and red marks fail. The plan overlay uses cyan for walks, pink for doors and climbs and yellow for the lower hatch at the cut. All lengths below are game steps except where noted.

| Evidence | AC1 • clan hall | AC2 • barracks |
| --- | --- | --- |
| Pictures | [Joints](../../../art/concept/round10/checks/joints-ac1.png) · [Plan](../../../art/concept/round10/checks/plan-ac1.png) · [Placement](../../../art/concept/round10/checks/placement-ac1.png) · [Feet](../../../art/concept/round10/checks/feet-ac1.png) · [Data](../../../art/concept/round10/checks/ac1.json) | [Joints](../../../art/concept/round10/checks/joints-ac2.png) · [Plan](../../../art/concept/round10/checks/plan-ac2.png) · [Placement](../../../art/concept/round10/checks/placement-ac2.png) · [Feet](../../../art/concept/round10/checks/feet-ac2.png) · [Data](../../../art/concept/round10/checks/ac2.json) |
| Frame and scale | 1920 × 960 at 72.1875 px/step | 2172 × 724 at 88.2353 px/step |
| Joints + sole contacts | 126 + 19 = 145 good, 0 bad. Worst 1.444 px | 88 + 21 = 109 good, 0 bad. Worst <0.001 px |
| Support paths and walks | 97 rooted, 29 carried, 4 engaged piers, 0 doubles | 74 rooted, 8 carried, 9 engaged piers, 0 doubles |
| Plan | 8/8 including both climb slots | 10/10 plus 1/1 margin hatch |
| Placement | 113 good, 0 bad | 98 good, 0 bad |
| Ladder centres, hooks, feet | 2 axes at zero error. 4 hooks and 4 feet clear butt seams. Nearest hook 1.10 from a seam | 1 axis at zero error. 2 hooks on hatch irons, 2 feet on unspliced stock |
| Independent support clearance, min 0.43 | 0.440 and 1.041 | 0.704 |
| Brackets and spans | 6 brackets. Max projection/span 15.30%, depth/span 14.73%, height/clear 22.51%. 4 neighbouring pairs, min gap 5.61 widths. All 11 spans have two end bearings | No bracketed deck or hanging bridge. Slabs meet the wall and hatch ends |
| Openings | 3/3. Window 2.29 wide, sill 0.97 above bunk deck. One doorway and one barred arch at floor level | 6/6. Glass and far-view windows 1.17 and 2.03 wide, sills 0.94. Four doorways with thresholds |
| Ownership and overlap | 18 uses and owners, 23 overlap checks, quilts on chest and pot on hearth | 19 uses and owners, 25 overlap checks, kettle on stand and pot on hearth |
| Painted feet and bases | 23/23 plus 5/5 body soles. Table gap 0.125 | 24/24 plus 6/6 body soles. Table gap 0.215 |

The hall climbs stay on the game axes at x = 10 and 11. That intentional offset is 1.16 ladder widths. Each stands on its own centre line. The cut is mortised into one beam. The 0.215 seam minimum applies to butt joints. Rails, the supporting lips and their irons touch by design. The 0.43 side clearance is measured from the rail lines to other structure, excluding the receiving surfaces and fittings. The visible hook ends project a little farther. No span is under three support widths. I kept the numeric limits. I moved the bunk clear of a splice, raised the ribs, and moved the flag with its fixing. Every declared foot band or single base touched its receiver within 2 px, with zero projected error at sample precision. A cut’s lowest opaque pixel cannot show whether the viewer believes the object has weight.

### One light across the four planes

[AC1 before and after](../../../art/concept/round10/checks/world-ac1.png) · [AC2 before and after](../../../art/concept/round10/checks/world-ac2.png) · [AC1 numbers](../../../art/concept/round10/checks/world-ac1.json) · [AC2 numbers](../../../art/concept/round10/checks/world-ac2.json)

Each cell gives mean brightness / warm share / mean spread in 8 px squares. These use visible plane masks over each whole room. The planner's small AB1 patches are a different sample. The same mask is used on either side of the light pass. The pre-light view already contains contact shadows.

| Plane | AC1 before | AC1 after | AC2 before | AC2 after |
| --- | --- | --- | --- | --- |
| far | .201 / 1.0% / .026 | .157 / 0.0% / .020 | .283 / 0.0% / .024 | .222 / 0.0% / .018 |
| wall | .274 / 5.1% / .040 | .242 / 5.0% / .034 | .269 / 5.5% / .038 | .244 / 11.8% / .033 |
| structure | .271 / 35.5% / .057 | .219 / 29.9% / .045 | .260 / 11.2% / .044 | .199 / 8.2% / .034 |
| front | .336 / 79.5% / .106 | .306 / 70.8% / .091 | .341 / 77.2% / .107 | .307 / 68.5% / .092 |

| Test | AC1 before → after | AC2 before → after |
| --- | --- | --- |
| Wall detail divided by front detail, aim ≥ 1/3 | .376 → .367 | .359 → .353 |
| Brightness gap in shade / day / lamp, aim ≤ .100 | .133 / .043 / .047 → .098 / .046 / .048 | .081 / .137 / .085 → .071 / .042 / .057 |
| Warm wall and cold front shares | 5.1% / 11.8% → 5.0% / 16.3% | 5.5% / 13.5% → 11.8% / 19.0% |

The new drawing already reaches the detail threshold before lighting. The common light reduces the largest brightness gap in both rooms. It leaves a large colour split, especially in the hall where 70.8% of the front remains warm against 5.0% of the wall. The numbers support keeping both changes. They do not establish a single hand or simulate moving lights.

| [Window readings](../../../art/concept/round10/checks/measurements.json) | Quiet 10–35% | Busy 40–65% | Black 10–25% | Mirror ≤ .6 |
| --- | ---: | ---: | ---: | ---: |
| AC1 | 10.7% | 57.0% | 21.1% | .139 |
| AB1 reference | 17.0% | 41.3% | 17.7% | .197 |
| AC2 | 12.5% | 50.5% | 23.0% | .439 |
| AB2 reference | 11.5% | 43.0% | 21.9% | .407 |

### Standing rules by picture

| [Rule](ROOM-RULES.md) | AC1 • hall | AC2 • barracks |
| --- | --- | --- |
| 1. Approved look | Chipped slate, worn oak and red cloth hold. | Same sheets and finish. |
| 2. Built to stand | Two bearings per span. Stair joins the walk and slab. | Hatch irons bear on solid lips. The lid is upright. |
| 3. Materials | Iron reads separately from the stone surround. Some rib blocks stretch. | Wall plates, hearth and trough tie the materials together. |
| 4. Lived in | Food, repairs, laundry, watch and stores. | Sleeping, watch, wash and supper bays have distinct uses. |
| 5. Light and shadow | Three sources. The hot meal catches the eye. The gate foot gets dark. | Three sources. The high right bay is dim but readable. |
| 6. Machine signs | Partial. Uneven spans help. Chain ends and tally marks repeat. | Partial. Arch rhythm and recurring chips show the kit. |
| 7. True sizes | 0.65 × 1.15 squatters and 0.85 × 1.60 guards. | Same bodies at the second scale. |
| 8. Depth | Three ribs, two niches, one deep barred passage. | Five ribs and the distant vault add depth. The slab still dominates. |
| 9. Colour | Crimson repairs and cloth carry the accent. | Flag, blankets and painted clothing break up the blue. |
| 10. People in light | Outlines hold. The cooks take a very strong amber. | The top pair takes blue. The guard at the lamp looks warmer than the wall. |
| 11. Game plan | All 8 lines fit the cut. | 10 lines plus the margin hatch fit. |
| 12. One world | Partial. The detail and light targets pass. The timber and people still run warm. | Partial. Better colour crossing. Faces and iron edges remain much sharper than the stone. |
| 13. Placement | Staggered on purpose. Six small brackets clear the climb. | Centred through the hatch. The raised lid can look like a crate at quarter size. |
| 14. Real things | Feet, stacks and openings pass. The padlock may promise an interaction. | Feet, stacks and openings pass. The narrow door cuts can look shut. |

I inspected the finished board, both rooms, and the joint, plan, placement, foot and light pictures. The scripts caught deliberately broken cases and a repeat build matched all 38 PNG and JSON hashes. This is a concept review. No runtime integration or play test.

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

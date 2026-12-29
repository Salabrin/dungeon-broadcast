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

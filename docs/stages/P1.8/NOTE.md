# P1.8: A floor that is never the same

Fun question: when the building has a new size, shape and route every run, and its rooms are small, long, low and tall, is finding the way through it a fresh puzzle each time, and do a hall, a shaft and a flight of stairs play differently from one another?

Builder: Codex. Branch `stage/p1.8-floor-generator`, cut from `stage/p1.7-line-of-sight` once its fix round 1 is in. Lines marked (his) are Gilad's words; every other rule and number is the planner's, listed under "Assumed" below and in DECISIONS. Build them as written and say in the report where one felt wrong. Numbers live in `rules.ts`, room kinds in `content.ts`, words in `strings.ts`. Background, references and counts: [proposal](../../reference/RESEARCH-2026-12-12-map-layout.md). The target for variety is [board 20](../../reference/mocks/map-readability/Layout.dc.html) and the sketch behind it, [layout.mjs](../../reference/mocks/map-readability/layout.mjs) (`makeVaried`). The sketch is a picture to aim at, not code to port: it has no guaranteed route, doors, rubble or enemies. The look stays that of board 14b and P1.3.

This is a large stage. Build it in the order under "Order of work" and commit at each step.

## Scope

1. **One grid.** A cell is 4 steps wide and half a storey high. Every room is a box of whole cells, so walls, floors and doorways line up. Today's room is 2 cells by 2. A room has one floor, at its bottom, and positions on it are whole steps as today; `RULES.steps` stops being the width of every room.
2. **Room kinds with their own sizes** (his: "different room sizes, layout, taller rooms, shorter rooms, rooms with a ladder in them, rooms that are dining halls"). A table in `content.ts`, names and art stand-ins: small room 2 by 2; closet 2 by 1; workroom 3 by 2; long room 4 or 5 by 2; loft 3 to 5 by 1; hall 4 to 6 by 3; gate hall 5 or 6 by 3 or 4; cistern 3 by 4; shaft 1 by 4 to 12. Widths are 8 to 24 steps; heights are half, one, one and a half and two storeys. "A tall room can just be a tall room" (his): nothing happens up its walls or on its ceiling in this stage.
3. **A floor generator** (his: "we need a dedicated map generator system. I don't want a fixed number or fixed layout. I want a system that generated levels so each run feels new and unique"). It replaces `generateFloor` and its fixed skeleton, in its own module.
   - **The seed decides:** the building's proportions, from at least four plans (long and low; deep, with the start at the top and the gate at the bottom; a block; a warren of small rooms); its outline, by leaving parts as solid rock; which end the start is at; the mix of room kinds; which rooms join and how.
   - **Every floor has:** 20 to 34 rooms in a building 64 to 160 steps wide and 2.5 to 6 storeys deep. Every room reachable. A way from the start to the gate with no rubble, sealed wall or hidden passage on it (his rule: always a path that needs no tool). The gate in a gate hall, the big room farthest from the start, at least 72 steps of walking away. At least one loop on the way, so there is a choice of route. Dead ends, sealed rooms behind cracked walls at their tips, rubble, hidden passages, the early weapon and armour, the pickaxe in the first half, the store room, doors and hatches shut or open, patrol runs: all as today's rules, with today's counts scaled by the number of rooms.
   - **Enemy levels** rise with the walk from the start at today's rate: 1 plus 0.45 for every 8 steps of the shortest way, capped as today; the gate keeps its extra level. Today this is counted by column.
   - The same seed gives the same floor. No `Math.random`.
4. **Five ways from room to room.**
   - A doorway on one level, with or without a door, as today.
   - A hatch and its ladder between a room and the one above, as today. The ladder is as long as the lower room is high: 4 steps of climbing for each half storey (today's 8 a storey).
   - **Stairs** (his: "Stairs do the exact thing that ladders do just connect in a different way"): between rooms side by side whose floors are half a storey apart. Every ladder rule holds: the climb costs the same steps, a door at the top shuts, opens, is peeped through, boarded and broken like a hatch, and a line of sight passes only as [P1.7](../P1.7/NOTE.md) item 1 says for a ladder.
   - A ladder up a wall to a doorway (his: "rooms with a ladder in them"): inside a room at least a storey and a half high, to a room beside it whose floor is a storey or more up. Same rules as a hatch ladder, with a door in the doorway.
   - A shaft: a room one cell wide with one ladder and a doorway at each floor it serves. No enemies or containers start in it.
5. **Fights on stairs and ladders** (his: "fights can happen on stairs. On ladder you can only take damage but not deal it"). On stairs a fight is as on a floor. Whoever is on a ladder, Mara or an enemy, cannot strike and can be struck by anyone within fight reach. Caught on a ladder, she climbs on to the end she was heading for and fights from there; a retreat is still hers to order. In the code today she strikes from a ladder.
6. **Distance is counted in steps.** Her own sight, hearing, the hunch range, how near a hunter must be and when it gives up, and the noise of digging are counted in rooms today. Each becomes today's number times 8, in steps, measured the way it is measured today. List each conversion in the note. Walking time and stamina by the step are unchanged.
7. **A bigger room holds more to search.** Ordinary: one container for every 4 steps of width. Cluttered: five for every 8 steps, at most 10. Bare: none. One group of enemies to a room, sized as today.
8. **Drawing.** The cut-open building of P1.3 and P1.4 at the new sizes: shared walls and slabs, solid rock as stone, a hall plainly tall and a loft plainly low, stairs drawn as stairs, a ladder up a wall, a shaft. Stand-in art may stretch or repeat. The far zoom fits the whole building whatever its size. Hover, tap to move and acting on things as P1.5 and P1.6, on a phone too.
9. **The opening line** names where the gate lies from the start (left, right or below), truthfully. Today it always says "far to the right".
10. **Carried over, and checked on the new floors:** doors and hatches (P1.6), line of sight, notice and chases (P1.7), camps anywhere but at an opening, barricades and rubble in any opening, cracked walls at marked spots, viewers, gifts, hunches by container, the pack. The save version goes up; an older save is replaced by a fresh floor as today.
11. **Automated players** (`tools/botlib.ts`): they find their way on the new graph. Where a policy heads right by column today it heads the way the opening line names. Nothing else in the policies changes. `npm run bot` adds per floor: the plan, rooms, the building's width and depth, steps from the start to the gate, enemy groups, experience on offer, Mara's level at the gate.

## Order of work

1. The generator and room kinds as data, with its tests and the sheet of floors (see Checks). 2. Walking, positions, sight and the conversions to steps on the new floors. 3. The view. 4. Stairs, ladders up a wall, shafts. 5. Fights on stairs and ladders. 6. Automated players and captures. If the stage cannot be finished in one go, push at one of these boundaries and report what is in and what is not.

## Out of scope

Holes at any spot, the pickaxe mode, dropping and the daze, building a way down (the next stage). Walkways inside a tall room, chandeliers, enemies on a ceiling, hidden nooks. Locks and keys. Weapon reach. Contents that depend on the kind of room. New art or sound. The issues Gilad found playing P1.6, which come after this stage. Tuning to rescue a bot result.

## Checks

- **Generator**, on seeds 1 to 200: every line of "Every floor has"; the same seed twice gives the same floor; among seeds 1 to 30 no two floors have the same outline and room boxes, and every plan occurs. A table in the note: plan, building size, rooms, steps from start to gate, for seeds 1 to 30.
- **A sheet of floors**: a `tools/` script that draws seeds 1 to 12 as whole floors at the far zoom into `artifacts/`, taken from the running game. Look at it against board 20. The planner shows it to Gilad.
- Tests for items 4 to 7: each way between rooms and its walking cost; a door on stairs shut, opened, peeped, boarded, broken; sight on stairs, on a ladder up a wall and in a shaft; no strike from a ladder for her and for an enemy, a strike from the head of a ladder at someone on it, a fight on stairs; each conversion to steps; containers by width.
- `npm run bot 30` before (the P1.7 tip) and after, every line and the new counts, as `BOT.md` in this folder, with the same figures for today's floors beside them. Report what you get; do not tune. If careful no longer finishes every floor, say so first, with the seeds and what happened.
- `npm run build`, then `npm run shot` on both renderers. New pictures by real clicks at 0.62 and 1.55 and on a phone: a hall, a loft, a shaft, stairs with the door open and shut, a ladder up a wall, a fight on stairs, Mara struck on a ladder, a deep building and a long one at the far zoom. Older suites that name rooms by number or column need new fixtures: re-base them on a fixed seed, never change what a check asks, and list every one you re-based.
- A warning or a console error is a defect.

## Assumed by the planner (say if any is wrong)

1. The bounds: 20 to 34 rooms, the building's width and depth, 72 steps to the gate. Floors now differ in length, from about two thirds of today's to a little longer.
2. The four plans, and that the start is at an end or the top, never in the middle.
3. Stairs can have a door at the top; a line of sight treats them as a ladder.
4. The ladder rule holds for enemies too, and she climbs on to the end she was heading for.
5. Enemy levels by steps walked at today's rate, so a short floor ends at a lower level than a long one.
6. Group sizes as today, so a floor with fewer rooms has fewer fights and less experience. This is the number most likely to need a fix round.
7. Containers by width, with the cap of 10.
8. No enemies start in a shaft.
9. The opening line gives the gate's direction away, as it does today.

## Deliver

Push the branch, fill in the section below, report. Do not merge, and do not edit STATUS or DECISIONS; list what you had to choose under "Assumed by the builder".

---

Built: not yet
Results:
Known wrong:
Verdict: not played yet

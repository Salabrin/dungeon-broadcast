# P1.8: A floor that is never the same

Fun question: when the building has a new size, shape and route every run, and its rooms are small, long, low and tall, is finding the way through it a fresh puzzle each time, and do a hall, a shaft and a flight of stairs play differently from one another?

Builder: Codex. Branch `stage/p1.8-floor-generator`, cut from `stage/p1.7-line-of-sight` once its fix round 1 is in. Lines marked (his) are Gilad's words; every other rule and number is the planner's, listed under "Assumed" below and in DECISIONS. Build them as written and say in the report where one felt wrong. Background, references and counts: [layout proposal](../../reference/RESEARCH-2026-12-12-map-layout.md) and [generation research](../../reference/RESEARCH-2026-12-12-generation.md) (read "A system for this game" in the second). The target for variety is [board 20](../../reference/mocks/map-readability/Layout.dc.html). Two throwaway sketches stand behind the counts: [layout.mjs](../../reference/mocks/map-readability/layout.mjs) (`makeVaried`, packing and joining) and [cast.mjs](../../reference/mocks/map-readability/cast.mjs) (casting room kinds by rules). They are pictures to aim at, not code to port: neither has a guaranteed route, doors, rubble or enemies. The look stays that of board 14b and P1.3.

**Reworked 2026-12-12** on his message about the generator (quoted in item 3) and the research. The order of passes in item 3 is his pick of 2026-12-12, "Pack the building, then cast rooms".

This is a large stage. Build it in the order under "Order of work" and commit at each step.

## Scope

1. **One grid.** A cell is 4 steps wide and half a storey high. Every room is a box of whole cells, so walls, floors and doorways line up. Today's room is 2 cells by 2. A room has one floor, at its bottom, and positions on it are whole steps as today; `RULES.steps` stops being the width of every room.
2. **One weighted table for every draw** (his: "we need weighted randoms for a lot of things... a robust system that can be easily modified, expanded, and balanced"). One helper in `src/sim`, used by every pass below and by nothing outside the sim.
   - A table is a list of entries. An entry has what it gives, a weight, and optionally a condition; `nothing` is an entry like any other; an entry may be another table; a table may be rolled more than once.
   - A weight is a word or a number. The words and their numbers live in `rules.ts`: common 10, uncommon 4, rare 1.5, very rare 0.4. An entry whose condition fails, or whose weight is 0, is removed before the roll.
   - Conditions: only the ones this stage uses (the room's level, how far the room is from the start, the room kind). Add a condition when a table needs it, not before.
   - **Every odds number that `floorgen.ts` holds in its code today moves into a table or `rules.ts` at the same value**: what a room starts with (a find 12, supplies 12, enemies 76; the first two not beside the start), a find with enemies (1 in 2), a supply crate with enemies (1 in 5), bare, ordinary or cluttered (even thirds), the enemy kind by level (even), the group size, draughts, a door shut or open. List each in the note with its old line. After this stage nobody edits generator code to change how common something is.
   - The tables are content: `content.ts`, or files beside it if it outgrows one file. No table inside generator code.
3. **A floor generator** (his: "we need a dedicated map generator system. I don't want a fixed number or fixed layout. I want a system that generated levels so each run feels new and unique"; and for the map: "interconnecting archtypes in a sensible manner... clear rules on blacklisting types of room from connecting to each other, making some connection rare"). It replaces `generateFloor` and its fixed skeleton, in its own module, as five passes that each read their own table:
   - **Pack.** The seed draws a plan from a weighted table of at least four (long and low; deep, with the start at the top and the gate at the bottom; a block; a warren of small rooms), a building size, and packs boxes and solid rock on the grid. Which end the start is at is drawn too. Box sizes come from a weighted table per plan: widths 2 to 6 cells, heights 1 to 4, and shafts 1 cell wide.
   - **Join.** Find every place two boxes could be joined (item 4 says which way fits which pair). Open enough to reach every room, then a share of the rest so there is at least one loop on the way to the gate. Where two ways fit, a weighted table picks.
   - **Cast.** Every box gets a **room kind** from the table in item 3a. Kinds a floor must have go first, each on a spot its `where` allows; then every other box, walking out from the start, by weight, counts and pair rules. If nothing is allowed for a box, the kind marked as the fallback is used.
   - **Fill.** As today's rules and odds, read from the tables of item 2: one group of enemies to a room, sized as today; dead ends, rubble, hidden passages, the early weapon and armour, the pickaxe in the first half of the way, doors and hatches shut or open, patrol runs, with today's counts scaled by the number of rooms; a store room and a sealed room hold what they hold today. Contents do not yet depend on the room kind (the next stage).
   - **Check.** Every line of "Every floor has" below. A floor that fails is made again from the same seed's next try; the same seed always ends on the same floor. At most 50 tries, then a plain fallback floor and a logged error. The census reports tries and reasons.
   - **Every floor has:** 20 to 34 rooms in a building 64 to 160 steps wide and 2.5 to 6 storeys deep. Every room reachable. A way from the start to the gate with no rubble, sealed wall or hidden passage on it (his rule: always a path that needs no tool). The gate in a gate hall at least 72 steps of walking from the start. At least one loop on the way. Every "exactly" and "at most" of item 3a. No pair marked `never` joined by an opening.
   - **Enemy levels** rise with the walk from the start at today's rate: 1 plus 0.45 for every 8 steps of the shortest way, capped as today; the gate keeps its extra level. Today this is counted by column.
   - No `Math.random`.
3a. **Room kinds and pair rules, as data** (his: "different room sizes, layout, taller rooms, shorter rooms, rooms with a ladder in them, rooms that are dining halls"). A room kind has a name, the box sizes it fits, a weight, how many a floor may hold, and where it may sit. Sizes are cells wide by cells high. All names are stand-ins; the name is what hover shows.

   | Kind | Fits | Weight | A floor | Where |
   |---|---|---|---|---|
   | start room | 2 to 4 by 2 to 3 | | exactly 1 | set by the plan |
   | gate hall | 4 to 6 by 2 to 4 | | exactly 1 | the fitting box farthest from the start |
   | store room | 2 to 4 by 2 | | exactly 2 | off the shortest way to the gate, 2 rooms or more from the start (today: one on each detour) |
   | sealed room | 2 to 3 by 1 to 2 | | 2 to 3 | a dead end 3 rooms or more from the start, behind a cracked wall (today: three); the join pass leaves dead ends for them |
   | shaft | 1 by 4 or more | | as packed | |
   | plain room (the fallback) | any | common | | |
   | closet | 2 by 1 to 2 | common | | |
   | bunk room | 3 to 5 by 2 | common | | |
   | crawlspace | 3 to 6 by 1 | common | | |
   | workshop | 3 to 4 by 2 | uncommon | | |
   | kitchen | 2 to 4 by 2 | uncommon | at most 2 | |
   | pantry | 2 by 1 to 2 | uncommon | at most 2 | |
   | cells | 2 to 3 by 2 | uncommon | at most 3 | |
   | guard post | 2 to 3 by 2 | uncommon | at most 2 | |
   | dining hall | 4 to 6 by 2 to 3 | uncommon | at most 1 | |
   | great hall | 4 to 6 by 3 to 4 | uncommon | at most 1 | |
   | cistern | 3 to 4 by 3 to 4 | uncommon | at most 1 | |

   A pair rule is between two kinds joined by an opening: `never`, or a number that multiplies the weight (under 1 makes the pairing rare, over 1 liked). To start: kitchen with dining hall 6; pantry with kitchen 6; guard post with cells 3; bunk room with bunk room 0.3; closet with closet 0.3; crawlspace with crawlspace 0.2; kitchen with kitchen never; cells with dining hall never; great hall with dining hall never. Two kinds marked `never` may share a wall with no way through it.

   "A tall room can just be a tall room" (his): nothing happens up its walls or on its ceiling in this stage. **To add a room kind is one row and its pair rules, with no generator code.** A test proves it: a kind added in the test's own data turns up on floors.
3b. **The data is checked, and a census counts it.**
   - A check that runs with the tests and fails with the line at fault: a name in a table that does not exist; a kind that fits no box any plan packs; a kind with "exactly" or "at least" that 200 seeds cannot place; a table whose entries can all be removed at once.
   - `npm run floors [n]` (a script in `tools/`, default 200 seeds) prints: for each room kind, on what share of floors and how many a floor (average, least, most); each pair with a rule and how often it was joined; each way between rooms a floor; enemy groups, enemies, experience on offer, finds and supplies a floor; tries a floor and what threw floors away; how often the fallback kind was used. Put its output in the note as `FLOORS.md`. This is the tool the director and the planner balance with: make it easy to read.
4. **Five ways from room to room.**
   - A doorway on one level, with or without a door, as today.
   - A hatch and its ladder between a room and the one above, as today. The ladder is as long as the lower room is high: 4 steps of climbing for each half storey (today's 8 a storey).
   - **Stairs** (his: "Stairs do the exact thing that ladders do just connect in a different way"): between rooms side by side whose floors are half a storey apart. Every ladder rule holds: the climb costs the same steps, a door at the top shuts, opens, is peeped through, boarded and broken like a hatch, and a line of sight passes only as [P1.7](../P1.7/NOTE.md) item 1 says for a ladder.
   - A ladder up a wall to a doorway (his: "rooms with a ladder in them"): inside a room at least a storey and a half high, to a room beside it whose floor is a storey or more up. Same rules as a hatch ladder, with a door in the doorway.
   - A shaft: a room one cell wide with one ladder and a doorway at each floor it serves. No enemies or containers start in it.
5. **Fights on stairs and ladders** (his: "fights can happen on stairs. On ladder you can only take damage but not deal it"). On stairs a fight is as on a floor. Whoever is on a ladder, Mara or an enemy, cannot strike and can be struck by anyone within fight reach. Caught on a ladder, she climbs on to the end she was heading for and fights from there; a retreat is still hers to order. In the code today she strikes from a ladder.
6. **Distance is counted in steps.** Her own sight, hearing, the hunch range, how near a hunter must be and when it gives up, and the noise of digging are counted in rooms today. Each becomes today's number times 8, in steps, measured the way it is measured today. List each conversion in the note. Walking time and stamina by the step are unchanged.
7. **A bigger room holds more to search.** Ordinary: one container for every 4 steps of width. Cluttered: five for every 8 steps, at most 10. Bare: none. One group of enemies to a room, sized as today. Counted by the planner: today's 32-room floor starts with 19.3 groups and 699 experience on offer (boss apart), 23 finds and 20 supplies; the same odds on a floor of about 24 rooms give about 13 groups and about 480 experience. That gap is expected in this stage. Report it; do not close it.
8. **Drawing.** The cut-open building of P1.3 and P1.4 at the new sizes: shared walls and slabs, solid rock as stone, a hall plainly tall and a loft plainly low, stairs drawn as stairs, a ladder up a wall, a shaft. Stand-in art may stretch or repeat. The far zoom fits the whole building whatever its size. Hover, tap to move and acting on things as P1.5 and P1.6, on a phone too.
9. **The opening line** names where the gate lies from the start (left, right or below), truthfully. Today it always says "far to the right".
10. **Carried over, and checked on the new floors:** doors and hatches (P1.6), line of sight, notice and chases (P1.7), camps anywhere but at an opening, barricades and rubble in any opening, cracked walls at marked spots, viewers, gifts, hunches by container, the pack. The save version goes up; an older save is replaced by a fresh floor as today.
11. **Automated players** (`tools/botlib.ts`): they find their way on the new graph. Where a policy heads right by column today it heads the way the opening line names. Nothing else in the policies changes. `npm run bot` adds per floor: the plan, rooms, the building's width and depth, steps from the start to the gate, enemy groups, experience on offer, Mara's level at the gate.

## Order of work

1. The weighted table, with today's odds moved into it on today's floor: tests and bots must not change beyond what a different order of random draws explains. 2. The generator's five passes, room kinds and pair rules as data, the data check, the census, its tests and the sheet of floors (see Checks). 3. Walking, positions, sight and the conversions to steps on the new floors. 4. The view. 5. Stairs, ladders up a wall, shafts. 6. Fights on stairs and ladders. 7. Automated players and captures. If the stage cannot be finished in one go, push at one of these boundaries and report what is in and what is not.

## Out of scope

Holes at any spot, the pickaxe mode, dropping and the daze, building a way down (the next stage). Walkways inside a tall room, chandeliers, enemies on a ceiling, hidden nooks. Locks and keys. Weapon reach. Contents that depend on the kind of room: slots, hidden things, contents tables by kind, a budget for the floor (the stage after this one). Hand-made room patterns. An editor in the game. New art or sound. The issues Gilad found playing P1.6, which come after this stage. Tuning to rescue a bot result.

## Checks

- **Generator**, on seeds 1 to 200: every line of "Every floor has", so no `never` pair joined and every count of item 3a held; the same seed twice gives the same floor; the fallback kind used on fewer than 1 box in 50; fewer than 1 floor in 10 made again (say the figure); among seeds 1 to 30 no two floors have the same outline and room boxes, and every plan occurs. A table in the note: plan, building size, rooms, steps from start to gate, for seeds 1 to 30.
- **The weighted table**: a word and its number give the same draw; a weight of 0 and a failed condition are never drawn; `nothing` is drawn at its share; a table inside a table; 10,000 draws land within two points of each entry's share. The data check of item 3b, with one test for each kind of fault.
- **The census**, `npm run floors`, in the note as `FLOORS.md`.
- **A sheet of floors**: a `tools/` script that draws seeds 1 to 12 as whole floors at the far zoom into `artifacts/`, taken from the running game, with each room's kind written on it. Look at it against board 20. The planner shows it to Gilad.
- Tests for items 4 to 7: each way between rooms and its walking cost; a door on stairs shut, opened, peeped, boarded, broken; sight on stairs, on a ladder up a wall and in a shaft; no strike from a ladder for her and for an enemy, a strike from the head of a ladder at someone on it, a fight on stairs; each conversion to steps; containers by width.
- `npm run bot 30` before (the P1.7 tip) and after, every line and the new counts, as `BOT.md` in this folder, with the same figures for today's floors beside them. Report what you get; do not tune. If careful no longer finishes every floor, say so first, with the seeds and what happened.
- `npm run build`, then `npm run shot` on both renderers. New pictures by real clicks at 0.62 and 1.55 and on a phone: a hall, a loft, a shaft, stairs with the door open and shut, a ladder up a wall, a fight on stairs, Mara struck on a ladder, a deep building and a long one at the far zoom. Older suites that name rooms by number or column need new fixtures: re-base them on a fixed seed, never change what a check asks, and list every one you re-based.
- A warning or a console error is a defect.

## Assumed by the planner (say if any is wrong)

1. The bounds: 20 to 34 rooms, the building's width and depth, 72 steps to the gate. Floors now differ in length, from about two thirds of today's to a little longer.
2. The four plans, and that the start is at an end or the top, never in the middle.
3. The order of passes inside his pick "Pack the building, then cast rooms": pack, join, cast, fill, check.
4. The seventeen room kinds, their sizes, weights and counts, and the nine pair rules. They are stand-ins to prove the tables work; which kinds the game has is the director's to say, and he has not been asked yet. Counted on the sketch (200 floors): a gate hall 2 cells high always has a box, one 3 high would not on 1 floor in 10; 1 floor in 7 packs fewer than two small dead ends, which is why the join pass must leave them. Where the two store rooms may sit is reasoned, not counted.
5. "Connecting" means joined by an opening; a wall between two `never` kinds is allowed.
6. Five weight words with numbers behind them; a failed floor is made again and the player never sees it.
7. Stairs can have a door at the top; a line of sight treats them as a ladder.
8. The ladder rule holds for enemies too, and she climbs on to the end she was heading for.
9. Enemy levels by steps walked at today's rate, so a short floor ends at a lower level than a long one.
10. Group sizes and odds as today, so a floor with fewer rooms has fewer fights and less experience (about 13 groups against 19). His pick of 2026-12-12, "A budget for the whole floor", is built in the next stage, with what is in a room. This is the number most likely to need a fix round.
11. Containers by width, with the cap of 10.
12. No enemies start in a shaft.
13. The opening line gives the gate's direction away, as it does today.

## Deliver

Push the branch, fill in the section below, report. Do not merge, and do not edit STATUS or DECISIONS; list what you had to choose under "Assumed by the builder".

---

### Step 1 on the P1.7 floor

Against `87a28b8`, all 200 initial states including RNG matched byte for byte. 277/277 tests. Old `floorgen.ts` lines and odds moved to floorContent, rules and the shared even draw:

- 24 names without replacement, 52 span and 58 side even. 112 tier rounds odd half-levels up half the time, 115 even unused item at tier or below if exhausted.
- 134–139 find/supplies/group 12/12/76, group only next to start. 141–144 even eligible foe, solo at level one else one/two even, 0.65 share in pairs. 145 bonus find 1/2, 149 supplies 1/5.
- 161 pickaxe site, 163 marks, 173 patrol length 2–4, 180 next stop, 186 pouch site and 237 passage even. 167 and 188 uniform search ticket, pouch restricted to success. 190–191 draught on floor 24%, search 30%, health/tonic even. 196 shut 50%, hatch shut, patrol route opened afterwards.

Built: not yet
Results:
Known wrong:
Verdict: not played yet

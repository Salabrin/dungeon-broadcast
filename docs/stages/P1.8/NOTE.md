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

**Careful fell from 30/30 to 28/30.** Both failures hit 240 minutes. On seed 14, level 4 Mara kept losing to the level 8 gatekeeper (335 knockouts). On seed 24 she kept returning at level 3 to two level 7 wardens in room 11 (349 knockouts). She never entered the gate hall there. See [all runs and paired floor figures](BOT.md).

### Builder results

Implemented on `stage/p1.8-floor-generator` from `87a28b8`, with main `b51a9e3` merged into the stage. The game footer reads **Prototype build 02c380d (2026-12-12 14:52 UTC)**. Later commits cover captures, evidence, tests and whitespace. The candidate does not meet the green build bar.

### Step 1 on the P1.7 floor

At `37228ac`, before replacing the old floor, the full 30-seed bot output matched `87a28b8` exactly and all 200 initial states including RNG matched byte for byte. 277/277 tests. Old `floorgen.ts` lines and odds moved to floorContent, rules and the shared even draw:

- 24 names without replacement, 52 span and 58 side even. 112 tier rounds odd half-levels up half the time, 115 even unused item at tier or below if exhausted.
- 134–139 find/supplies/group 12/12/76, group only next to start. 141–144 even eligible foe, solo at level one else one/two even, 0.65 share in pairs. 145 bonus find 1/2, 149 supplies 1/5.
- 161 pickaxe site, 163 bare/ordinary/cluttered, 173 patrol length 2–4, 180 next stop, 186 pouch site and 237 passage even. 167 and 188 uniform search ticket, pouch restricted to success. 190–191 draught on floor 24%, search 30%, health/tonic even. 196 shut 50%, hatch shut, patrol route opened afterwards.

### Generator and play

The [census](FLOORS.md) covers seeds 1 to 200. All 200 repeated exactly and met the floor rules. All four plans occurred in the first 30, with 30 different sets of boxes. Mean tries were 1.09. Eighteen floors (9%) needed another try. Nine lacked a store room site, three lacked a sealed room site, four lacked shortcuts and two had a short gate walk. No emergency floor and no forced fallback in 5,193 boxes. The table picked plain room normally 1,961 times.

| Mean per floor, seeds 1 to 200 | P1.7 | P1.8 | Change |
|---|---:|---:|---:|
| Rooms | 32 | 25.96 | -6.04 |
| Groups excluding boss | 19.34 | 14.79 | -4.55 |
| XP excluding boss | 699.48 | 636.36 | -63.12 |
| Finds | 23.28 | 20.06 | -3.22 |
| Supplies | 19.88 | 16.16 | -3.72 |

The combat gap is smaller than the estimate of about 13 groups and 480 XP. There are fewer early fights to level on, and the same XP is worth little if the enemies offering it are already too strong. I left the levels, odds and policy priorities alone.

| Policy | Finished before / after | Knockouts per floor before / after |
|---|---:|---:|
| Careful | 30 / 28 | 0.3 / 26.7 |
| Hands | 30 / 29 | 0.3 / 16.2 |
| Tool | 30 / 29 | 0.3 / 15.7 |
| Builder | 30 / 29 | 0.4 / 13.0 |
| Rush | 2 / 0 | 221.9 / 302.7 |
| Bold | 30 / 29 | 0.6 / 18.7 |

Seed 24 also stopped hands, tool, builder and bold. Seed 6 makes the problem with assumptions 1, 9 and 10 particularly clear. The building is only 92 steps wide but the gate walk is 237 steps. Even at level 2 Mara repeatedly faced a pair of level 6 hounds. Careful eventually finished with 102 knockouts in 140.4 minutes. Counting every climb and detour at the old rate while keeping one group per room can make the main route a series of losing retries. I would look at where experience is reachable before each jump in level when the floor budget is designed.

### First thirty floors

The walk counts steps from start room centre to gate hall centre.

| Seed | Plan | Steps wide | Storeys | Rooms | Walk to gate |
|---:|---|---:|---:|---:|---:|
| 1 | block | 88 | 4 | 24 | 154 |
| 2 | block | 80 | 3.5 | 26 | 93 |
| 3 | block | 88 | 4 | 25 | 90 |
| 4 | warren | 88 | 3 | 22 | 121 |
| 5 | block | 104 | 3.5 | 27 | 170 |
| 6 | block | 92 | 4 | 21 | 237 |
| 7 | long | 112 | 3 | 25 | 130 |
| 8 | long | 136 | 2.5 | 25 | 179 |
| 9 | long | 152 | 2.5 | 27 | 178 |
| 10 | warren | 100 | 3.5 | 25 | 164 |
| 11 | block | 88 | 4 | 25 | 126 |
| 12 | deep | 64 | 5.5 | 27 | 145 |
| 13 | block | 88 | 3.5 | 22 | 121 |
| 14 | deep | 64 | 5.5 | 26 | 121 |
| 15 | long | 124 | 2.5 | 31 | 144 |
| 16 | block | 96 | 4.5 | 31 | 131 |
| 17 | block | 84 | 4 | 24 | 103 |
| 18 | deep | 76 | 5.5 | 27 | 98 |
| 19 | long | 124 | 2.5 | 24 | 137 |
| 20 | warren | 120 | 3.5 | 23 | 150 |
| 21 | long | 124 | 3 | 26 | 180 |
| 22 | block | 84 | 3.5 | 25 | 122 |
| 23 | long | 120 | 3 | 25 | 153 |
| 24 | deep | 80 | 5 | 24 | 172 |
| 25 | block | 96 | 4 | 25 | 167 |
| 26 | block | 96 | 4 | 25 | 157 |
| 27 | deep | 64 | 5 | 24 | 118 |
| 28 | warren | 96 | 3 | 26 | 150 |
| 29 | long | 108 | 2.5 | 24 | 123 |
| 30 | warren | 96 | 3 | 29 | 104 |

### Checks and known problems

- Typecheck and `npm run build` passed. Vitest passed 307/310 tests in 20 fully passing files out of 23. All 35 new tests passed, including 10,000 weighted draws, data faults, a new kind supplied only by a test, each crossing in both directions, sight, door actions, ladder combat, ranges and containers. The final expanded distance and hidden-pair checks passed on rerun (9/9 generator and data tests).
- The extra `npm run docs:check` passed on the tracked LF files from a Git export. On this Windows checkout CRLF makes the unchanged DECISIONS file 12,296 bytes, eight over its cap. The main branch blob is 12,245 bytes. STATUS and DECISIONS match main.
- The three original progress tests first fail on seed 6. `tests/sim.test.ts:171` expects careful below 45 minutes. `tests/senses.test.ts:160` expects a win without searching within 45. `tests/walls.test.ts:216` expects hands to finish without a pick or knocking through a wall within 60. No test skipped, no limit or assertion relaxed. These loops stop at the first failure. The separate bot run exercised every seed and policy.
- `npm run shot` completed 18/18 suites per renderer at 1.00x. The default run used the 17 older suites plus the new suite separately. SwiftShader ran all 18 together. I reviewed contact sheets for all 403 images on each renderer, plus selected full captures. Each set includes 40 P1.8 pictures covering desktop and phone at 0.62 and 1.55 and the two whole-floor fits. No console errors. The default renderer had no warnings. SwiftShader logged 72 GPU stall due to ReadPixels warnings, four per suite. A blank WebGL control with no game also produced four. This renderer warning remains open.
- On the default renderer I ran the first minute of seed 3 at 1x, including the stair door, a fight, search, pack and return to camp. One kill and no knockout. On fresh seed 19, 50 browser orders with the clock advanced between them reached the floor-cleared screen in 445.2 game seconds. The old click route ran separately on its fixed layout. Old saves were replaced by a fresh v14 floor. On deep seed 12 the full v14 state after five seconds matched across browser reload.
- `npm run sheet` writes `artifacts/floors.png` from the running build with all rooms revealed for inspection. Against board 20, compare the low stretch of seed 9 with the vertical run of 12 and short rooms of 4. The silhouettes differ clearly. Many plain rooms repeat the same props, low rooms squeeze them, and steps sometimes cross them. At phone fit the long floor is tiny. At 1.55 on phone the exhaustion badge can intercept the middle of the ladder. Tapping exposed rungs worked. The two figures also overlap at the head of a climb.
- The new capture uses prepared states on generated floors, then mouse clicks or touch for the action. During setup I moved sheet assembly to a separate page, picked a seed with a wall ladder and used the exposed rungs for the phone tap. Phone checks used browser emulation.

### Older suites using fixed layouts

The test-only `tests/fixed-floor.ts` keeps the weighted P1.7 layout and original seeds for checks tied to numbered rooms, old routes, timings and exact fingerprints. It runs the current simulation. The direct and indirect users through `open-doors` and the cleared rubble fixtures are listed below. Fresh bot and natural-play checks use the new generator.

- Vitest in `src/sim` covers gifts and viewers. In `tests` the suites are action-points, bot-pack, camp, doors, line-of-sight, living, pack, play-notes, room-steps, second-play, senses, show, sight, sim, stop and walls.
- Browser fixtures in `tools` cover `shot.mjs` (pack and opening) and the shot modules actions, fixed-actions (through its parent), cut-open, doors, fix-room, gift-awards, gifts, line, on-the-floor, play-notes, room-steps, second-play, senses, show, sight, slots, viewers and walls.

## Assumed by the builder

- Four plans start equally likely. Their tables choose stack counts, depths, dimensions and shaft odds. The packer reserves suitable ends and some two-cell-high boxes, varies rock above and below the stacks and mirrors the building. Deep plans split the broad stack above the bottom hall. The opening names the actual side or says below for a deep plan.
- Connect the core with a random spanning tree, leave small leaves for the sealed rooms and add spare connections including a loop along the route. A shared side, rise or shared slab determines the eligible way. With the current dimensions these cases are exclusive, so the way table has one eligible entry per pair. Shafts take precedence at their ports. Pair multipliers multiply across assigned neighbours. Forbidden pairs apply to generated openings including hidden passages and cracked walls. Digging new openings is outside this stage.
- The shortest walk tracks each arrival step and counts horizontal travel plus four steps per cell of rise. Use the route before rubble and leave that route clear. A shaft has a common foot so going between two upper exits can require going down and back up. Store and sealed room distance limits use room hops. Round scaled counts against 32 rooms and keep at least two sealed rooms. Keep cleaver, pot and vest within three rooms and the pickaxe in the first half by steps. After 50 failed attempts log an error and use the checked seed 1 layout with optional kinds made plain.
- One old room of range is eight steps. Sight 2 becomes 16, with another 8 per point of sight on gear. Hearing and hunch each add 2 to sight, giving 32 at base. Hunter range 2 becomes 16, give-up distance 4 becomes 32 and digging noise 3 becomes 24. Keep the existing obstruction rules and lost-chase check. A step costs 3/8 second and 4/8 stamina. Ordinary containers use width divided by four, cluttered rounds five per eight down and caps at ten. Shafts are bare.
- Raised side doors use hatch interactions. An interrupted climb continues to the intended landing unless ordered away. Bot navigation can cross a known open exit into darkness when the next room is beyond sight. Rush ranks progress along the direction named at the start.

**Verdict pending.** The planner has the candidate for review. Gilad has not played or accepted it. Compare crossing a guarded stair with climbing to a guarded landing and judge whether finding the route feels different across plans.

## Fix round 1

[FIX-1](FIX-1.md) supersedes item 3's level formula and planner assumption 9. The results above describe the original candidate. The new footer reads **Prototype build 81f7524 (2026-12-12 19:26 UTC)**.

- Enemy levels now use each room's shortest walk divided by the gate walk, multiplied by `RULES.gateDepth` (11) and the existing 0.45. Round down, add one and keep the cap of 8. The gatekeeper's extra level takes it from 5 to 6. Rooms beyond the gate distance continue to scale. I changed the old per-eight-step assertion in `tests/generation.test.ts` to check the replacement rule for every room on seeds 1 to 200. It failed against the old code. No progress assertion or other tuning number changed.
- `npm test` passed 310/310 in 23 files. `npm run build` passed. In [both complete bot runs](BOT.md#fix-round-1), careful improved from 28/30 to 30/30 with zero knockouts after the fix. Its mean was 12.3 minutes, maximum 22.6. It reached the gate at level 3 on four floors, 4 on seventeen and 5 on nine. Hands, tool, builder and bold each finished 30/30. Rush finished only seed 10.
- The [200-floor census](FLOORS.md) now counts gate walks and rooms at each level, including the gate hall at its final level. The walk averaged 145.78 steps (74 to 243). There were 1.09 tries per floor, 18 rebuilds and no forced fallback or emergency floor. The mean was 14.87 groups and 481.85 XP excluding the boss, against 19.34 groups and 699.48 XP on P1.7. The 30 bot seeds alone averaged 452.13 XP. The fight gap remains as requested.
- The map exhaustion badge now passes pointer input through on devices with a coarse pointer. The separate HUD badge is unchanged. In Chrome phone emulation at 390 by 844 and zoom 1.55 the old build missed the rungs with a real midpoint tap. The same tap now delivered a trusted touch to the ladder with the badge visible. Mara climbed and took damage. Only `p18-generator` ran, on the default renderer. I reviewed its 40 pictures, including the phone fight at full size. Clock 1.00x, zero warnings and zero errors.
- The visual limitations in [review finding 6](REVIEW.md) remain apart from the tap. Figures can overlap at a ladder head, props repeat or crowd low rooms and stairs, and a long floor is small at phone fit. Director acceptance is pending.

## Fix round 2

[FIX-2](FIX-2.md) addresses movement and warnings from [the first play](PLAY-1.md). The footer on both renderers reads **Prototype build 1f72dfa (2026-12-12 21:49 UTC)**.

- Mara stays on her step or rung when the door swings or a peep is noticed. All living groups inside notice her immediately. A blind opening counts once at the swing and follows the group into the payout. A noticed peep gives the enemy the first blow at contact, subject to the ladder rule.
- All walkers share `pathTo` in the simulation. Patrols and roaming hunters take one second per step or rung. The view interpolates only the last stride. A remembered enemy outside sight gets no mark and no notice, chase or loss line. The existing rustle remains.
- [Both complete bot runs](BOT.md#fix-round-2) cover seeds 1 to 30. All five non-rush policies finished every floor. Careful took 13.0 minutes on average, up from 12.3, still with zero knockouts. Reached chases went from 0.6 to 8.9 per floor for careful because approaches after openings now count. Rush finished 9 floors, up from 1. It still timed out on 21. No other number changed.
- `npm test` passed 316/316 in 24 files. The 30-floor hidden shortcuts case exceeded its five-second timeout during concurrent captures. It passed alone and in the full run once Chrome finished, without a timeout or assertion change. The two movement properties first reproduced a jump on a noticed peep and a patrol hopping rooms. The first measures orders and every simulation tick for careful, bold and builder on all 30 seeds, including live enemies. The second checks every enemy for ten minutes on each of 30 floors with Mara isolated, including the actual landing on all five kinds of way. Four focused cases cover two alerted slimes, opening from the last rung below, patrol cadence and hunter cadence.
- `npm run build` passed. `npm run shot` passed all 19 suites on the RTX 3080 and SwiftShader after the targeted retries below. Both clocks read 1.00x. There were no console errors. SwiftShader logged four WebGL ReadPixels warnings per suite, 76 total. The default renderer logged none. I reviewed both sets of 415 screenshots on contact sheets and looked closer at the new scenes. The phone tap reached the ladder on both renderers.

### Older tests changed with these rules

| File | Cases and reason |
|---|---|
| `src/sim/viewers.test.ts` | The interrupted fight retries after retreat, low retreat and knockout now wait for the approach after reopening. |
| `tests/doors.test.ts` | The noticed peep opens the door and keeps Mara outside until the first hit. |
| `tests/play-notes.test.ts` | The spotted scout trains and may retreat. The first blow and fight viewer event now follow the approach. |
| `tests/second-play.test.ts` | Seed 7 with and without a peep separates the swing and contact. The ladder to far door interception waits for the hunter below the closed lid. |
| `tests/line-of-sight.test.ts` | Seeded search, return and resumed patrol now check silent loss and walked departure. The far chaser stays silent even when remembered. |
| `tests/living.test.ts` | Search interruption with an immediate blow and unpaid reward starts the walker on its approach. |
| `tests/room-steps.test.ts` | Patrol arrival outside three steps and the tent interruption each wait for the actual approach. |
| `tests/senses.test.ts` | The six unidentified movement cases (2 to 3, 3 to 4, 4 to 5, 5 to 6, 1 to 2 and stationary 3 to 4) put moving groups one stride from crossing. |
| `tests/show.test.ts` | The container payout across a walk-in, retreat and save uses an approaching group. |
| `tests/sight.test.ts` | Mid-crossing identification and walk-in memory at the observed destination use walked timings. |
| `tests/walls.test.ts` | Rubble from either side with hands and pickaxe waits for traversal. Interrupted clearance and tool wear include the visible alert. |

### Pictures and play checks

- In `p16-second-play`, `seed7-door-open` precedes the updated `seed7-door-contact`. The retreat picture `seed7-squatter-from-entrance` follows that contact. In `p17-line`, `edge-eye` and `edge-coming` became `unseen-no-eye` and `unseen-no-chase-mark`. The latter verifies an active chase with neither a sign nor a log warning.
- In `p08-senses` a rat interrupted the pickup walk. The checkpoint for `09-drop-mid-hop` and `10-floor-card` now checks that the round trip can finish before using the same real pickup clicks. In `p08-pack-and-opening` a room click during combat was refused and a late search could be interrupted. Its opening minute now waits for the rat outside and uses normal speed for entering and ordering the search. The pack pictures and assertions are unchanged.
- New `p18-walking` pictures at 0.62 and 1.55 zoom use real clicks on prepared seed 1 scenes. Compare `opened-onto-slime` with `reached-at-door`, then check `opened-from-above`, `patrol-stairs` and `patrol-hatch`. Local capture folders under `artifacts/shots/` are `p18-walking-2026-12-12T21-56-54-552Z` and `p17-line-2026-12-12T21-55-51-225Z` on the default renderer, `p18-walking-2026-12-12T21-59-47-997Z` and `p17-line-2026-12-12T21-58-03-269Z` on software.

### Assumed by the builder

- On its timer an idle roaming hunter picks a seeded passable, unoccupied neighbour outside camps, sealed rooms and the gate. The old timer checked nearness without a separate roaming destination. The gatekeeper can approach its threshold but keeps the P1.7 restriction against leaving the hall. A retreat across an open doorway may take Mara back into the same cleared room where she stands.
- Knockout and waking remain resets. The tests check the camp wake separately from walking. The bots stand their ground while an alerted group is on its way.

**For play review.** Waiting at the top of a long ladder feels very safe. A climbing enemy can take hits without answering, and the approach leaves time to wait. Figures can still overlap at the head of the ladder. The close-up of the open hatch still shows the old Open hatch hover text under the stationary pointer. I left those rules and the lower fight count alone. The dice and workbench notes are outside FIX-2. Director acceptance is pending.

## Fix round 3

[FIX-3](FIX-3.md) implements way A from [the mock](../../reference/mocks/hunch-roll/index.html). The game footer reads **Prototype build 114e24d (2026-12-12 22:42 UTC)**.

Mara rolls one d20 on first entry to a room with containers, including the starting room. The room's stream draws the face first and a shift from −4 to +4 for each container in index order. Each read still depends on its own number. A successful room gives one practice even if its only read has no definite mark. Practice advances intuition every five successes. Bare rooms and direction hunches keep their old rules. Saves are now version 15. Opening an older save starts a fresh floor.

The die tumbles for 0.5 seconds above Mara. On landing the green tick and count or red cross and “Nothing stands out” stay beside it for 1.2 seconds. The log reports the roll either way. Read containers ring in order at intervals of 0.08 seconds. With reduced motion the face, verdict and marks appear together and there is no ripple.

### Checks

- `npm test` passed **326/326 in 25 files**. The new tests covered the room stream, seed replay, entry from different steps, thresholds including ties, actual marks, opened containers, practice, first entry, bare rooms and frequency. The old per-container roll test in `tests/second-play.test.ts` now checks the shared face and shifts. The actual-search test in `tests/living.test.ts` now expects a log event on a missed container roll too.
- On 30 generated floors there were 2,551 containers in 497 rooms. At skills 0 to 3 Mara read **656 (25.72%), 1,049 (41.12%), 1,446 (56.68%) and 1,849 (72.48%)**. All four were within three percentage points of the brief.
- [Both complete bot runs](BOT.md#fix-round-3) matched line by line except for hunch counts. All five non-rush policies stayed at 30/30, rush at 9/30. Careful took 13.0 minutes with zero knockouts both times. Its floors reaching intuition 1, 2 and 3 went from **30, 14, 2** to **26, 8, 1**. The planner counted **27, 15, 4** on an earlier build. The change to five practices still leaves the upper levels rarer in these runs. I left the specified numbers alone.
- `npm run build` passed. `npm run shot` passed 20/20 suites on each renderer, 443 pictures each, both clocks at 1.00x and zero console errors. I reviewed the two sets on contact sheets and checked the new scenes at larger sizes. The RTX 3080 had zero warnings. SwiftShader logged 80 WebGL ReadPixels warnings, four per suite. A blank WebGL canvas in the same Chrome reproduced the four warnings without loading the game. I left the console checks intact.
- In `p16-second-play` the old bright and dim individual dice were replaced by the room verdict. The fixed mixed room still has a glint, a cobweb and an unread container. The `p08-show` checkpoint finder reads the new stored check. All captures and the sheet use the new save version.
- `p18-hunch` uses careful checkpoints just before entering rooms 22 on seed 3 and 15 on seed 1. I clicked or tapped into the room at 0.62 and 1.55 on desktop and on an emulated 390 by 844 phone. The first phone capture setup aimed at the previous room's centre and left the next floor off screen at 1.55. Framing the shared doorway exposed the real tap target. Each renderer has 32 new pictures covering a 16 reading seven of ten, an 11 reading none of seven, the tumble, the ripple, lasting marks and reduced motion. Local folders under `artifacts/shots/` are `p18-hunch-2026-12-12T22-52-36-669Z` on the default renderer and `p18-hunch-2026-12-12T22-55-47-888Z` on software.

### Assumed by the builder

- First entry includes occupied rooms before clearance. The direction hunch runs first as before. The old draw on the main random stream stays at clearance so a fight or loot roll cannot shift.
- Use the entry step for ripple order, breaking equal distances by container index. Start the ripple a quarter second into the verdict and let each ring fade over 0.45 seconds, following way A. The last ring in a ten-read room finishes 1.92 seconds after entry. Reveal the log line with the verdict.
- The die and plate stay at screen size. Put the plate on the left if the right side is tight, and use space below Mara if there is too little headroom.

**For play review.** The plates stayed inside the map and clear of Mara in the captures. At the near end of the ten-container room Mara and the dropped shovel crowd the first barrel and its cobweb. At 1.55 on the phone most of the long room is off screen, so part of the ripple is out of view. The plate can switch sides as the camera centres on Mara. Director acceptance is pending.

## Fix round 4

[FIX-4](FIX-4.md) replaces the entry trigger in FIX-3. A container joins a batch when its floor step comes into Mara's line of sight and range, including at the start, through open doors and aligned hatches, and during fights. The sim uses the same step distance as for enemy sight. A shut door, rubble or boards break the line.

The die tumbles over Mara for the one-second window. At close the sim checks one d20 against each admitted container's threshold at her current skill. The verdict and log count the whole batch. The marks ripple out from her position at close. New arrivals during the 1.2-second verdict wait for the next window. One successful batch gives one practice, with four practices per level. The previous bare-floor and direction rules and main random draws remain in place. Save version 16 stores resolved checks by container and the active batch and queue. A version 15 save restarts on a fresh floor.

### Checks

- `npm test` passed **393/393 in 25 files**. The 19 hunch cases cover blocked and open sight lines, landings, movement into range, a fight, cross-room counts, waiting through the verdict, re-closing a door, replay across a save, skill at close, shifts, marks, practice and frequencies. On seeds 1–30, sampling from room centres, 2,337 containers were judged at each skill. Reads were **585 (25.03%), 919 (39.32%), 1,273 (54.47%) and 1,591 (68.08%)**. All four are within three percentage points.
- The older `living` and `second-play` tests now check the batch event and per-container checks. Exact event lists in `living`, `play-notes`, `senses`, `show`, `sight` and `walls` include the rolls that land during those actions. The two 30-floor loops in `senses` and `walls` exceeded their timeouts on the first runs. They now run as individual seed cases with all seeds, assertions and timeout settings retained. That accounts for 58 of the additional test cases.
- [Both full bot runs](BOT.md#fix-round-4) matched on every line after masking only hunch counts. Five policies finished 30/30 and rush finished 9/30 both times. Careful stayed at 13.0 minutes with zero knockouts. It completed **543 rolls for 2,089 containers**, or **18.1 dice per floor and 3.85 containers per die**. The planner counted 16.4 and 4.3. **30, 23 and 11** floors reached intuition 1, 2 and 3, against **29, 21 and 13** in the trial. No tuning.
- A second pass over the careful runs found 106 single-container rolls, 29 spanning rooms, 88 verdicts with waiting containers, and no repeat judgments. At sampled changes of position, gear range or openings, every qualifying spot had a result or was in the batch or queue. The bot stops on victory. Seed 3 had a new batch of nine and seed 11 had one waiting container at that instant. Only verdicts delivered during play count above.
- `npm run build` passed. The captured footer reads `Prototype build 3499bd1 (2026-12-13 07:15 UTC)`.
- In `p16-second-play` the mixed fixture now waits for the window to close and still checks the glint, web and unread slot. `p08-show` reads the new per-container records. The sheet and all capture suites expect save version 16.
- `p18-hunch` resumes real careful runs just before opening a door. At both zooms (0.62 and 1.55), on desktop and an emulated 390 by 844 phone, clicks and taps open the door from room 18 to 23 on seed 3. A 14 reads all four containers at steps 2, 6, 10 and 14. Steps 18 and 22 remain unjudged. Walking in brings step 18 into range, then an enemy intercepts Mara. A 15 reads that fifth container during the fight. The sixth stays unmarked. Seed 2 shows a miss on seven and seed 6 shows nine of ten read. The suite also checks the log, plate bounds, ripple, lasting marks and reduced motion.
- Both full `npm run shot` runs passed **20/20 suites**, 481 pictures each, 70 of them in `p18-hunch`. Both clocks measured 1.00×, with no console errors. I reviewed both sets on contact sheets and the new scenes at larger sizes. Local folders under `artifacts/shots/` are `p18-hunch-2026-12-13T07-24-57-609Z` (RTX 3080) and `p18-hunch-2026-12-13T07-28-12-172Z` (SwiftShader).
- I repeated the hunch suite on both renderers with an explicit check of the first three marks in ripple order (web, glint, web). Both passed. The RTX 3080 logged no warnings. SwiftShader logged **80 ReadPixels stalls** across the full run, four per suite. A blank WebGL canvas also triggered all four in Chrome without loading the game. The warning remains. No console checks were suppressed.

### Assumed by the builder

- Use time of first sight, then room and container index to break simultaneous ties. Include arrivals exactly at the closing instant. A spot stays admitted even if the line closes again. Waiting spots open their own full window when the plate expires.
- Seed the face with the floor seed and the first spot's room and index. Keep FIX-3's shifts by skipping the former room face in its stream. For the ripple, order reads by line distance at landing. If the line is gone, use the horizontal and vertical step offsets. A judged spot can be drawn before the room centre is in range without revealing the other contents.
- Reduced motion waits through the same window, then shows the face, verdict and marks together. The first test framing left the enemy off screen at phone zoom 1.55. The final fight pictures centre on the second container to show both actors, with separate views of the far end.

**For play review.** The plate fits and stays clear of Mara in the captures. At phone zoom 0.62 the lingering “Open door” label overlaps the lower edge of the die. The number and verdict are still legible. In the fight the slime stands over the second container and obscures its glint. At phone zoom 1.55, the new mark can be well outside the frame showing Mara. The one-die rule and one-second window worked in these runs. The extra one-container rolls are worth judging in play. Director acceptance is pending.

**Verdict (2026-12-28)**: accepted by Gilad with P1.6 to P1.18 together ("Accept and merge to main"), after playing the build at `ce090bb`; his six notes for what comes next are in [PLAY-1](../P1.18/PLAY-1.md). This replaces the earlier verdict line above.

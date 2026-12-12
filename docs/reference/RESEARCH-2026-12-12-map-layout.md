# The new map layout: rooms of different sizes (proposal)

Written 2026-12-12 by the planner, after Gilad's "let's move on to the next chunk and address all the issues together once we have the new map layout" and his pick "Line of sight, then the map layout". This is a proposal with three questions for him. It is not a brief and not permission to build. Text in quotation marks under "How named games do it" was returned by a page fetched that day; anything marked (memory) was not checked.

## His words this is built from

- Board 14: "I want different room sizes, layout, taller rooms, shorter rooms, rooms with a ladder in them, rooms that are dining halls, etc."
- Board 14b ([Floor](mocks/map-readability/Floor.dc.html), thirteen rooms of different sizes on one grid): "I like this direction."
- After boards 15b to 17b: "For ladder/stairs we can do both types, ladder and hatch and stairs in different places. For breaking through floors/ceiling, we should have a break through action and build action (if you want you can just drop through a hole but depending on distance it can do damage/daze)".
- 2026-12-11: "All line of sight dependent, we don't care about rooms."

## What exists today (checked in the code at `a565242`)

- A floor is 14 columns by 3 storeys with 32 rooms in it; 10 places are solid rock. Every room is 8 steps wide and one storey high. Over 30 seeds: 23 doorways, 7 hatches with ladders, 3 sealed walls and 3 rubble piles a floor.
- The shape is always the same skeleton: a middle row from the start to the gate, two detours beside it, three dead-end passages.
- Walking costs time and stamina by the step. A ladder costs a room's worth, 8 steps. From the start to the gate along the middle row is 112 steps.
- Counted in rooms today, and so touched by any change of size: her sight (`perception` rooms), hearing and hunch range, how far a hunter comes and when it gives up, the excavation noise. Counted per room and unaffected: a paid look, a blind entry, viewers, one group of enemies in a room, a search per container (0, 2 or 5 containers by how cluttered the room is).

## How named games do it

| Game | How a level is laid out | Source |
|---|---|---|
| Spelunky | "The level is made of 16 rooms in a 4x4 grid." Every room is the same size; a guaranteed path is laid first ("On a 1 or 2, the solution path moves left. On a 3 or 4, the solution path moves right. On a 5, the path goes down."), then "we add some random type 0 rooms to every grid space that is not on the solution path." This is what our floor does today. | tinysubversions.com/spelunkyGen |
| Dead Cells | Hand-made rooms of many sizes, each for one purpose, chosen by the seed to fit a fixed plan of the level: for each place in the plan it tries a room and "tests to see if it complies with the instructions given by the graph." Fully generated levels were tried first, and "the level design took a great big hit." | deepnight.net, "The Level Design of Dead Cells: a hybrid approach" |
| Fallout Shelter | One grid; a room is one to three cells wide: "A maximum of three rooms of the same type can be merged to one bigger room." The lift is a room one cell wide. A bigger room holds more. | fallout.wiki, "Fallout Shelter rooms" |
| This War of Mine | Every building is drawn by hand, with rooms of any size, stairs and ladders (memory). Places need tools to get through: "You will need a crowbar.", "roads blocked by bars". | gamepressure.com guide, location types |
| Oxygen Not Included | One grid of tiles; a room is whatever walls and doors enclose, and its size and contents say what it is (memory). | not fetched |

The standard for a generated game with rooms that feel designed is the Dead Cells way: a small set of room kinds, each with its own size, placed by the seed on a grid along a route that is guaranteed to work.

## Proposed rules (planner's, for him to correct)

1. **One grid, as on board 14b.** A cell is 4 steps wide and half a storey high. Every room is a box of whole cells, so walls, floors and doorways always line up. Today's room is 2 cells by 2.
2. **Sizes belong to kinds.** About ten kinds, each with its own size: a hall is 16 to 24 steps wide and a storey and a half high, a loft is long and half a storey high, a store is today's room, a cistern is narrow and two storeys deep, the gate hall is the biggest room on the floor. Widths from 8 to 24 steps; heights of half, one, one and a half and two storeys. Names and art are stand-ins.
3. **Five ways from room to room.** A doorway on one level, with or without a door (as today). A hatch with its ladder between a room and the one above it (as today; the ladder is as long as the lower room is high). **Stairs** where two rooms side by side have floors half a storey apart. **A doorway up a wall**, reached by a ladder inside a tall room ("rooms with a ladder in them"). **A shaft**: a room one cell wide and several storeys high with one ladder and a doorway at each floor it passes.
4. **A route that always works.** As today: a guaranteed way from the start to the gate that needs no tool, detours, dead ends with treasure, a few loops.
5. **Everything about distance is counted in steps.** Her own sight becomes steps (today's rooms times 8), like the enemies' reach in [P1.7](../stages/P1.7/NOTE.md). In a hall 24 steps wide she is seen from across it.
6. **A bigger room holds more.** Containers go by width (an ordinary room has 2 for every 8 steps). A floor keeps about today's number of enemies and finds, dealt over fewer rooms.
7. **Unchanged:** paid looks, blind entries, viewers, camps anywhere, barricades and rubble in doorways, doors and hatches that shut, one group to a room.
8. **Not in this stage:** holes at any spot, the pickaxe mode, dropping and the daze, building a way down (the next stage); locks and keys; new art.

## Counts

Counted with a throwaway sketch ([layout.mjs](mocks/map-readability/layout.mjs), drawn on [board 20](mocks/map-readability/Layout.dc.html)) that packs boxes on the grid for 30 seeds. It is not the game's generator: it fills the whole building, lays no guaranteed route and places no doors, rubble or enemies. It answers how many rooms fit and how far things are.

| | Rooms | Steps of floor | Start to gate | Doorways | Hatches | Stairs | Doorways up a wall |
|---|---|---|---|---|---|---|---|
| Today | 32 | 256 | 112 | 23 | 7 | none | none |
| A. The same building | 23 (16 to 32) | 292 | 116 | 14 | 7 | 4 | 2 to 3 |
| B. A building wide enough for today's room count (160 steps) | 34 (26 to 45) | 420 | 172 | 21 | 10 | 5 | 3 to 4 |
| Four and a half storeys instead | 37 (32 to 51) | 465 | 124 | 18 | 13 | 10 | 4 |

About a third of the rooms in A are 16 steps or wider, about one in five is taller than a storey, and one or two are low. The spread of 16 to 32 rooms is the sketch's; the brief would ask for a set number.

Not counted, because nothing can count it before it is built: how many minutes a floor takes. Walking is a small part of a floor today (the whole middle row is 42 seconds of walking in a floor of 8 to 15 minutes), so the time follows the number of rooms, fights and searches far more than the steps.

## The three questions

1. **How big is a floor once rooms vary?** A, the same building with about 23 rooms that hold more (recommended: one screen, the same walk to the gate, fewer and more different rooms). B, today's 32 rooms in a building half again as wide (more panning, every walk longer, floors run longer).
2. **What do stairs do that a ladder with a hatch does not?** "Floor that rises" (recommended): the doorway at the top is an ordinary doorway, with or without a door; sight and a chase carry over the stairs; half a storey costs 4 steps of walking. Or "a ladder without a lid": never shut, and sight stops at them as it does on a ladder.
3. **What is a tall room in play?** One floor, with the height showing in long ladders and doorways high on its walls (recommended for this stage). Or a walkway part-way up, as the cistern of board 14b has: someone on it sees the floor below and is seen, and it has its own doorways. The walkway is the bigger change, because a position stops being a step along one floor.

## His answers (2026-12-12, 12:35 PM, in words in place of the three cards)

- "For floor size, we need a dedicated map generator system. I don't want a fixed number or fixed layout. I want a system that generated levels so each run feels new and unique."
- "Stairs do the exact thing that ladders do just connect in a different way. Also fights can happen on stairs. On ladder you can only take damage but not deal it."
- "A tall room can just be a tall room. We can also have room that have more utility in the layout as suggested, but not every one needs to have that. For instance, we can have chandeliers you can shoot down later on. Or enemies that hide in the shadows of the ceiling and drop down. Or a hidden nook you can build a ladder to or shoot."

So question 1 has neither answer: the size, the shape and the number of rooms all change with the seed. Question 2 is neither as written: stairs follow every ladder rule and differ in where they connect and in that a fight can happen on them. Question 3 is the first answer for now, with features for some tall rooms later.

## Reworked on his answers: a floor generator

What follows replaces question 1, rule 4 and the A and B rows above. Planner's proposal; the lines marked (his) are his words.

**What the seed changes.** No fixed number and no fixed layout (his). The building's proportions: long and low, deep with a shaft down it, a block, a warren of small rooms. Its outline, by leaving parts as solid rock. Where the start and the gate are: either end, or the top and the bottom of a deep one. The mix of room sizes. Which rooms join, and how. Today's fixed skeleton (a middle row, two detours, three dead ends) goes.

**What every floor keeps.** A way from the start to the gate that needs no tool (his rule of 2026-12-08). The gate in a big room far from the start. Every room reachable, with dead ends that hold the best finds, some loops, some rubble and some sealed rooms, in today's proportions. Enemy levels that rise with the distance walked from the start (today they rise by column). A room count and a walk inside bounds. The same floor again from the same seed. The careful automated player finishes every seed.

**Bounds the planner would set** (his to change): 20 to 34 rooms; a building 64 to 160 steps wide and 2.5 to 6 storeys deep; at least 72 steps from the start to the gate; a gate hall at least 16 steps wide. (First written as 18 to 32 rooms; raised in the [brief](../stages/P1.8/NOTE.md) so a floor keeps closer to today's number of fights.)

**Counted with a second sketch** (`makeVaried` in [layout.mjs](mocks/map-readability/layout.mjs), six of its floors on [board 20](mocks/map-readability/Layout.dc.html)), 30 seeds inside those bounds: 24 rooms on average (17 to 31), 282 steps of floor (200 to 356), 111 steps from the start to the gate (74 to 156), 11 doorways, 8 hatches, 5 stairs and 3 doorways up a wall a floor, a shaft on about half the floors. The sketch lays no guaranteed tool-free route and places no doors, rubble or enemies; those are the stage.

**Stairs and ladders** (his): "Stairs do the exact thing that ladders do just connect in a different way. Also fights can happen on stairs. On ladder you can only take damage but not deal it." So stairs take every ladder rule (the climb costs steps, a lid or door can close them, sight as on a ladder) and join rooms side by side where a ladder joins a room to the one above. Read by the planner, for him to correct: the ladder rule holds for enemies too, so whoever is on a ladder cannot strike; caught on a ladder, she keeps climbing to the end she was heading for and fights from there. In the code today she strikes from a ladder like anywhere else.

**Tall rooms** (his): "A tall room can just be a tall room." Wanted later for some rooms, not briefed: chandeliers to shoot down, enemies that hide in the shadows of the ceiling and drop, a hidden nook to build a ladder to or shoot.

## How it would be staged

The generator, the room sizes and the five ways between rooms are one stage, because boxes of different heights cannot be joined without them. The ladder and stairs fight rule goes with it. Holes and the pickaxe mode follow as their own stage. The issues he found playing P1.6 are fixed after the layout exists (his words); they are not listed yet.

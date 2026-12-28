# Space: free movement, bodies, sight and scale (research and a first model, 2026-12-28)

For the director's play notes 1 to 4 ([PLAY-1](../stages/P1.18/PLAY-1.md)). Text in quotation marks was returned by a page fetched on 2026-12-28; what is marked (memory) is the planner's recollection and was not checked. This note explains and proposes. Nothing in it is approved, and it is not permission to build.

## His words

- "Movement isn't smooth. Feels like there's a lot of stuttering and teleporting ... when you walk into a room you get teleported inside instead of walking through the door. Enemies sometimes teleport around a room instead of behaving physically."
- "Line of sight is binary instead of following a physical cone ... you can't see a part of the room, once you see it you see the entire thing. Let's make it more classic here, do some research"
- "Everything is too cramped and small. Rooms need to be way bigger, both taller and wider by significant margins, with mutliple things happening within one room. More variety in room types. Bigger floors."
- "I don't want node based, stilted movement, stacking items and enemies, etc. I want physical behavior."
- Earlier, and in the same direction: "All line of sight dependent, we don't care about rooms." (2026-12-11); "each enemy type should have a different line of sight" (2026-12-09).

## What the game does today (traced on main at `ce090bb`, seed 13, 60 frames a second, 1× speed)

The planner's scripts and the full write-up are in the project files under `research/space/`.

- **A place is a whole step.** A room is a row of about 12 steps of 30.75 pixels. Mara and every enemy stand on a step; the rules advance in ticks of a tenth of a second.
- **Mara stutters because of the drawing.** Her drawn place changes once a tick and stands still between: 3124 of 3126 frames while walking show no movement. Each jump is 8 pixels in a room.
- **The "teleport" through a door** is the 71 pixels from the last step of one room to the first step of the next, crossed in the time of one step: 2.3 times her walking speed, in four jumps of 19 pixels.
- **A group is one thing.** On entering a room every member is put on the same step, and they walk a whole step at a time. On this floor 6 of 16 groups are pairs standing on one step. The scene draws members 9 pixels apart, so bodies about 30 pixels wide overlap: two drawn bodies were within 12 pixels of each other in every frame, in five places at once. Two patrols that meet in a room end on the same step.
- **Enemies do jump:** six jumps of 36 to 108 pixels in one frame in 81 seconds, each on a whole second (the pace of an enemy's step).
- **Sight is by room.** A room is unknown, seen or cleared as a whole; what she remembers of its enemies is one snapshot for the room.
- The scene already eases and spreads things in several places to hide that places are steps. The faults are in the rules, not only in the drawing.

## How named games do it

| Question | Game or source | What it says |
|---|---|---|
| What the player sees in a cut-open building | This War of Mine (PC Gamer review, fetched 2026-12-09) | "Everything outside line of sight is enveloped in a fog". |
| How line of sight is worked out | Red Blob Games, "2D Visibility" (Amit Patel) | Rays to the ends of the walls: "Only the nearest wall is visible." "The union of these triangles is the area that is visible from the central point." To limit it: "intersect the output of the algorithm with a circle to limit the radius you can see", and "Intersect with a cone to build a “flashlight” effect." |
| The same, and who uses it | "Sight & Light" (ncase.me) | "I only need to cast them towards the ends of each line segment." "It's also found in many other 2D games, like Monaco, Gish". |
| Cones for those who watch | Game Maker's Toolkit, "How Stealth Game Guards See and Hear" (transcript) | A view cone is "stuck to the enemy's face"; walls are tested with a raycast, "an invisible line is drawn between two elements to see ... if anything is in the way". "A simple cone would allow characters to stay unseen even if they were right next to the enemy", so games add a second, wider shape close by. Being seen builds: "The speed at which this meter fills might be slower if the character is further away". In the side-on Mark of the Ninja, "Their vision cones are displayed on screen." |
| Bodies that do not overlap | Capcom, Street Fighter V seminar, "The Basics of Boxes" | A collision box's "function is to keep two characters from overlapping each other." "Characters push against each other instead of overlapping." |
| The same, with friends and foes | Smash wiki, "Jostle" | When two overlap, "each object is slowly pushed away from each other." In Ultimate, grounded non-teammates "can no longer walk or run past each other at all". |
| Rooms that feel designed, in a generated level | Dead Cells (deepnight.net, fetched 2026-12-12) | Hand-made rooms of many sizes, each for one purpose, chosen to fit a plan of the level; fully generated levels were tried first and "the level design took a great big hit." |
| Floors as places, the book he named | TV Tropes page for the series | Only as principles: every floor has its own structure and theme and not the last one made bigger ("a mess of hundreds of train lines", a floor with a quadrant of its own kind, floors with towns), dangers grow by floor, and bosses come at the scale of a district and of a whole floor. Nothing specific to it can go into the game ([AGENTS](../../AGENTS.md)). |

**Is a cone the standard?** Working sight out physically, with rays that walls stop, is the standard in 2D. A cone is the standard for whoever is watching (guards everywhere, drawn on screen in the side-on Mark of the Ninja). For the player's own view, games use either everything in line of sight all round, or a cone where facing is meant to matter; both are common (memory). His note asks for the cone, and it suits a game where she can be come at from behind.

## A first model (the planner's, for him to correct)

1. **A place is a point.** Everything stands at an exact place along something walkable: a floor, a platform, stairs, a ladder. The step stays as the unit of length (about one body wide), but places fall between steps.
2. **Time in fine ticks, drawing in between.** The rules still advance in fixed ticks so that a floor replays exactly from its seed, but finer than a tenth of a second, and the scene draws every frame between two ticks. Nothing moves on screen faster than it walks.
3. **Everything has a width.** Mara, each enemy, a container, a thing lying on the floor. Two bodies never rest in the same place. Members of a group are individuals who walk in file and stand side by side.
4. **A door is a place with a width.** Walking through it takes the time its width takes, and she is seen doing it.
5. **Who may pass whom** is a rule and a choice (below).
6. **Sight by rays.** From the eyes, stopped by walls, floors, shut doors and rubble, to a range set by Sight. A wide cone the way she faces and a short reach all round her. Space is remembered in small patches: seen now, seen before (drawn dim, with things as they were last seen), never seen. Enemies see by the same rule with their own cone and range.
7. **Rooms many bodies wide and several storeys tall,** with platforms, stairs and balconies inside, room for several groups and several things to do, from a larger set of room kinds; and floors with a structure of their own.
8. **Fights where bodies meet,** by reach. This is the "fights by reach" already on the roadmap; the model must leave room for it, and it is not part of the first stages.

## Choices that are his (to be put as cards, with a mock he can operate)

- **Passing.** Nobody passes anybody on the same floor; or friends pass friends and foes block the way (recommended: what Smash Ultimate does, and it makes a doorway a place to hold); or everybody passes and only standing in one place is forbidden.
- **Her own sight.** A cone the way she faces plus a short reach all round (recommended, his note); or everything in line of sight all round.
- **How big.** How many bodies wide and how many storeys tall a common room and a great room are, and how long a floor should take to play. The art thread needs these numbers before it sizes anything.
- **Order.** Free places and bodies first in today's rooms, then sight, then the new scale and room kinds (recommended: big rooms only make sense once places are free and sight is partial); or scale first.

## What it touches

Nearly all of `src/sim` that holds a place: `positions.ts`, `living.ts`, `game.ts`, `sight.ts`, the automated players, the save, and most of the 570 tests, which speak in steps. It should be staged so that each stage ends in something he can play, and it starts from a mock, not from a brief.

## The mock (2026-12-28)

An operable sketch of the model: https://claude.ai/artifact/54avu6ibcNSUHtHoXffZpb (source in [mocks/space](mocks/space/index.html), one page, no libraries). It is a sketch to choose from, not a specification.

- **Rooms**: today's size (twelve rooms of 12 steps by one storey) against a bigger layout (a great hall 46 steps wide and three storeys tall with a balcony, a dais, a high gallery, four groups and a bat; a store room two storeys tall; a stair tower; a cellar and cells below). Both are drawn at one scale.
- **Movement**: "Today" redraws ten times a second, puts a group on one spot and crosses a doorway at 2.3 times walking speed, as the trace found; "Free" moves every frame, gives each body a width and each member of a group its own place.
- **Passing**: nobody passes; friends pass and foes block (those coming for her keep in file); everybody passes. In every free mode nobody comes to rest on another body.
- **Her sight**: by room (today); all round; a cone of 120 degrees with a short all-round reach of 3 steps. Range is a slider (14 steps to start). Rays stop at walls, floors, platforms and shut doors. Seen now is lit, seen before is dim with a dashed mark where an enemy was last seen, never seen is dark.
- **Enemies** see by the same rule with their own cone and range; an eye fills, then they come for her and queue.

Invented for the mock and decided by nobody: every number above, Mara's speed (2.7 steps a second, as today), the body widths, and a stand-in for a fight (three seconds of contact and the enemy goes down), which exists only so the sketch can be explored.

Checked by pressing through it with a script (`t2.cjs`, `t4.cjs` beside the page): in "Free" her drawn place changes on every frame (301 of 301 at 1x, 0.045 steps at most) against 50 of 301 frames and jumps of up to 0.62 steps in "Today"; over a walk through the whole building under each passing rule no two standing bodies overlap except for three frames under "everybody passes"; no console errors.

## After his answers (2026-12-28, 2:30 AM)

He picked "Friends pass, foes block" and "Cone plus a short reach", and answered the room size card in words: "still bigger. Again, imagine chambers, not rooms, halls, etc. ... Think way bigger in scale. Obviously, some rooms will still be on the smaller end". The mock now has a third size, **a chamber**: one space 200 steps wide and 11 storeys tall (nearly 17 of today's rooms side by side), holding a three-storey keep, a five-storey tower, a high bridge between them, a chasm with a plank bridge, terraces, scaffolds, a camp and ten groups, with a small room at each end. Also added: a wide following view, a fog switch (lifted at the start so the size can be seen), the sight range up to 60 steps, and two dashed boxes that show today's room and the hall at the chamber's scale. Checked with `t5.cjs`: every part is reached on foot, no standing bodies overlap, no frame over 17 ms, no console errors.

What the scale changes in the model, as the planner reads it (not decided):

- **A place cannot be "a step along a room's one floor"** (today's `room, step`). A chamber has many floors, stairs, bridges and ladders inside it, so a place is a point on a walkable surface, and a route is found over surfaces, not over rooms. Sight, noticing and memory cannot be kept by room either: "By room" lights the whole chamber at once.
- **Counted on today's game** (`artifacts/zz-space.ts` in the review worktree, 200 floors at `ce090bb`): 3119 groups, 15.6 a floor, 1918 of one and 1201 of two; 1049 of the 1201 pairs start with both members on one step, and over 120 seconds on 30 floors members share a step in 18112 of 19965 group-seconds; rooms are 4 to 24 steps wide (2111 of 5193 are 12), all one or two storeys; two or more groups share a room in 6377 of 48286 room-seconds, four at most. A fight already begins by reach (`RULES.engage` 3 steps), so "foes block" changes little until fights are by contact.
- **Walking time grows with the place**: 74 seconds across the chamber at today's speed (2.7 steps a second) against 4.4 for today's room. How long a floor should take is his to decide once he has played in one.
- **The floor generator** packs rooms of 4 to 24 steps today; making chambers with insides is its own later stage. A first stage can prove movement, bodies and surfaces in one chamber built by hand before the generator learns to make them.

## Construction: a floor of areas (2026-12-28, 2:41 AM)

His words on the chamber: "This size could be fine for some areas yes, but the idea is to really mix and match and have some areas that are "barracks" and thus have a bunch of smaller room, bigger halls where clans live, a boss room that has a size that corresponds to the boss and a gimmick, etc. So we're getting there in size for some areas, yes, but far on construction".

How other games build a level from parts with a purpose (quotes are from the pages as fetched):

| Game | Source | What it does |
| --- | --- | --- |
| Dead Cells | [deepnight.net](https://deepnight.net/tutorial/the-level-design-of-dead-cells-a-hybrid-approach/) | Hand-made pieces placed by a plan: "each tile has a specific layout of platforms designed for a specific purpose"; a plan for each kind of level sets "length of the level, number of specials tiles, how much of the biome will be a labyrinthine"; "each biome has a different graph to make it consistent". |
| Unexplored | [boristhebrave.com](https://www.boristhebrave.com/?p=798) | The plan comes first, as a graph: "Each level is designed on a 5×5 (or similar) grid of graph nodes"; the kind of loop chosen "defines the narrative ebb and flow of the level"; then "Each room is tagged with a specific type according to what is in it, such as a library, forge, store room and so on." |
| Dungeon Crawl Stone Soup | [its level design introduction](https://raw.githubusercontent.com/crawl/crawl/master/crawl-ref/docs/develop/levels/introduction.txt) | Hand-made set pieces inside generated levels: "Simple pre-made pieces of maps are called "vaults", these can provide challenge, loot, flavour"; "These vaults come in all sizes, from mere 3x3 to level encompassing maps."; a floating vault "may be placed before the rest of the level layout is generated, and the rest of the level may be built around" it. |
| Brogue-style "machines" | [a design note](https://drwjf.github.io/roc/notes/machine.html) | A gimmick as a unit the generator places: "A machine is essentially a procedural mini-event embedded inside the dungeon."; "Each machine type is defined by a template describing what should appear and how it should be arranged." |

A model to propose (nothing here is decided):

1. **A floor is a plan of areas.** A handful of areas, each with a purpose and (later) an owner, joined by a main way and side ways. The plan is made first.
2. **Each kind of area has its own construction.** Barracks: many small rooms on a few storeys. A clan hall: one great space with dwellings on tiers and things happening at several heights. Warrens: long low tunnels that go under and round. A boss chamber: one space whose size comes from the boss's body and whose shape comes from its gimmick. Today's generator (pack small rooms, then cast them) becomes the construction of one kind of area, not of the floor.
3. **Size follows purpose**: who lives there, how many, and what the place is for.
4. **Hand-made where it matters, generated elsewhere**: a boss chamber and its gimmick are made by hand as a set piece and placed first; the plan and the common areas are generated round them.
5. His wish of 2026-12-16 (factions, territories, patrols inside a territory, raids on rivals) fits this directly: an area is a territory.

The mock has a fourth layout, **a floor of areas** (244 steps end to end, 90 seconds on foot, 36 enemies): barracks of 15 small rooms on three storeys with a watch walking the middle one; a clan hall of 70 steps by 4 storeys with tiers, tents and a bridge under the roof; warrens under both; a boss chamber of 90 steps by 7 storeys for a brute 5 bodies wide on a chain that reaches 20 steps, with two ledges, an arena below them and a gallery that goes round. The area names are drawn in the two wider views. It is one row of areas; a real plan would spread in both directions. Checked with `t6.cjs`: every area is reached on foot, the brute never passes the end of its chain, no frame over 17 ms, no console errors; two standing bodies overlapped in 7 of 4155 frames (enemies between two route requests).

How to start building, put to him as a card: one floor built by hand first (recommended: movement, bodies, surfaces and sight are proven on a fixed floor of areas before the generator learns to make them); the generator first; or free movement on today's floors first.

## Correction on heights (2026-12-28, 2:55 AM)

Where this note and the first versions of the mock say "storey", the mock's unit was 2.7 steps. That is half of a storey in today's game, which is 5.4 steps (166 px at 30.75 px a step; Mara is drawn about 0.85 steps wide and 1.95 tall). So the mock first drew today's rooms half as tall as they are. The mock now draws them at 12 by 5.4 steps and gives every size in steps: the hall 46 by 8, the chamber 200 by 30, the clan hall 70 by 11, the boss chamber 90 by 19. The planner's error; his judgements were made by eye against the figures, which were drawn to scale throughout.

His pick on how to start, the same night: "One hand-built floor first". The first stage is [P1.19](../stages/P1.19/NOTE.md).

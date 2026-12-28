# Design: the game as built

One page. It describes the build on the play link, not the whole vision. The wider concept is in the [brief](reference/BRIEF.md); the order in which the rest arrives is in the [roadmap](ROADMAP.md); which stages are accepted is in [STATUS](STATUS.md). Refreshed 2026-12-28 at P1.18.

## What the player does

You send one character, Mara, through one floor of a dungeon, from the lift to the gate. You never steer her step by step. You tap a place and she walks there; you tap a thing (a door, a container, a tent, a wall) and she walks to it and uses it. Each trip out from a camp is a small bet: how far to push, what to walk into, and when to turn back. An audience watches, and reacts to what she risks.

## The floor

The floor is a building shown in cross-section, with the front wall removed. Every floor is generated: 20 to 34 rooms of different widths and heights, packed into one of four plans (block, long, deep, warren) and then cast as room types (kitchen, store room, cells, shaft and so on) by weights and neighbour rules. The gate is at least 72 steps from the lift. Rooms are joined by doorways, stairs, ladders with hatches, and shafts. Doors and hatches can stand open or shut. A few ways start under rubble, a few rooms are sealed behind cracked walls, and one or two passages are hidden.

## Knowing and not knowing

A room is unknown, detected (a dark room, no details), scouted (what is in it and a level estimate) or cleared. What Mara knows comes from **line of sight**: she sees along a floor and through open doorways, and enemies see her the same way and come. At a shut door she can peep: it is instant, costs a little stamina, and can fail or give her away, less often as the skill grows. The level estimate is a range that always holds the truth.

When containers come into view she gets a **hunch**: one die is thrown for all of them, and each reads as worth opening or empty if the throw beats its number. Intuition, which grows with use, shifts the odds.

## Stamina, time and camps

Everything takes time, and nearly everything costs stamina: walking, peeping, searching, digging, each exchange of a fight. Stamina and health come back only while she rests at a camp, and she rests when you tap the tent. She starts with one camp at the lift. A new camp costs 2 supply crates, and crates are scarce, so where the camps go is the main long-term decision. With no stamina left, walking costs health.

## Fights, gear and levels

Fights run by themselves, one exchange every second and a half, where Mara and a group meet. Groups sit, patrol a route, or hunt by noise, and they walk through rooms other groups hold, so more than one group can be in a fight. Nobody strikes from a ladder except what flies. At zero health she is knocked out, wakes at the nearest camp twelve seconds later with half her health, and the enemies recover.

Equipment is worn on the figure in eleven slots and kept in a pack where each piece has a shape. A belt adds pockets for draughts. Experience raises her level, and with it health and attack. Rooms get harder with distance from the lift; the gate hall holds the gatekeeper.

## Walls, rubble and boards

A pickaxe with three uses knocks through a wall into the room behind it, into a sealed room through its cracked wall, or through a floor or ceiling at a step she picks. A broken floor leaves a bare hole. She can drop through it, and a fall costs health by its height, can stun her and can knock her out; one crate builds a ladder in it. Enemies use holes too: what flies is not hurt, and each kind's sheet says whether it takes a drop that would hurt it. Rubble can be cleared by hand, slowly, or with the pickaxe. A doorway can be boarded up for one crate: patrols turn back and hunters are held for a while. Digging is loud. There is always a way to the gate that needs no tool.

## What a floor holds

A floor type sets **budgets**: how many enemy groups, finds and supply crates a floor gets, whatever its size. **Tables** decide which enemies and which equipment. A group can carry a find and drops it when its last member falls. A room type has a **layout** of container spots; what is hidden in containers is dealt from its own budget when the floor is made, and a search opens the containers of a room one by one and gives what they hold. Searching is a skill of ten levels: each makes searches quicker, and every fifth can turn a find into a better one.

## The audience

A viewer count rises with risk and spectacle (a blind entry, a win against the odds) and falls on a knock-out, a retreat and a quiet stretch. Viewers send gift crates in tiers; a surge of viewers sends more.

## The workbench

Behind the Dev button is an editor for all of the above: floor types and their room mix, room types and their layouts, enemies, equipment, Mara's sheet, loot and enemy tables, budgets. Every value shows what 200 generated floors give, a tuned floor can be played at once, and changes come back to the planner as text. It is a desk tool and does not ship. Beside it, a watch tool lifts the fog, frees the camera and shows the whole floor.

## Why this shape

- Partial information plus a limited budget is what makes "where next?" a decision. Without sight and scouting it is a guess; without stamina it is free.
- It grows into the full game without a redesign: sending Mara becomes dispatching a party, walking in under-powered or blind becomes what the audience pays for, and camps become the settlement.

## Not in this build

No parties or recruits, no second floor, no classes, no settlement, no locks or keys, no real art or sound. Progress is kept in the browser only.

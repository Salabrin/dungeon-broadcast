# Research: Oxygen Not Included as a framework (2026-12-08)

Asked by Gilad: how Oxygen Not Included (ONI) handles moving units, building, exploring and making rooms, as a possible framework for floor exploration and settlement building here. Reference material, not a decision. "(memory)" marks what was not checked against a source today.

## How ONI works

**Units are never driven.** The player places orders in the world and the colonists ("duplicants") carry them out as well as they can; an order with no material or no path simply waits ([Wikipedia](https://en.wikipedia.org/wiki/Oxygen_Not_Included)). The one direct command is "move to" (memory).

**Who does what is decided by two layers of priority.** Each colonist has a level per kind of errand, from disabled to very high, and does the highest level available. Each building or order has a number from 1 to 9 that breaks ties inside a level. A last tie is broken by a hidden default, or by distance if the player turns "proximity" on. A yellow alert on one order, or a red alert on the colony, overrides everything except staying alive ([Priority overlay](https://oxygennotincluded.wiki.gg/wiki/Priority_Overlay)).

**Colonists split their day.** A cycle is 600 seconds in 24 blocks; each block is work, bathtime, downtime or bedtime, 18 of them work by default, and the player can run several schedules as shifts ([Schedule](https://oxygennotincluded.wiki.gg/wiki/Schedule)). Needs (breath, food, bladder, sleep) interrupt work at fixed thresholds ([Duplicant](https://oxygennotincluded.wiki.gg/wiki/Duplicant)).

**Doing a job makes a colonist better at it.** Eleven attributes train through use; construction, for instance, gives +25% build speed a level. Skill points buy skills that raise an attribute and unlock things ([Skills](https://oxygennotincluded.wiki.gg/wiki/Skills)).

**Building is a chain of errands.** The player places a ghost of the building. That creates, in order, a dig errand, a supply errand to carry the material, and a build errand, and three different colonists may do them ([Build](https://oxygennotincluded.wiki.gg/wiki/Build)). Taking a building down returns its material (memory).

**Exploring is digging.** The world is a side-on grid of tiles, solid almost everywhere, with the colony starting in a small pocket. Everything beyond is dark until dug towards (memory). Regions differ in material, temperature and creatures, and later ones cannot be breathed in, so the player must prepare before going ([Wikipedia](https://en.wikipedia.org/wiki/Oxygen_Not_Included)). Progress is gated by skill: the rock that walls regions off needs a digging skill of the second tier, and old ruins need a demolition skill ([Skills](https://oxygennotincluded.wiki.gg/wiki/Skills)). Colonists walk, climb ladders, hop small gaps and reach about two tiles to dig or build (memory).

**Rooms are recognised, not placed.** Any space closed by walls and doors is a room. It gets a type when it has the right size, the required furniture and nothing forbidden, and the type gives a bonus. Examples: barracks (12 to 64 tiles, beds, no industrial machines, morale +1); mess hall (12 to 64, a mess table, morale +3); great hall (32 to 120, a mess table, a recreation building and decor, morale +4); stable and greenhouse (12 to 96, their station, which only works inside such a room). A room that fits two types is "miscellaneous" and gives nothing. Rooms improve in chains by swapping furniture: latrine to washroom, barracks to luxury barracks to private bedroom, mess hall to great hall to banquet hall ([Room](https://oxygennotincluded.wiki.gg/wiki/Room)).

**The player reads the colony through overlays**, one per system. The designer's stated aim: "visualise the data in such a way that players can make an informed guess", and "if they fail, try and make that fun" ([interview](https://gamedeveloper.com/design/what-makes-a-great-sim-game-i-oxygen-not-included-i-designer-weighs-in)). The stated influences are Dwarf Fortress, Prison Architect and The Sims.

**Where it hurts.** The priority system is the part players complain about most: labels that do not match what they control, and supply and build done by different colonists so that one walks far to deliver and another walks far to build ([forum thread](https://forums.kleientertainment.com/forums/topic/141968-priorities-are-so-broken-why-do-they-exist/)). The designer himself called the game "only a few steps away from technically being work" ([interview](https://gamedeveloper.com/design/behind-the-design-of-hit-sim-game-i-oxygen-not-included-i-)).

## What carries over, at the scale of rooms

This game already has the skeleton: [DESIGN](../DESIGN.md) says the player never steers Mara, picks a room and says what to do there, and that camps become the settlement. ONI shows how that grows up.

| ONI | Here | Earliest sensible phase |
|---|---|---|
| Orders placed in the world, taken up by whoever is free | Orders pinned to rooms (scout, clear, search, collect, dig, camp) that wait in a list instead of replacing each other | A small stage before or inside P2 |
| One priority per kind of errand per colonist, one number per order | One role per party (scouts, fighters, haulers) and one number per order; nearest order wins a tie; one party does every step of a job | P2 |
| Schedules and needs | Stamina, health and camps already do this; a rest rule per party ("go home below 40%") instead of a clock | P2 |
| Attributes that train through use | Scouting, searching and intuition already do | Done |
| Skill that gates terrain | Perception for secret passages, pickaxe for cracked walls; later, tools or skills for harder walls | P0.4, P3 |
| Dig to explore | Digging through a wall into rock to make a new room beside a claimed one | P6, perhaps a first taste in P3 |
| Ghost, then dig, supply, build | Mark a fixture in a claimed room; a party carries supplies there and builds it | P6 |
| Rooms recognised by content, with upgrade chains | A claimed room gets a type from its fixture and nothing forbidden: camp, then bunk room, mess, workshop, each with one bonus and a chain | P6 |
| Overlays | One view per question: danger, what is ordered, what each room is | With each system |

## What should not carry over

- **The tile simulation.** Gas, liquid and heat are ONI's actual game. The hook here is the audience. Take the way orders and rooms work, not the physics.
- **Tiles at all, for now.** Floors here are graphs of rooms. Free digging and free building on a tile grid would replace the floor generator, the route finder and the view. Rooms as the unit keep everything built so far.
- **Two layers of priority with hidden tie-breaks.** Use one number and a role, show why a party chose what it chose, and keep a job's steps with one party.
- **Attention as the cost.** ONI wants the player watching. An idle game wants orders that persist: standing rules such as "scout before entering", "collect what fits", "drink below 40%". ONI has few of these.

## Proposal, not yet decided

Adopt "ONI at room scale" as the framework for P2 (parties) and P6 (settlement), and write it into the roadmap when P1 is done. The cheapest test of it is an order list for Mara: queue several room orders and watch her work through them. That is the first idle-feeling minute of this game and the base parties will need.

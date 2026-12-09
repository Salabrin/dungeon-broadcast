# P1.5: A place in the room

Fun question: does tapping where she should go, and watching her walk there, feel better than picking rooms, without turning the game into steering?

This is the first of the movement stages. Gilad chose "Movement first, fights as today": this stage gives everything a place and lets him tap to move. Being seen by range, noise, fights by reach, doors that shut, rooms of other sizes and dropping through holes are each a later stage.

## Scope

1. **Steps.** Every room is 8 steps wide (`RULES.steps`). Mara has a room and a step. So does each living enemy, container, loose item, unopened crate and camp, and each doorway, ladder and wall segment has the step it is reached from. All are whole numbers in the state and replay exactly from the seed. Where a thing is drawn comes from its step: the view stops keeping its own layout of loot and containers. P1.1's rule holds in the rules now: a find lies in front of its container, a kill's drop where the enemy stood, a discard at Mara's feet, an overflow in front of its crate.
2. **Tap a thing.** Every existing order (search, pick up, open a crate, camp, scout at a door, work on a wall, rubble or barricade, go through a doorway or ladder) first walks her to that thing's step, then does it. Across rooms she takes the shortest route by doorways and ladders, as today.
3. **Tap the floor.** A tap on the floor of any known room is `go` with a step: she walks there and stops. This replaces the go marker on each room. A drag still moves the map. The stop × halts her on the step she has reached.
4. **What a step costs.** A step takes an eighth of `walkTime` and of `walkCost`, so crossing a room costs what it does today. A ladder costs one room's worth, plus the walk to its foot or head. Exhaustion applies by the step.
5. **Enemies stand somewhere.** A group has a spot in its room, placed from the seed away from the doorways. A group that moves between rooms does so on today's timing and takes a spot on arrival. A fight starts when Mara is within `RULES.engage` (3) steps of a living enemy in the same room, or when a group arrives in the room she is in, as today. The fight itself is today's fight with every living enemy in that room. So she can stand on the doorway step of an occupied room and look, as a sight line already lets her; one step further and it begins. Nothing but walking can be ordered in a room with living enemies, as today.
6. **Walking in blind** is judged and paid by the audience when the fight starts, not at the doorway, so stepping in and out earns nothing.
7. **On screen.** Mara walks step by step at the speed the rules give. A small ring marks where she is headed until she arrives. Enemies stand at their spots and close on her when a fight starts (drawing only). Markers stay fixed and behind the figures, as in P0.8.

## Out of scope

Sight, notice or noise by range. Who can reach whom in a fight, breaking away, doorways that limit attackers. Doors that shut. Rooms of other sizes, stairs, shafts. Dropping through a hole or building a way down. Anything Mara does by herself. Tuning beyond the two new numbers.

## Depends on decisions

[DECISIONS](../../DECISIONS.md), 2026-12-09: his comment on board 14b ("Tap on a thing to move to it and perform an action, tap on the floor to move to that space"), "Let's go with the suggested", and the card "Movement first, fights as today". Planner assumptions, listed to him: 8 steps a room at today's cost per room; fights start within 3 steps; the doorway step of an occupied room is safe; blind entry pays at the start of the fight; the room go marker goes; a ladder costs a room's worth.

## Checks

- Tests: exact replay with positions; a walk across a room costs today's time and stamina; tap-the-floor stops on the asked step and × stops on the reached one; a fight starts at 3 steps and not at 4, and on a group's arrival; no order but walking is accepted beside living enemies; blind entry pays once, at the fight, and never for stepping in and out; finds, drops, discards and overflows lie where item 1 says, across reload; an older save is refused cleanly and replaced.
- `npm run bot 30`, all policies, before and after, every line. The bots keep their policies and order the same things. Figures will move a little because routes inside rooms now count; say which and by how much, and do not tune anything to hide it.
- `npm run shot`, every suite, PNGs read. New suite, with real clicks: a tap on the floor, Mara stopped within 2 px of that step; a tap on a container two rooms away; a stop mid-walk; the doorway step of an occupied room with no fight, then one step in and the fight; a drag that moves the map and orders nothing; phone width by touch. Zero console errors, clock 1.00×.

## Deliver

Branch `stage/p1.5-a-place-in-the-room` from `origin/main`, once STATUS there says P1.3 and P1.4 are accepted. Push, fill in the part below, and report. Do not merge, do not open a pull request, and do not edit STATUS or DECISIONS; list what you had to choose under "Assumed".

---
Built: not yet
Results:
Known wrong:
Verdict: not played yet

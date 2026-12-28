# Play notes given during P1.19 (the director, 2026-12-28, 11:43 AM)

Given after P1.19 went onto its own link (footer `1acc3d8 (2026-12-28 08:20 UTC)`). All three are about the old floor, which both links open first, not about the proving floor. His words, in full and unchanged:

1. "When interacting with a blocker the character should be right on it (right now if there's a blocker at the top of stairs and I use the pickaxe to remove it the action happens at the bottom of the stairs)"
2. "When killing enemies they spawn items at a fixed point in the room the player is in instead of at the spot where they died"
3. "Opening a door still reveals an entire room instead of only what's in the cone of vision, opening a door shouldn't immediatly reveal the entire room (even if it's in the fog of war), only things that the player has seen should be added to the map. Seems like this behavior also applies for things like perception checks (i.e. opening a room does a perception check for the entire room), that shouldn't be the case - everything is vision dependent, if you can't see it you can't roll for it."

## What the code does today (planner, read at `ce090bb`)

1. Work on a blocked way is done from `edgeStep(a,b)`, the step in her own room under the way (`src/sim/game.ts`, the `work` order). A way has no length in the old floor, so a blocker "at the top of the stairs" has no place she could stand beside.
2. `dropLoot` puts the items in her room, at the last enemy's step when the group is in her room and at her own step when it fought from next door. An enemy's step is the whole group's one step, often the middle of the room, while the scene spreads the figures out on places the rules do not hold. So the thing lands where the rules had the group, not where the figure was drawn.
3. Knowledge is held by room (`room.knowledge`), and the hunch roll judges every container on her line and in range, where a line is a whole room once its door is open.

All three come from the same root as his notes of [P1.18](../P1.18/PLAY-1.md): a place is a room and a whole step, a way has no length, and sight is by room.

## Where each goes (planner's proposal, told to him)

- 3 is the next stage on the proving floor, sight: the cone and short reach he picked, memory of what was seen and not of rooms, only seen things on the map, and a roll only for what she has seen.
- 2 goes with fights on the new floor: each enemy is its own body with its own place, and what it drops lies where it fell.
- 1 goes with the stage that brings blockers and tools to the new floor: a blocker has a place on its way, she walks up to it and works from there.

Assumed: the old floor is not patched for these, since it is being replaced.

# P1.8 fix round 4: the hunch roll works by sight and range

For the builder's EXISTING P1.8 conversation. Branch `stage/p1.8-floor-generator`, on top of fix round 3 (`5cd1169`).

His words (2026-12-13), after fix round 3: "Re: perception roles, typically this is done in a range, right? So rather than triggering an entire room it should trigger for what's visible and in range, right?" and "I think once a thing is in range it rolls regardless of combat status". This replaces "when Mara first enters a room" in [FIX-3](FIX-3.md), which was the planner's wording. Everything in FIX-3 that this note does not change stays.

## What changes

1. **In sight and in range.** A container is judged the moment its spot on the floor is on one of Mara's lines of sight and within her sight range, which is her Sight times `RULES.steps` (16 steps at Sight 2), counted in steps the way P1.7 counts a line of sight to an enemy. Rooms do not matter: she reads a container through an open doorway or hatch if the line and the range reach it, and a container at the far end of a long hall is judged only when she has walked near enough. A shut door, rubble and a barricade block the line as they do for sight.
2. **Regardless of a fight.** It happens while enemies are in the room, while she is noticed, and during a fight. Nothing waits for the room to be cleared.
3. **Still one roll for a room.** The face is rolled once, the first time any container of that room is judged, from the room's own stream as now, with each container's number fixed at that moment from her skill then. Containers of that room that come into sight and range later are judged against the same face and numbers. No second die for the room.
4. **What the player sees.**
   - At the first judging for a room: the die over her head and the verdict plate exactly as built in fix round 3. The count on the plate is of the containers judged at that moment: "N of M read", where M is the containers in sight and range then, in whichever room they are. If none of those is read: the red cross and "Nothing stands out".
   - A container judged later and read: its ring and its mark, with no die and no plate. A container judged later and not read: nothing.
   - The ripple runs outward from where she stands, as now, over the containers judged at that moment.
   - A container that has not been judged yet shows no mark, as now for an unread one.
5. **The log**: one line at the first judging for a room, as now.
6. **Practice**: a room counts once, at the first container of that room she reads, whenever that is. `RULES.hunchesPerSkill` goes from 5 to 4 (counted below).
7. **The start room**: its containers are judged at the start like any others, by sight and range.
8. The save version goes up if the stored check changes shape.

## Counted by the planner (30 careful floors at `5cd1169`, a trial patch, reverted)

Floors that reach intuition 1, 2 and 3: as built in fix round 3 (5 a level) 26, 8, 1. With sight and range and 5 a level: 26, 11, 2. With sight and range and 4 a level: **28, 22, 9**, which is the pace intuition had before the dice came in (29, 20, 9, P1.6 review). Careful finishes 30 of 30 in 13.0 minutes with no knock-outs in each trial; only hunch counts move.

## Checks

- Tests: a container out of range is not judged and shows nothing; it is judged on the step that brings it into range; one behind a shut door is not judged and is judged when the door opens; one in the next room is judged through an open doorway; judging happens with enemies in the room and during a fight; one face for a room however many times its containers come into range; the plate's count is of the containers judged at that moment; practice once a room at the first read; the same seed gives the same result; the share of containers read at each skill, over containers judged, stays within three points of 25, 40, 55 and 70%.
- `npm run bot 30` before (`5cd1169`) and after, in `BOT.md`: every line except the hunch counts identical. Give the careful floors reaching intuition 1, 2 and 3 beside the planner's 28, 22, 9.
- `npm run build`, then `npm run shot` on both renderers. New pictures by real play at 0.62 and 1.55 and on a phone: a long hall where the near containers are marked and the far ones are not yet; the same hall after she has walked on, with later marks and no second die; containers in the next room read through an open doorway; a roll during a fight.
- A warning or a console error is a defect.

## Assumed by the planner (say if any is wrong)

1. One roll for a room is kept, so there is still one die; range decides when each container is judged. In the games he named each thing rolls for itself, which would bring back a die for each container.
2. Her range for a hunch is her sight range, 16 steps today, with no bonus.
3. The plate counts only the containers judged at that moment, so in a long hall it can say "2 of 3 read" and more marks appear as she walks.
4. Four hunches a level.

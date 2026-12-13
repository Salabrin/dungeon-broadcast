# P1.8 fix round 4: the hunch roll works by sight and range

For the builder's EXISTING P1.8 conversation. Branch `stage/p1.8-floor-generator`, on top of fix round 3 (`5cd1169`).

His words (2026-12-13), after fix round 3: "Re: perception roles, typically this is done in a range, right? So rather than triggering an entire room it should trigger for what's visible and in range, right?" "I think once a thing is in range it rolls regardless of combat status", and, correcting the planner's first version of this note, "Not one roll and one die for a room, one roll and one die for all items in range (i.e. all items that enter range within a ~second as an example get rolled into a single dice)". This replaces "when Mara first enters a room" in [FIX-3](FIX-3.md), which was the planner's wording. Everything in FIX-3 that this note does not change stays.

## What changes

1. **In sight and in range.** A container is judged the moment its spot on the floor is on one of Mara's lines of sight and within her sight range, which is her Sight times `RULES.steps` (16 steps at Sight 2), counted in steps the way P1.7 counts a line of sight to an enemy. Rooms do not matter: she reads a container through an open doorway or hatch if the line and the range reach it, and a container at the far end of a long hall is judged only when she has walked near enough. A shut door, rubble and a barricade block the line as they do for sight.
2. **Regardless of a fight.** It happens while enemies are in the room, while she is noticed, and during a fight. Nothing waits for the room to be cleared.
3. **One roll and one die for each batch, not for a room** (his). The containers that come into sight and range together are rolled together. A batch opens when a container comes into sight and range and no die is showing; every container that comes into sight and range within `RULES.hunchWindow`, new, 1 s, joins it, from whichever rooms they are. When the window closes the batch gets one d20, and each of its containers is read when that face is at least its own number (her skill's number at that moment, shifted by that container's own fixed shift of -4 to +4). One die shows at a time: containers that come into range while a die or its plate is showing wait, and form the next batch as soon as it has gone. The face comes from a stream of its own keyed by the batch's first container, never from the main one, so loot and fights do not move and the same seed and the same walk give the same rolls.
4. **What the player sees.**
   - For each batch: the die over her head, tumbling for the length of the window and landing as it closes, then the verdict plate as built in fix round 3: green, a tick and "N of M read", or red, a cross and "Nothing stands out", where M is the containers in the batch. Then the ripple outward from where she stands over the batch's read containers.
   - A container that has not been in a batch yet shows no mark. A container in a batch and not read shows nothing, as now.
   - Standing still in a small room this is one die. Walking down a long hall it is the first die for what she can see, then another for what comes into range further on.
5. **The log**: one line for each batch, as the line is now.
6. **Practice**: once for each batch in which she reads at least one container. `RULES.hunchesPerSkill` goes from 5 to 4 (counted below).
7. **The start room**: its containers are judged at the start like any others, by sight and range.
8. The save version goes up if the stored check changes shape.

## Counted by the planner (30 careful floors at `5cd1169`, a trial patch, reverted)

Dice: 16.4 a floor, about one for each room she walks through, 4.3 containers to a die (14 at most). About half the dice read at least one container.

Floors that reach intuition 1, 2 and 3: as built in fix round 3 (5 a level) 26, 8, 1. With batches and 4 a level: **29, 21, 13**; with 5: 26, 13, 5; with 6: 23, 7, 2. The pace before the dice came in was 29, 20, 9 (P1.6 review), so 4 is the nearest, a little fast at the top. Careful finishes 30 of 30 in 13.0 minutes with no knock-outs in each trial; only hunch counts move. Letting dice overlap, or a window of half a second, changes these by a floor or less.

## Checks

- Tests: a container out of range is not judged and shows nothing; it is judged on the step that brings it into range; one behind a shut door is not judged and is judged when the door opens; one in the next room is judged through an open doorway; judging happens with enemies in the room and during a fight; containers that come into range within the window share one face, and one that comes later gets a new one; containers of two rooms in one batch; no second die while one is showing, and the waiting containers roll straight after; the plate's count is of the batch; practice once a batch with a read; the same seed gives the same result; the share of containers read at each skill, over containers judged, stays within three points of 25, 40, 55 and 70%.
- `npm run bot 30` before (`5cd1169`) and after, in `BOT.md`: every line except the hunch counts identical. Give dice a floor, containers to a die, and the careful floors reaching intuition 1, 2 and 3 beside the planner's 16.4, 4.3 and 29, 21, 13.
- `npm run build`, then `npm run shot` on both renderers. New pictures by real play at 0.62 and 1.55 and on a phone: a long hall where the near containers are marked and the far ones are not yet; the same hall after she has walked on, with a second die for the containers that came into range; containers in the next room read through an open doorway; a roll during a fight.
- A warning or a console error is a defect.

## Assumed by the planner (say if any is wrong)

1. The window is 1 s (his "~second"), and the die tumbles for that second, so it lands when the batch is complete.
2. One die at a time: what comes into range while a die or plate is showing waits for the next die.
3. Her range for a hunch is her sight range, 16 steps today, with no bonus.
4. Practice counts once for each batch with a read, and a level takes 4 hunches.

# P1.8 fix round 3: one hunch roll for a room

For the builder's EXISTING P1.8 conversation, after fix round 2 is pushed. Branch `stage/p1.8-floor-generator`.

His play note (his): "There are a lot of container in every room and doing a dice animation for each of them feels excessive, also the fail/success state of this animation is not clear enough at all". His pick of 2026-12-12 from an animated mock: **"A. One die over Mara"**. The mock shows the intent: https://claude.ai/artifact/6UL1g3RWejci4qncpqUdJV ([page](../../reference/mocks/hunch-roll/index.html), way A). Research: [hunch roll](../../reference/RESEARCH-2026-12-12-hunch-roll.md). His earlier asks stay: the outcome is per container, and a roll that fails is still shown.

## What changes

1. **One roll for the room.** When Mara first enters a room with containers, one d20 is rolled for the room in place of one for each container. Each container has its own difficulty: today's number for her skill (16, 13, 10, 7) shifted by a whole number from -`RULES.hunchSpread` to +`RULES.hunchSpread`, new, 4. She reads a container when the roll is at least that container's number. The roll and the shifts come from the room's own stream (the one `roomThought` already uses), the roll first and then the shifts by container index, so loot and fights do not move and where she stands does not change what she reads.
2. **What a read container shows is as today.** A glint on a container that holds something in a room worth searching, a cobweb on one that can never hold anything, nothing where it is still open. A container she did not read shows nothing. The marks stay until the container is opened, as today.
3. **Practice.** A room counts once when she reads at least one container. `RULES.hunchesPerSkill` goes from 7 to 5 (counted below). A room with no containers and the direction hunch are as today and have no die.
4. **What the player sees**, in this order:
   - One die tumbles over Mara's head for `RULES.dieTumble`, and lands on the face that was rolled.
   - A verdict plate beside the die for `RULES.dieVerdict`, new, 1.2 s, the same length for a pass and a fail. A pass: the die turns green, a tick, and "N of M read", where M is the containers in the room. A fail (nothing read): the die turns red, a cross, and "Nothing stands out". The verdict is told by colour, by shape and by word together.
   - On a pass, a ripple runs outward from her: each read container gets a short ring and its mark, nearest first, `RULES.dieRipple`, new, 0.08 s apart. The whole thing takes under 3 s in a room of ten containers.
   - No die over any container. `RULES.dieBright` and `RULES.dieDim` go.
   - With reduced motion: no tumble and no ripple; the face, the verdict and the marks appear at once and the plate stays the same 1.2 s.
5. **The log** gets one line for the room either way: the roll and the count on a pass ("Hunch 17: read 7 of 8"), the roll and "nothing stands out" on a fail. The words go in `src/ui/strings.ts`.
6. **Saves.** The stored check changes shape (one face, a number for each container), so the save version goes up and an older save is replaced with a fresh floor, as before.

## Counted by the planner (30 seeds at `ac2f88b`, a trial patch, reverted)

A floor has 16 rooms with containers, 5.1 containers in each (2 to 10).

| Skill | Containers read, today and after | A room where she reads at least one: today | after | A room where she reads all: today | after |
|---|---|---|---|---|---|
| 0 (needs 16) | 25% | 71% | 38% | 1% | 11% |
| 1 (needs 13) | 40% | 87% | 53% | 4% | 26% |
| 2 (needs 10) | 55% | 94% | 68% | 10% | 41% |
| 3 (needs 7) | 70% | 98% | 83% | 22% | 56% |

So the share of containers read does not change, but the luck is shared: at the start she reads nothing in about six rooms in ten (three in ten today), and when she does read she reads more of the room.

Practice pace on 30 careful floors (floors that reach intuition 1, 2 and 3): today, 7 a level: 30, 16, 2. One roll with spread 4 and 5 a level: 27, 15, 4. With 4 a level it is 28, 21, 12 (too fast); spread 3 or 5 with 5 a level gives 27, 11, 3 and 27, 15, 5. Careful still finishes 30 of 30 in 12.3 minutes with no knock-outs in every trial.

## Checks

- Tests: one face for a room and the same one on every container; each container's number within the spread; a container is read exactly when the face is at least its number; her position does not change the result; the same seed gives the same result; marks as in item 2 for a room worth searching, a room that never holds anything and one in between; practice once a room and only with a read; over seeds 1 to 30 the share of containers read at each skill is within three points of 25, 40, 55 and 70%.
- `npm run bot 30` before (the fix round 2 tip) and after, in `BOT.md`: every line except the hunch counts must be identical. Give the floors reaching intuition 1, 2 and 3 for careful beside the planner's 27, 15, 4.
- `npm run build`, then `npm run shot` on both renderers. New pictures by real play at 0.62 and 1.55 and on a phone: the die in the air over Mara; a pass with its plate and count; a fail with its plate; the ripple half way; the marks after the plate has gone; a room of ten containers; the same with reduced motion. The plate must not be cut off at the edge of the map or cover Mara.
- A warning or a console error is a defect.

## Assumed by the planner (say if any is wrong)

1. "Per container" is kept by giving each container its own number against the one roll, so luck is shared within a room. The other reading, one visible die with separate hidden rolls behind it, would keep today's numbers but the face shown would decide nothing.
2. The shift is random for now, -4 to +4. It becomes how well a thing is hidden when the stage on what is in a room gives containers that.
3. Practice goes from 7 to 5 a level to hold today's pace.
4. The plate's words are on the map for 1.2 s, as in the mock he picked, although nothing else on the map is written.
5. A failed roll also gets a log line.

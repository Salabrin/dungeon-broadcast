# P1.6 fix round 4: three small things from the review of round 3

For the builder of P1.6, on the same branch, after `296b1f7`. All three are the planner's, from the [review](REVIEW.md) of fix round 3. No play rule changes.

## 1. The red test measures a rule that has gone

`tests/sim.test.ts`, "a careful automated player finishes every floor from a fresh start, in a sensible time", asks for more than 10 paid looks a floor and more than 8 minutes. Since fix round 3 she sees through open doors for nothing, so a careful floor needs fewer paid looks and is a little quicker. You were right to leave it red. The planner changes what it asks, because the old numbers stood for "she knows what she walks into" and "the floor takes real time":

- every seed is finished, in more than 6 and less than 45 minutes;
- at most 2 blind entries on a floor;
- at least 1 paid look on a floor.

If a seed fails these, do not loosen them: report the seed and its numbers.

## 2. Intuition grows twice as fast as before

Hunches went from 8.3 to 10.0 a floor to 18.2 to 20.1, because with a check on every container most rooms now have one that passes. The planner's "once a room" did not hold the pace it promised. Set `hunchesPerSkill` from 4 to 9 so that a level of intuition takes about as many rooms as it did. Give hunches a floor and the floor on which a careful player reaches each level, before and after.

## 3. The camp question covers the viewer count

Moved clear of the side panel, the question now lies over the viewer chip at the top right of the map. It must cover neither the chip nor the panel.

## Checks

`npm test` (242 of 242), `npm run bot 30` with every line that moves explained (item 2 can move anything that depends on intuition), `npm run build`, and the capture suites that touch the camp question and the hunch on both renderers. Add a short "Fix round 4" part to NOTE.md.

## After the report (2026-12-11): the number in item 2 was wrong

The planner set 9 without counting it. Counted on the 30 seeds with the careful bot, floors that reach intuition 1, 2 and 3 and the median rooms it took:

| `hunchesPerSkill` | Level 1 | Level 2 | Level 3 |
| --- | --- | --- | --- |
| 4, before fix round 3 | 29 after 13 rooms | 20 after 20 | 9 after 25 |
| 9, as built | 28 after 16 | 7 after 25 | none |
| 7 | 30 after 13 | 22 after 22 | 5 after 28 |
| 6 | 30 after 12 | 26 after 19 | 18 after 25 |

Set `hunchesPerSkill` to 7. Checks: `npm test`, `npm run bot 30` with the moved lines explained, `npm run build`. One line under "Fix round 4" in NOTE.md.

# P1.6 fix round 1: patrols that roam, and five smaller things

For the builder of P1.6, on the same branch (`stage/p1.6-doors-and-hatches`), after `9ecfd38`. Sources: Gilad's pick on the card about patrols, and the planner's [review](REVIEW.md), findings 1 to 4, 6 and 7. Item 1 is his decision. Items 2 to 6 are the planner's; items 3 and 4 correct the planner's own brief.

## 1. A patrol's own route starts open (his pick)

On the build as it is, 84 of 114 patrols over 30 floors cannot take one step: rats and bats cannot open, every hatch is shut and so are half the doors. Gilad chose "Their own route starts open": doors and hatches on a patrol's route start open, so rats and bats roam as before, and shutting one still turns them back.

When a floor is made, every door and hatch between two neighbouring rooms of a patrol's `run` starts open. Keep the draws from the door stream exactly as they are, one per door, and open the route afterwards, so every other door and hatch of a seed stays as it is in `9ecfd38`. Nothing else about patrols changes: one that meets a door Mara has shut still turns back.

Counted by the planner on seeds 1 to 30, for you to check against: 117 doors and hatches open up; 127 of 180 hatches and 259 of 630 doors stay shut; 103 of 114 patrols have their whole route, 8 part of it and 3 none (rubble).

Change the test "every hatch shut and 40% to 60% of doors" to say what is now true: every hatch and door on a patrol route open, every other hatch shut, and the door draws unchanged.

## 2. After a peep the choices stay up

Today a click on Peep closes the choices, so opening the door she has just looked through takes a second click on the door. After a peep that leaves her standing at the door (it worked, or it failed quietly), the door's choices stay showing. If she was noticed the fight starts as now.

## 3. Boarding an open door shuts it when the boards go up

Today the door shuts the instant the order is given, and stopping the work leaves it shut: a free instant close. The door stays open while she builds and shuts when the barricade is finished. Stopping the work leaves it open. The crate is spent at the order, as today.

## 4. An open hatch offers "look first"

The brief's item 5 left it out, so an open hatch gives close and board up only, while an open door gives look first as well. An open hatch offers look first, close, board up. The rungs still climb.

## 5. The patrol line names what it met

"A patrol turns back at the barricade" is shown at a shut door too. Say door or hatch when that is what turned it, in `strings.ts`.

## 6. The capture run passes in software rendering

Counting browser warnings as failures is right. In software rendering Chrome prints "GPU stall due to ReadPixels" every time a screenshot is read back, by your own account on main as well, so all 14 suites end red there with every check inside them passing. Let that one renderer message through by its exact text, and nothing else. Then run `npm run shot` once with software rendering forced and report it. If the "blit feedback loop" warning shows again, find what draws into the frame it reads from and report the cause; do not filter it.

## Checks

- `npm test`, with tests for items 1 to 5.
- `npm run bot 30` before (`9ecfd38`) and after, every line, added to [BOT.md](BOT.md) as a new section. No policy may finish fewer floors. Report the patrol counts as in item 1, and explain each line that moves; more patrols roaming should bring more meetings.
- `npm run build`, then `npm run shot`: all 14 suites, on the default renderer and once in software rendering. New pictures by real clicks for items 2 and 4.
- Add a "Fix round 1" part to the Built, Results and Known wrong sections of [NOTE.md](NOTE.md); keep it short.

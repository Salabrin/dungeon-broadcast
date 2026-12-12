# P1.8 fix round 2 (planner, 2026-12-12)

For the builder's existing P1.8 conversation, on `stage/p1.8-floor-generator` after `ac2f88b`. Three of Gilad's [play notes](PLAY-1.md). Lines marked (his) are his words; the rest is the planner's reading, listed under "Assumed".

## 1. Nobody appears anywhere: she is never moved without walking

(his) "Clicking "open hatch" causes the player to appear at the bottom of the ladder without animating down. Same goes for opening any room that has an enemy in it, the player doesn't walk in he just appears inside"

Today `finishSwing` in `game.ts` puts her on the doorway step of the enemies' room the instant a door she opens swings onto them, and a noticed peep "pulls Mara inside". At a hatch that step is the foot of the ladder.

New rule: **opening a door or hatch onto enemies, or being noticed at a peep, does not move her.** She stays on the step, or the rung, she gave the order from. Every living enemy in that room notices her at once, whatever its reach, and comes for her under P1.7's chase rules; the fight begins where they reach her, by the rules for floors, stairs and ladders of this stage. So an enemy on a ladder below an open hatch cannot strike her and she can strike it from the head of the ladder; if she is on the ladder herself she climbs on to the end she was heading for, at walking pace.

Unchanged: what it costs. A door opened with no reading of the room is a blind entry, counted and paid as today. After a noticed peep the enemies still strike first when they reach her. "The fight starts at the door" (his pick, 2026-12-11) holds: it starts where she stands at it.

The words of the "noticed" log line change with the rule (`strings.ts`): nobody is pulled inside.

General check, as a test: over careful, bold and builder runs on seeds 1 to 30, her position never changes between two moments by more than walking or climbing allows in that time.

## 2. Enemies walk the building

(his) "Enemies don't all follow proper geometry, for instance they float down a room instead of using stairs, they float up a ceiling instead of using the hatch, etc. Let's use proper pathfinding"

Today only a chasing, searching or returning group walks step by step. A patrol on its round and a hunter roaming change room in one instant (`cross` in `living.ts`), and `FloorScene` glides the picture in a straight line between the two rooms over two seconds.

New rule: **every move an enemy makes is walked.** Along the floor to the opening, through the doorway, up or down stairs and ladders rung by rung, through the hatch. One route-finder in `src/sim` serves Mara and every enemy; no second copy. Doors as today: a kind that cannot open a door does not pass a shut one; a patrol's own route starts open.

- Pace: a new number `RULES.strollStep`, **1 second a step or rung**, for a patrol's round and a roaming hunter. A chase stays at `chaseStep`.
- Timers: `patrolTime` and `huntTime` start when the group sets off, as today. If the walk takes longer than the timer, it sets off again on arrival.
- A group on a ladder or stairs is where the sim says it is for sight, notice and fights: it can be seen, struck from the head of a ladder, and cannot strike from one.
- The picture draws each enemy at the sim's step or rung, moving smoothly between one step and the next. The glide between rooms goes.

Check, as a test: over 30 seeds and ten minutes of every group moving, no enemy's position changes by more than one step or one rung in a move, and never between two rooms that have no opening between them at that spot.

## 3. The eye shows only on an enemy she can see

(his) "There's an eye indicator that appears on the left most side of the screen to indicate perception of... something? This is only a thing if you can see the enemy before he sees you so you get a chance to move out of detection range, you shouldn't be able to see that "something" is going to detect you soon"

The P1.7 brief (item 9) put an eye or a "!" at the edge of the map for an enemy she cannot see. That was the planner's rule and it goes:

- No mark at the edge of the map, of any kind.
- The eye, the "!" and the "?" are drawn only on an enemy that is in her sight at that moment.
- No log line for an enemy she cannot see: "Something is starting to notice Mara." goes. The line that names a kind stays for one she can see.

So an enemy she cannot see can notice her and set off with no warning; she learns of it when it comes into sight, or by ear as today's rustle.

## Automated players

`tools/botlib.ts`: after an opening or a peep that alerts a room, a policy stands its ground or acts as it does today when chased; it must not walk in and out. Nothing else in the policies changes. If any policy other than rush no longer finishes 30 of 30, say so first, with the seeds and what happened; do not tune.

## Checks

- `npm test`, all green. Tests and pictures that assert the edge eye, the pull inside or a room-to-room hop change with the rules; list each and say so. Never weaken a check that still applies.
- `npm run bot 30` before (`ac2f88b`) and after, every line, added to `BOT.md`, with the P1.7 sight counts (noticed, reached, joined, broken rests).
- `npm run build`, then `npm run shot` on both renderers. New pictures by real clicks: a door opened onto enemies, at the moment it opens and when they reach her; a hatch opened from above with the enemies climbing; a patrol half-way up stairs and half-way through a hatch; a chaser out of her sight with nothing at the edge of the map.
- Report as before. Do not merge.

## Assumed by the planner

1. She stays and they come to her, in place of her walking in. It follows his pick "The fight starts at the door" and his rule "All line of sight dependent, we don't care about rooms".
2. Everyone in the opened room notices at once, a slime included.
3. A stroll is 1 second a step, half the speed of a chase. Not counted: the bots' sight counts will show what it does.
4. The "!" of an unseen chaser goes with the eye, and so does its log line.

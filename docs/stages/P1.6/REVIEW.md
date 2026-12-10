# P1.6 review (planner)

Reviewed 2026-12-10 at `9ecfd38` (branch `stage/p1.6-doors-and-hatches`, cut from main `8e932ae`, brief corrections `71bc75d` merged in). Footer stamp of the published build: `9ecfd38 (2026-12-10 13:40 UTC)`. The builder's stamp `2ca21ac` is the same game code; the later commits hold tests and reports.

## What was checked, and how

- Fresh worktree, `npm run build` clean.
- `npm test`: 207 of 207 in 15 files, no skips. Older tests that are not about doors now start from a floor with every door open (`tests/open-doors.ts`); the tests that play a whole floor use the real one.
- `npm run bot 30` run here: all 19 lines match the builder's [table](https://github.com/Salabrin/dungeon-broadcast/blob/stage/p1.6-doors-and-hatches/docs/stages/P1.6/BOT.md) to the digit. Every policy finishes what it finishes on main (rush 3 of 30, the rest 30 of 30).
- `npm run shot` in this container (software rendering): all 14 suites ran to the end and wrote 255 pictures, and every check inside them passed. Each suite is still reported as failed, for one reason (finding 6). The 55 new pictures were read, and the built game was opened from a fresh start and the first door clicked.
- The rules diff (`src/sim`, about 300 lines) and the interface diff were read in full. Three cases were played by script (findings 1, 3, 4).

## Against the brief

All twelve items are there. Every hatch and 323 of 630 doors start shut over 30 seeds, drawn from their own stream, and every seed's rooms, enemies and loot match main. A shut one stops sight and walking; a tap beyond it walks her up and shows open, peep, board up. Opening and closing take 0.75 s, swing on screen, and a new order cancels them. The hatch has its own hover and choices and the rungs climb. A shut door hides her from notice and noise; a hunter goes to the last room it knew, picks one other way out from the seed, searches it and goes home. A chasing hound splinters a door in three drawn steps and breaks it at 10 points, with the same warning banner as a barricade. Boards add 20 in front. The count is a ring. Both of Gilad's corrections are in.

## Findings

1. **Three patrols in four never leave their room.** Of 114 patrols on 30 floors, 84 cannot take one step at the start, 13 keep part of their route and 17 keep all of it. Rats and bats cannot open, every hatch is shut and so is half the doors. This is the planner's assumption in the brief ("a patrol turns back even on its own run"), built as written. It takes most of the movement out of the floor. Put to Gilad as a card.
2. **After a peep the choices close**, so opening the door she just looked through takes a second click on it. The builder felt this in play too.
3. **Boarding an open door shuts it the moment the order is given**, not when the boards go up or after a swing. Stopping the work leaves the door shut and the crate spent. A free instant close for the price of a crate.
4. **An open hatch offers no "look first"**, while an open door does. This follows the brief's item 5, which listed only close and board up; the planner's wording, not the builder's choice. To look into the room through an open hatch she has to shut it and peep.
5. Withdrawn. A script showed four choices at an open door to an unseen room, but the script had not refreshed sight; in play the room beyond an open door is always seen, and real clicks show three.
6. **The capture run reports every suite as failed in software rendering.** The builder made browser warnings count as failures, which is right by AGENTS. Here the renderer prints "GPU stall due to ReadPixels" each time a screenshot is taken, so all 14 suites end red with nothing else wrong. It appears on a plain page load followed by a screenshot. The check needs to let that one renderer message through and nothing else. The "blit feedback loop" warning the builder saw did not appear here.
7. **The patrol line says "barricade" at a shut door.** The brief asked for the same line; it should name the door.
8. Small: the ring is 18 pixels and sits on Mara when she stands at the thing; at far zoom Mara covers a shut hatch she stands under; a hunter that is going home no longer attacks a barricade in its way (in line with the brief). The stage note is 13 KB against a guide of about 6.

## Bot numbers

No policy loses a floor. Hands, tool and builder take 0.4, 0.5 and 1.3 minutes longer a floor: walking up to doors, about 17 to 20 peeps a floor, and swings. Blind entries fall from 0.6–0.9 to 0.2–0.3 a floor for the three that look first. Bold gains (surges 12 to 17 of 30, Epic crates 3 to 7), so the gap between bold and careful play that is already open from P1.1 widens a little. Enemies broke two doors or hatches in 180 floors and lost her behind a shut door 17 times, 12 of those against the builder policy. The automated players never shut a door behind them, so the bots say little about escapes.

## After the review

Gilad picked "Their own route starts open" for finding 1. With that rule, counted on the same 30 seeds: 127 of 180 hatches and 259 of 630 doors stay shut, and 103 of 114 patrols have their whole route. [FIX-1](FIX-1.md) carries it with findings 2, 3, 4, 6 and 7.

## Fix round 1, reviewed

Reviewed 2026-12-10 at `2d2dbed` (game code `158db92`). Footer stamp of the published build: `2d2dbed (2026-12-10 16:08 UTC)`.

- `npm run build` clean. `npm test`: 216 of 216 in 15 files. `npm run shot` here, in software rendering: 14 of 14 suites pass, 258 pictures, 56 readback notices counted and nothing else. `npm run bot 30` run here matches the builder's "after" table line for line.
- All six items are in. Patrol routes open after the door draws, and the counts match the planner's: 127 of 180 hatches and 259 of 630 doors shut, 103 of 114 patrols with their whole route, 8 part, 3 none. The choices stay up after a peep that leaves her at the door. Boarding an open door shuts it when the boards are up. An open hatch offers look first, close, board up. The patrol line names the door or hatch. The capture check lets through the exact readback notice only, counts it, and refuses it on any renderer that is not the software one.
- Bots against main, now: hands, tool and builder take 0.4, 0.4 and 1.1 minutes longer a floor. Patrols walk into her room 195 times over 180 floors, against 98 before the round (the builder's count, not rerun here). Rush finishes 4 of 30 (3 on main); the rest 30 of 30. Careful ends 2.4 viewers up on main, bold 5.2 down with 8 Epic crates against 3. About 13 to 16 peeps a floor.
- Still open, none blocking: a barricade she walks away from costs its crate and leaves nothing (the builder felt it; this is how it works on main too); with software rendering through the GPU compositor the builder saw a "blit feedback loop" warning in four suites, traced to Chromium's own copy of the canvas, cause not proven, and it did not appear here; the small items of finding 8.

## Verdict

Built, fix round 1 in. Waiting for Gilad to play.

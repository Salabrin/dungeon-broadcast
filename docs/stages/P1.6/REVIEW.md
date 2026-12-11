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

## Fix round 2, reviewed

Reviewed 2026-12-10 at `511cb7c` (game code `8a7edef`), against [FIX-2](FIX-2.md) and his [play notes](PLAY-1.md). Footer stamp of the published build: `511cb7c (2026-12-10 18:00 UTC)`.

- `npm run build` clean. `npm test`: 232 of 232 in 16 files. `npm run shot` here, in software rendering: 15 of 15 suites pass, 301 pictures, 60 readback notices counted and nothing else. `npm run bot 30` run here matches the builder's "after" table line for line. The rules and interface diffs were read, and the new pictures for each note were read at full size.
- All seven notes are in.
  1. Two cleavers on one step lie as two things with their own rows; only draughts pile.
  2. The search ring sits over the container being searched and starts again at the next one.
  3. On seed 7, with door 0-1 open and door 1-2 shut, no light falls past the shut leaf. The cause was two open hatches beside the shut door drawing a doorway's light. A shut leaf is dark with two bands.
  4. No camp spots. A Camp button beside Pack and the key C. The first press asks "Make camp here · 2 crates" with Make camp and Cancel; while it is being made the button reads Stop and gives the 2 crates back. Where she may not camp the button is greyed and says why. The tent stands on the step she stood on.
  5. The exhausted figure leans as one piece in all five poses (standing, walking, on a ladder, working, in a dark room).
  6. Nothing is drawn past a shut hatch from either side, and an open lid lies flat beside the ladder.
  7. The "Next gift" bar is gone from the map; the surge bar still appears during a surge.
- The builder's own choices, all fine: an ordinary crate flies from the viewer chip now that its bar is gone; C also presses Stop; crates set aside for a camp in the making cannot be spent from the pack; a tent's canopy is drawn behind a container on the same step.

Findings, none blocking play:

1. **The automated players were not taught the new camp rule.** FIX-2 said they camp where they stand; `tools/botlib.ts` is unchanged, so a bot standing on a doorway step is refused and walks back to an older tent. Nine of the 19 bot lines moved for that reason alone: hands 11.1 to 11.6 minutes, tool 13.5 to 14.1, careful ends on 142.3 viewers against 151.0 and 0.7 crates against 0.9, bold on 267.2 against 271.8 with 3 Epic crates against 8. The game did not change in those respects; the measure did. The bot should take a step clear of the opening and camp. Until then these numbers should not become the baseline.
2. **A stopped camp keeps the 10 stamina.** This is the planner's rule in FIX-2 ("the crates come back, the stamina does not"), built as written, and the builder felt it wrong in play. A Cancel that costs is half a cancel. The planner now thinks the stamina should be charged when the camp is finished, not when it starts.
3. Small: the camp question lies over the name "Mara" at the top of the side panel; at the farthest zoom the folded hatch lid is a few pixels; phone checks were by touch emulation only.

Still open from before: a barricade she walks away from costs its crate; the "blit feedback loop" warning the builder saw on one renderer path, cause unproven.

## Fix round 3, reviewed

Reviewed 2026-12-11 at `296b1f7`, against [FIX-3](FIX-3.md) and his second [play notes](PLAY-2.md). Footer stamp of the published build: `296b1f7 (2026-12-11 07:19 UTC)`.

- `npm run build` clean. `npm run shot` here, in software rendering: 16 of 16 suites pass, 339 pictures, 64 readback notices and nothing else. `npm test`: 241 of 242 in 17 files; the red one is as the builder reported (finding 1). `npm run bot 30` run here matches the builder's "after" table line for line. The rules diff was read, the 38 new pictures were read, and each note was replayed by the planner's own script.
- All six notes are in.
  1. Seed 7, the first door: opening it shows the squatter and puts her on its threshold in a fight, counted blind. Peeped first, the same door opens into a fight that is not blind. Rooms along an open line are read and remembered.
  2. Arriving by ladder or through an open doorway, the enemies walk to her and the fight starts with no further tap.
  3. A peep down or up through a hatch shows the ladder of the room beyond, dim, with the lid still shut.
  4. The same walk with the order repeated every 0.1, 0.2, 0.3 or 0.5 s ends on the same step at the same time for the same stamina as one order.
  5. Each container rolls its own twenty-sided die. On seed 3 a room of five reads 10, 18, 20, 4, 10 at 16 or more: a glint, a cobweb and three misses. A bright die turns into its mark, a dim one fades.
  6. A tap on a hatch above takes her to the top rung, where the choices open and she opens, peeps and boards.
- Items 7 to 9: a stopped camp costs no crates and no stamina; the automated players step clear of an opening to camp; the camp question is clear of the side panel.
- Bots, against `511cb7c`. Every careful policy still finishes 30 of 30; rush 3 of 30 (4 before). Paid looks fall from about 24 a floor to 11 to 13. Blind entries: bold 14.9 to 7.3 a floor, rush 12.7 to 6.1, the rest near 0. Bold ends on 215.2 viewers against 267.2, with 5 surges in 30 floors against 19 and no Epic crate; careful ends on 147.7 against 142.3. The gap between bold and careful play, open since P1.1, is about half what it was.

Findings, none blocking play:

1. **One test is red, rightly.** It asks a careful floor for more than 10 paid looks and more than 8 minutes. Free sight through open doors makes both numbers out of date. The builder left it red and said so. [FIX-4](FIX-4.md) item 1 changes what the test asks.
2. **Intuition grows about twice as fast.** Hunches a floor went from 8.3 to 10.0 to 18.2 to 20.1. The planner's rule "practice counts once a room" was meant to hold the pace and does not, since with a check on each container most rooms have one pass. FIX-4 item 2.
3. **The camp question now covers the viewer count.** FIX-4 item 3.
4. For Gilad's eye: the builder found the dice busy when a new one starts while a dim one still shows beside it, and the number hard to read at the far zoom, where the colour carries it.

Still open from before: a barricade she walks away from costs its crate; the "blit feedback loop" warning on one renderer path, cause unproven.

## Fix round 4, reviewed

Reviewed 2026-12-11 at `8fdc13d`, against [FIX-4](FIX-4.md). Footer stamp of the published build: `8fdc13d (2026-12-11 18:58 UTC)`.

- `npm run build` clean. `npm test`: 242 of 242 in 17 files. `npm run bot 30` run here matches the builder's "after" table line for line; only the hunch lines moved. The two capture suites this round touches were run here in software rendering and pass (81 pictures). The full run was not repeated: the change is one test, one number and the place of one popover.
- The test now asks what FIX-4 said and every careful floor meets it (7.9 to 15.5 minutes, 0 to 1 blind entries, 6 to 16 paid looks). The camp question opens under the viewer chip and covers neither the chip nor the side panel, by mouse, key and phone.
- **The planner's number for intuition is wrong.** FIX-4 set `hunchesPerSkill` to 9 without counting it. Counted now on 30 careful floors: before round 3 (4 a level) 29, 20 and 9 floors reached levels 1, 2 and 3, after a median of 13, 20 and 25 rooms. With 9 it is 28, 7 and 0 floors. With 7 it is 30, 22 and 5 floors after 13, 22 and 28 rooms, the closest to the old pace; 6 is too fast (30, 26, 18). The number should be 7. Not blocking: it changes how soon hunches get likelier, nothing else.
- The builder's note: a save from round 3 keeps its stored intuition until the next hunch recounts it. Fresh floors are right.
- **Corrected at `a565242`** (reviewed 2026-12-11, footer `a565242 (2026-12-11 20:49 UTC)`, published): `hunchesPerSkill` is 7. Build clean, 242 of 242 tests, and the bot run here differs from the round 4 table in exactly the seven lines the builder names (the six hunch averages, 10.5 to 14.5-15.9 before and 11.2 to 15.6-16.9 now, and rush seed 2's hunch count). The builder counts 30, 22 and 5 floors reaching levels 1, 2 and 3, the same as the planner. Nothing visible changed, so no pictures were taken.

## Verdict

Built, fix rounds 1 to 4 in. Waiting for Gilad to play.

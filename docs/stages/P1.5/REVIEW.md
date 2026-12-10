# P1.5 review (planner)

Reviewed 2026-12-10 at `e4de26d` (branch `stage/p1.5-a-place-in-the-room`, cut from main `58d0c6d`). Footer stamp of the published build: `e4de26d (2026-12-09 23:05 UTC)`.

## What was checked, and how

- Fresh worktree, `npm run build` clean.
- `npm test`: 180 of 180 in 13 files. The count fell from 183 because the nine tests of the removed marker module went with it and eight new ones came in; the rule tests that changed are listed under findings 1 and 2.
- `npm run bot 30` on main and on the branch, run here. Every figure matches the builder's [table](https://github.com/Salabrin/dungeon-broadcast/blob/stage/p1.5-a-place-in-the-room/docs/stages/P1.5/BOT.md). Nothing in `rules.ts` moved except the two new numbers (8 steps, fight at 3).
- `npm run shot` in this container (software rendering): all 12 suites pass with no browser errors, 186 pictures. The 12 are the old six, with the first split into its parts, plus the new one. The 14 new pictures were read one by one.
- The rules diff (`src/sim`, about 400 lines) was read in full, and one case was played by script (finding 3).

## Against the brief

Steps, tap the floor, one click on a thing, doorway choices, no markers at rest, the name on hover with a reason only for a scouted thing, the count over running work, the safe doorway step and the fight one step in: all there and in the pictures. Mara stops exactly on the tapped step. A drag moves the map and orders nothing.

## Findings

1. **A blind entry is now paid when the fight starts, and that empties the top of the gift table.** The brief asked for this (item 6), so it is the planner's doing, not the builder's. Because the blind credit no longer adds to the win, a single gain is rarely big enough to count. For bold play: big gains 7.1 a floor fall to 2.5, surges 18 in 30 floors fall to 0, Rare crates 31 to 11, Epic 8 to 3, Legendary 1 to 0. It is also paid for a fight she then loses. The aim was only that stepping in and out earns nothing. Fix: judge blind at the start of the fight, pay it with the win as before.
2. **Taking a barricade down during a fight is now refused.** It was allowed, and its test was turned round ("allows dismantling in a fight" became "refuses new dismantling in a fight"). The brief's "nothing but walking, as today" was loosely worded and caused it. With it gone she can be held in a fight behind her own barricade with no way out. Fix: restore it.
3. **She can cross an occupied room without a fight, from the ladder to the right-hand doorway.** Both are on step 8 and the nearest enemy stands on step 4, one step out of reach. Played by script on seeds 1 to 3: no fight, and the room reads as scouted afterwards. The bots do not do it; a player can, with a floor tap beyond the room. Put to Gilad as a card.
4. **Standing in the doorway shows who is inside, for nothing.** This is the brief ("she can stand on the doorway step of an occupied room and look"), but it makes the paid look-first worth less: its only remaining gains are the level range and not being seen as blind. Doors that shut (next stage) are the natural answer.
5. **Everything takes longer, by more than "a little".** Walking to things inside rooms adds 16% to a hands floor (10.5 to 12.2 minutes), 18% with a tool, 29% for the builder policy (29.8 to 38.5). Careful play ends with 144 viewers against 154. Nothing was tuned to hide it. Whether it drags is for his play.
6. Small: the three doorway choices are symbols with their names on hover only, so on a touch screen they have no names. Space, plus and minus now pause and change speed; not asked for, harmless. A tall pile of loose items can hide part of Mara or an enemy on the same step (builder's note).

## Fix round 1, reviewed 2026-12-10

Tip `349bf91`, game `55117d0`. Footer stamp of the published build: `349bf91 (2026-12-10 09:57 UTC)`.

Checked here: build clean; 186 of 188 tests; `npm run bot 30` matches the builder's [table](https://github.com/Salabrin/dungeon-broadcast/blob/stage/p1.5-a-place-in-the-room/docs/stages/P1.5/BOT-FIX-1.md) line for line; the capture suites run twice in software rendering; the 14 new pictures read; the rules diff read in full.

All eight items of [FIX-1](FIX-1.md) are there. The hovered thing grows and its outline follows its shape. A search goes on with the nearest container. A look is instant and can fail or expose her. A changed order mid-ladder starts from her rung. She rests only after a tap on the tent, and is drawn sitting. Blind is paid with the win again: bold play has surges on 12 floors in 30 (18 on main, 0 before the fix) and 15 Rare crates (31 on main, 11 before). A barricade can be taken down in a fight.

With instant looks a hands floor takes 10.7 minutes against 10.5 on main, so the walking inside rooms is paid for by the looks. The builder policy still takes 26% longer.

Findings, all for [FIX-2](FIX-2.md):

1. **Two tests fail, and the cause is the automated player, not the game.** On seeds 12 and 23 the careful player walks for ever between two pieces of loot in one room (seed 12: a tonic on step 1 and a ribbon on step 8), dropping one to make room for the other. The policy in `tools/botlib.ts` drops its worst piece without checking that the wanted piece then fits. Before positions this cost no time; now each try is a walk. The stage is not built while tests fail.
2. **A camp is no longer safe while she rests in it.** Groups never entered a room with a camp. The fix note said a group "that arrives starts the fight, as today", which was the planner's mistake: none could arrive. The builder made an exception so that one can, only where she rests. So resting is now the one thing that makes a camp unsafe.
3. **Handling the pack ends a rest.** Turning a piece, wearing one or drinking a draught puts her back on her feet (checked by script). "Any other order ends the rest" was meant for the map.
4. **The gifts capture suite fails here in the full run** (twice in two full runs, at the phone step that opens a crate and skips to the reveal) and passes when run alone. It passed in the one full run of `e4de26d`. The actions suite failed once and passed twice.

## Fix round 2, reviewed 2026-12-10

Tip `2df6490`, game `bb30df2`. Footer stamp of the published build: `2df6490 (2026-12-10 11:09 UTC)`.

Checked here: build clean; 190 of 190 tests in 14 files, none skipped; `npm run bot 30` matches the builder's [table](https://github.com/Salabrin/dungeon-broadcast/blob/stage/p1.5-a-place-in-the-room/docs/stages/P1.5/BOT-FIX-2.md) line for line; all 13 capture suites pass in one full run in software rendering; the diff read in full (16 lines of rules, the bot policy, two capture scripts, tests).

All four items of [FIX-2](FIX-2.md) are done. The careful player finishes 30 of 30: it drops a piece only when a trial shows the wanted one then fits, and leaves a dropped piece alone for that visit. Groups keep out of every camp again. Pack orders and a tap on her own step leave her resting; a stop, a walk or opening a crate ends it. The two capture failures were the capture scripts sending input a frame early (the skip key before the dialog had focus, a click while the camera was still moving); no wait was lengthened and the frame cost with a thing hovered is unchanged.

Against main, with everything in: a hands floor takes 10.7 minutes (10.5), with a tool 13.1 (13.1), the builder policy 37.5 (29.8). Bold play has surges on 12 floors in 30 (18) and 18 Rare crates (31); careful ends with 149 viewers (154).

Still open, none blocking play: the crossing of an occupied room from the ladder to the right-hand doorway (his card); the free look from a doorway step; a tall pile of loot can hide part of someone on the same step.

## Verdict

Accepted by Gilad on 2026-12-10 ("Otherwise approve"), as built at `2df6490` after fix rounds 1 and 2. His four notes for later stages are in [PLAY-2](PLAY-2.md). Carried, none blocking: the crossing of an occupied room from the ladder to the right-hand doorway, the free look from a doorway step, a pile of loot that can hide someone on its step.

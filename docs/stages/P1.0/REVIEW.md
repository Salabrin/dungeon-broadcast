# P1.0: planner review

Reviewed 2026-12-09 at `b5a470c` on `stage/p1.0-viewers` (game code `a1bc32f`, cut from `stage/p0.8-actions` at `242f147`, which main contains). The builder's results and assumptions are in that branch's NOTE.md; this file is kept on main so the builder's branch has one writer.

Re-run by the planner: 144 of 144 tests; build clean; no change to STATUS or DECISIONS. Six older tests were edited only to expect the new viewer events beside the old ones. Bot, 30 seeds: the three existing lines identical to the base. `npm run shot`: three suites, 93 PNGs, no console errors, clock 1.00×; all eight viewer captures read (the chip at rest, the quiet state, the list of recent changes on desktop and phone, a +9 pill on a close blind win, a −16 pill on a knock-out, the floor-end card).

| 30 floors | End viewers | Peak | Big gains | Big losses | Knock-outs | Finished |
|---|---|---|---|---|---|---|
| Careful | 153.3 | 154.2 | 2.3 | 0.1 | 0.2 | 30/30 |
| Bold (never scouts, takes rooms one level up) | 270.6 | 270.6 | 6.9 | 0.4 | 0.5 | 30/30 |
| Rush | 103.3 | 138.3 | 7.1 | 6.9 | 209.5 | 5/30 |

The build matches the brief: the count and every row of the table are in `src/sim` with the brief's numbers, a fight pays on the win only, the count never drops below 100, the leak starts after 15 seconds and stops at 10% a stretch, the chip shows count, change and trend and says "quiet" while leaking, pills with the eye appear only for changes of 5% or more, and the floor-end card lists the biggest changes. Careful and rush land where the planner's model put them (150 and 103). Findings:

1. **Bold is close to simply better.** It ends with 77% more viewers than careful, finishes every floor, and pays for it with 0.3 more knock-outs a floor. Never scouting costs almost nothing, because today's fights are survivable without knowing what is in the room. The roadmap's test for P1 is that risk earns clearly more and costs clearly more, and neither style is simply better; the second half is not met by these numbers. With P1.1's rule this would be about three crates a floor for bold against one for careful. Levers, for Gilad after he has played: make walking in blind more dangerous, make a knock-out cost more, or pay less for blind entry.
2. The model said bold would end near 214; the built player ends at 271 because it also takes rooms one level above her, and the two bonuses compound.
3. Arriving in an empty room that was not yet cleared resets the quiet clock (the builder read "a room cleared" to include it). Exploring therefore never counts as dead air; long walks over cleared ground, long jobs and rests do.
4. Opening the list of recent changes pushes the map down instead of floating over it. The chip is small, and its trend line is too short to read a shape from.
5. A long search with nothing found leaks viewers while it runs, since only its end is an event. That follows Gilad's rule on long timers.
6. Every change of the floor is kept in the saved state. Fine for one floor; cap it when floors chain.
7. Builder's assumptions to carry into DECISIONS at merge: knocking through pays for cracked and solid walls alike, rubble only restarts the quiet clock; a camp built or a rest at a camp ends a win streak; the quiet cap is 10% of the count at the start of the stretch, rounded down; a loss that the floor of 100 cancels makes no entry; the 5% threshold for a pill uses the actual change after rounding; the floor-end card ranks by viewers moved, earlier first on ties; the chip sits in a reserved margin at the top right; a fight's pill appears at the final blow.

## Fix round 1

Reviewed 2026-12-09 at `78e3d31` (game code `03a2315`) against the [fix note](FIX-1.md). Re-run by the planner: 146 of 146 tests; build clean; `npm run shot` ran all three suites, 98 PNGs, no console errors, clock 1.00×; the bot lines match the builder's report exactly. Read: the fixed-marker room, a walk with only the stop ×, a search on its third container at desktop and phone width, the pickup flight, the ladder and door markers.

All six items are built as written. The only rules change is one line: a knock-out now heals only the living. Markers no longer move and are cut away where a figure stands in front of them; while a job runs only its × is on screen; a walk shows no seconds; the bar over Mara is gone; the search countdown stays put and the container being opened tilts; a collected item arcs to the Pack button in 400 ms.

| 30 floors | End viewers | Knock-outs | Finished |
|---|---|---|---|
| Careful | 152.0 (was 153.3) | 0.2 | 30/30 |
| Bold | 272.8 (was 270.6) | 0.4 (was 0.5) | 30/30 |
| Rush | 102.0 (was 103.3) | 211.9 (was 209.5) | 3/30 (was 5/30) |

8. **The fix closed a double payment.** Experience is paid per kill, so an enemy that came back after a knock-out paid again when killed again. That is why the rushing player, which lives on knock-outs, now levels more slowly and finishes fewer floors. Careful and bold barely move. Finding 1 stands: bold is still close to simply better.
9. **In a cluttered room the search marker sits where Mara stands.** Her standing spot is 30% across the room and the cluttered room's search anchor is beside it, so at rest the dot is almost wholly behind her, and while searching the stop × and its countdown are half hidden by her legs. It still takes a click. Fixed markers behind the figure is what was asked; the repair is to move that one anchor, or her standing spot, so they do not share a place.
10. A crossing she is committed to still shows its ×, greyed, with the reason on hover (builder's choice). The builder replaced the older scripted seed-9 playthrough with one that equips found gear, because the old script now met a fight earlier; the new one finishes the floor.
11. Builder's assumptions to carry at merge: a cluttered room anchors search on the front cluster and a bare room on its floor patch; the barricade control has a fixed place above the door or beside the hatch.

Verdict: accepted by Gilad on 2026-12-09 after playing fix round 1 at `78e3d31`: "P1 is approved, let's add these notes to 1.1 (including your notes)". His notes went to the P1.1 brief. Finding 9 is carried into P1.1; findings 1, 3, 4 and 6 stay open in STATUS.

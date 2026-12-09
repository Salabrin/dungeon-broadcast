# P0.8: planner review

Reviewed 2026-12-09 at `2f2c777` on `stage/p0.8-actions` (game code `a04fac9`, cut from `stage/p0.7-sight` at `cbc4eb0`, so it contains P0.7 with its fix). The builder's results and assumptions are in that branch's NOTE.md; this file is kept on main so the builder's branch has one writer.

Re-run by the planner: 85 of 85 tests; build clean; no change under `src/sim`, STATUS or DECISIONS. Bot, 30 seeds: all three summary lines identical to the base (without a pickaxe 30/30, 10.5 minutes, 0.2 knock-outs; with one 30/30, 13.0 minutes, 0.2; rush 5/30). `npm run shot`: clean, clock 1.00×, no console errors, 10 PNGs, all read. The click-only floor reached the gatekeeper and won in 73 map orders. Extra captures by the planner on the ordinary seed-7 floor: the start, a grey room hovered and selected, a running search, the pack.

The build matches the brief: icons sit on the things, time is under each, the card carries the full cost, a two-way choice asks, a refused action is dimmed with its reason, a selected room offers go and scout without ordering, touch needs a second tap, keys 1 to 9 work, and the room section of the side panel is gone. Findings:

1. **The × does not stop; it starts something else.** The rules have no stop order, so the builder made × issue a replacement order: walk to a cleared neighbour, or else scout next door (which costs stamina), or else another local job, or else walk somewhere reachable. The card names the replacement, but the control looks like "cancel". The brief's wording ("an × that does exactly that") allowed this reading; the planner should have asked first. Needs Gilad's ruling: a real stop order, or no × at all.
2. **The earlier captures no longer run.** `npm run shot` now points at the new script alone, and the previous one (67 captures of fog, walls, the pack and the show-don't-write map) fails at once because it reads the removed room panel. Nothing visible from P0.5 to P0.7 was re-checked by script on this build. To repair before the next stage: one `npm run shot` that runs everything, with the older captures reading the map instead of the panel.
3. The band under the map, where the room section was, is now nearly empty: the log starts with one line in a space for seven, and a hovered room's name appears as a chip in the bottom-left corner of the map, far from the room.
4. Icons can sit on what they describe: the search icon overlaps Mara in the staged storeroom, go and scout sit on a grey room's furniture, and a cost card covers the room it belongs to. At phone width a wall-below icon floats in the dark under the room.
5. All staged captures use a floor cut down to five rooms. No capture shows a crowded real room with enemies, loot and icons together; judge that by playing.
6. While a job runs every other icon is dimmed, although giving another order is still how Mara is redirected.
7. The click-only floor ended with 11 knock-outs and 17 blind entries. That is how the script plays, not a balance figure.
8. Builder's assumptions to carry into DECISIONS at merge: a bare searchable room puts its search icon on a marked patch of floor; an existing camp shows no make-camp icon; both rubble times sit under one shared icon; in a fight, retreat points at a reachable cleared neighbour and selecting another cleared room moves it there; during travel the ring measures the current crossing; on touch the rubble method is chosen on the card; keys number the current room's icons first, then the selected room's.

## Fix round 1 (a real stop, every capture runs)

Gilad ruled on 2026-12-09 that the × is a real stop order ([note](FIX-1.md)). The builder pushed the fix to the same branch: tip `9abf537`, game code `d01940e`. Reviewed 2026-12-09.

Re-run by the planner: 100 of 100 tests; build clean; all three bot lines identical to before the fix. `npm run shot` now runs both suites: 66 earlier captures and 12 action captures, no console errors, clock 1.00×. Read: the Stop card, Mara idle after a real click on the ×, and from the earlier set the scouted junction, the crowded fight and the phone passage.

Findings 1 and 2 are closed. The rule change is small and as specified: stop is refused when nothing runs, in a fight, while knocked out and during a crossing into a room that is not cleared; a walk keeps only its current crossing and drops the rest and any follow-up; every other job simply ends, with nothing refunded. A stopped search keeps the containers already opened; a stopped scout, camp or wall job loses its progress, as an interruption always did. The card says so in one line.

9. With icons on every opening, a room at a junction carries four barricade icons plus search and camp, each with "8 s" under it. The rarest action is now the most visible thing in the room. Worth a look in play; showing barricade icons only on hover, or when a threat is known, is the obvious remedy.
10. An icon can cover an enemy's level plate in a selected room (the scout icon over a "?" plate), and at phone width a door icon can cover loose loot; the loot stays tappable at its edge.
11. Builder's assumptions in the fix, to carry at merge: a stopped walk pays the ordinary cost of the crossing it finishes; stop uses the existing save format.

## Fix round 2 (quiet icons, doors that lead somewhere)

Gilad played `9abf537` and gave eight notes ([note](FIX-2.md)). The builder pushed the fix to the same branch: tip `242f147`, game code `20594b4`. Reviewed 2026-12-09.

Re-run by the planner: 104 of 104 tests; build clean; `npm run shot` ran both suites, 66 earlier and 19 action captures, no console errors, clock 1.00×. Read: the room at rest, a door hovered, a door card on a phone, the moment a door opens on an occupied room, one countdown during a walk, three loose items with an enemy plate, a finished room, a ladder's control.

Each note is met. A door or ladder walks Mara through on one click and warns when the room is not scouted; barricade is a small second icon on hover and a second button on the touch card. At rest an action is a 16 px dim dot inside a 40 px target and pops up with its time on hover. Unavailable actions are dotted and struck through with no time. Only the running job counts down. A finished thing has no marker. Loose loot stands unframed on the floor line. Items 9 and 10 above are closed.

12. **One bot figure moved.** The rushing player's blind entries fell from 13.0 to 12.7 a floor; every other figure on all three lines is identical. Cause, from the code: a room is now read when the crossing starts, so if something interrupts that crossing (an enemy walks into her room first), she already knows the group on her next approach and that entry no longer counts as blind. It follows from the rule Gilad asked for and cannot be used as free scouting, because a crossing into an uncleared room cannot be stopped or redirected.
13. The resting dots are very quiet. They are easy to miss on a first play, and a wall's dot still sits in the dark outside the room. For Gilad to judge.
14. Loose loot is drawn as line pictures in one colour, which reads as "item" but not at a glance as which item.
15. Builder's assumptions in the fix, to carry at merge: a ladder's opening is the gap between storeys, centred between its rails; movable markers give way to loot and figures, and a marker on a fixed opening hides while a figure stands in it; a room read on an interrupted approach stays known; a finished room keeps its usable exits, and a failed passage search with a draught left keeps its action.

Verdict: accepted by Gilad on 2026-12-09, after playing it with both fix rounds ("You can merge both to main").

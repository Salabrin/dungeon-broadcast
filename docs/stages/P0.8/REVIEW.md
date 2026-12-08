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

Verdict: not played yet.

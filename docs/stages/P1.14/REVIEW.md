# P1.14 review (planner, 2026-12-15)

Branch `stage/p1.14-budgets-and-tables` at `47faddf` (rules `c2d8444`, fix 1 `600fd01`, fix 2 `f291e3b` and `65a3923`, the workbench `041ab55`), cut from P1.13 `7a272ea`. Reviewed as built by the planner; not played by the director, not accepted, not merged. The play link carries it: footer `Prototype build 47faddf (2026-12-15 13:01 UTC)`.

## Verdict

Built to the [brief](NOTE.md) and both fix notes ([1](FIX-1.md), [2](FIX-2.md)), all eighteen items. A floor now has a budget of enemy groups, finds and supplies; which enemies and which equipment turn up comes from tables that can be made, cut down, weighted, chosen by a floor type and given to an enemy as its drops. Floors hold the same amounts on average as before and vary less. Five of the six findings of the P1.13 review are fixed; the sixth (things float on the room map) waits for room layouts. Four small things for the next brief; no fix round.

## What was checked, and how

- `npm run build` clean, no warnings. `npm test` 508 of 508 in 36 files.
- `npm run bot 30`: careful, hands, tool, builder and bold 30 of 30, rush 7 of 30; line for line identical to the planner's own trial of the two fixes.
- `npm run floors`, 200 seeds: groups 14.60 a floor (13 to 16), finds from the budget 14.01 (13 to 15), supplies 16.09 (14 to 18), different pieces 12.08 (7 to 15), extra copies 1.93 on 91% of floors. Before the stage: groups 14.9 (10 to 23), equipment 13.6 (7 to 19), crates 16.1 (8 to 28).
- A build with `VITE_WORKBENCH=0` has none of the workbench's words.
- Full `npm run shot` on the software renderer: 24 suites, 866 pictures, no errors.
- Code read: the movement fix (a climb waits for a stride that is partway), the walking check's new case and its own test, the wider time limits on two tests and the two capture checks that used a clock. Nothing a test proves was weakened.
- By real clicks and keys at 1440 by 900 on the built game, reading the pictures:
  - **Budgets.** Each of the five controls shows what 200 floors give: "14.6 placed · 13–16 · 3/200 short". Groups at 28 to 30: 19.12 placed, short on all 200, cause "Rooms that can hold a group". Finds at 40: 23.47 placed, cause "Groups and free rooms for finds". Carried at 0 and 100: 5.38 and 10.85 carried. A piece already on the floor at 1, 2, 4, 16: 3.58, 2.65, 1.93, 1.02 extra copies a floor; 99 and 0 are refused.
  - **Always near the start.** Removing a piece and adding one through the add menu: search by name, slot and tier filters, pieces already there greyed, "Add selected (1)".
  - **Loot tables.** The floor's table shows where it turns up (200 of 200 floors, 11.01 pieces, 6.67 carried), who uses it, and each piece's weight with its share within its tier. Save as new "Kitchen shelf", cut to four pieces: weights of -1 and 414 are refused; chosen for the floor it gives 5.37 different pieces and 8.64 copies; the original table is then listed as unused.
  - **Enemy tables.** Shares by level (rat and squatter 50% each at level 1; four enemies at 25% at level 3). A copy with the rat at weight 9 gives 90% at level 1; chosen for the floor and played, the room beside the start holds a rat.
  - **Drops.** The rat's sheet offers "Floor's loot table" and every table; with a table of two pieces as its drops, that table turns up on 80 of 200 floors, 0.51 pieces a floor, all carried.
  - **A tuned run** carries both made tables, the rat's drops and the budget, the same after a reload; the normal save is byte for byte the same before and after (21,191 bytes).
  - **Deleting.** A table in use lists who uses it, asks for a replacement, and undo brings it back with its links. The only table of a kind refuses: "Keep at least one table of this kind."
  - **Old stores.** A P1.13 store with a rat weight of 5 and two of the retired rolls loads: the floor type gets its own "Old tall · enemies" table with the rat at 5, and the retired rolls are listed as "no longer applies".
  - **P1.13 findings.** A copied room type takes weight, at least and at most; "Anywhere"; one neighbour rule counts as one thing unsaved; "Never beside" is a choice and has no number.
- At 1280 by 720 and 820 by 700 nothing overflows sideways, in Budgets, a table and the add menu. No console errors in any pass.

Not checked by the planner: the builder's pictures one by one, the phone width by eye, a pass by keyboard alone, a drop won in a fight by hand (the builder's suite does that; the planner checked the count over 200 floors and that the run holds the table).

## Findings

All small.

1. **The untouched game shows "2 problems".** Seeds 4, 13 and 32 ask for one group more than they have rooms for, and the status button counts that from the first second. A warning that is always on gets ignored. Either the budget asks for no more than a floor can hold, or a shortfall of one on a few floors is a note and not a problem.
2. **One cause, many lines.** With groups at 28 to 30 the problems list has 34 lines, one for each pair of asked and placed. One line a budget would do: how many floors are short, by how much, and why.
3. **"Refused" stays on a table's sheet** after later good edits and after Save.
4. **Words.** The refusal on a budget reads "Outside the allowed range or step · 1 – 16 / 1"; "Carried by enemies" has its "%" on a line of its own.

From the builder, confirmed: a copy of a piece of equipment or an enemy joins the first table of its kind at weight 1; a new table is used by nothing until a floor type or an enemy picks it; shares on a loot table are the starting odds, before a piece already found is made rarer.

## Known wrong

- Crossing the foot of a shaft costs Mara no steps (since P1.8, found in [fix 2](FIX-2.md), left alone on purpose).
- Three floors of 200 hold one enemy group fewer than the budget asked.
- Searching still pays by the old rolls, outside the budget: about two hidden pieces and four to six crates a floor if every room is searched. Room layouts replace this.
- On the room map, containers and enemies float above the floor line.

## For the director to try

Dev, then Budgets at the top of the right panel: drag Enemy groups and Finds and read the line under each; set "A piece already on the floor" to 1 and to 16. Open the loot table, Save as new, remove pieces, choose it under Budgets, Play this floor. Browser, Enemies, Tunnel rat: set Drops to your table. Browser, Enemy tables: Save as new, give one enemy weight 9.

## Next

Room layouts: a room type's spots, what a container holds, hidden finds and the Searching skill as he decided, a room edited on its own map. Its open play rules go to him first.

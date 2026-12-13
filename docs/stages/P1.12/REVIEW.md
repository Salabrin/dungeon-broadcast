# P1.12 review (planner, 2026-12-13)

Branch `stage/p1.12-content` at `5e9dd4c` (part one `cea6fad`, part two ends at `1e6882b`), cut from P1.11 `6cca88b`. Reviewed as built by the planner; not played by the director, not accepted, not merged. The play link carries it: footer `Prototype build 5e9dd4c (2026-12-13 21:26 UTC)`.

## Verdict

Built to the [brief](NOTE.md), both parts, every step of part two. The game runs on one checked catalog and plays exactly as before; enemies, equipment, Mara and the enemy base lines can be edited, copied, renamed, deleted and played in a tuned run that keeps its own content. Five small things for the next brief; no fix round.

## What was checked, and how

- **Part one, at its own commit `cea6fad`:** `npm run build` clean; `npm test` 450 of 450; `npm run bot 30` identical line for line to the planner's baseline on the P1.8 tip; `npm run floors` identical to the census at `a388e4b`; the planner's own hash of rooms, ways, groups and passages for seeds 1 to 200 identical to P1.11 on all 200.
- **Final commit:** no file under `src/sim`, `src/view` or `src/ui` changed after part one. Build clean, no warnings; `npm test` 462 of 462 in 30 files; census identical again; a build with `VITE_WORKBENCH=0` has none of the workbench's words.
- **Full `npm run shot` on the software renderer:** 22 suites, 693 pictures. 21 passed. One timing check in the gifts suite (a crate's flight must last 600 ms within 90) failed in the full run and passed when that suite was run alone; nothing in the pictures is wrong. The builder's own run had all suites passing.
- A normal game keeps no catalog in its save; the save is byte for byte the same before the tool, during a tuned run and after leaving it.
- By real clicks and keys at 1440 by 900 on the built game, reading the pictures:
  - **Equipment.** The Browser's table lists 35 pieces with slot, tier and numbers, and sorts. Rusty cleaver: attack to 9 shows "Preview", one thing unsaved; a negative number is refused; taking the middle cell out of its shape is refused ("must stay connected"), adding a cell is taken; undo steps back. Save as new, "Butcher blade": "added to tier 1 finds", the cleaver is back at 3.
  - **Enemies.** The rat's sheet shows health, attack and experience alone and in a pair; health × 1.25 turns 15 into 24. Save as new, "Sewer king": "added to Group enemy on every floor type at weight 1"; the floor type's rows are held by id (`enemy.custom1.weight`); it turns up on 160 of 200 floors. Deleting the rat lists the floor type and the two rooms on this seed that use it and asks for a replacement; undo brings it back. The gatekeeper and the pickaxe refuse with their reason. Rename keeps the id.
  - **Mara.** 38 health, 100 stamina, 40 to the next level at level 1, and the table to level 8; base health 40 moves the whole column; Throw away edits restores it.
  - **Text.** Copy changes writes `catalog.foes.rat.hp = 1.25` and the made enemy in full; pasted into a clean browser it gives the same library; `npm run floors -- --set` reads it and reports the made enemy on 80% of floors.
  - **A tuned run keeps its content.** Rat × 1.25 saved, Mara's base health 50 as a draft, Play this floor: Mara has 58 health, rats 24, the footer says "tuned" and "unsaved". Reload: the same. Rat × 3 saved in the tool while the run exists, back to the run, reload: still 24. Leave: the normal game has Mara at 38.
- At 1280 by 720 and 820 by 700 nothing overflows sideways. No console errors in any pass.

Not checked by the planner: the builder's 63 content pictures one by one, the phone width by eye, a pass by keyboard alone, old P1.9 to P1.11 stores (the builder's 800 floor comparisons).

## Findings

All small.

1. **Enemies go by their id.** The table, the sheet and the Editing line say "rat" and "squatter" where the game says "Tunnel rat" and "Bunk squatter"; equipment already shows its game name. The census names a made enemy `custom1`.
2. **The Browser closes when a delete or a rename is confirmed from it**, and its table is not redrawn by undo.
3. **Content numbers have no useful top.** Attack takes anything from 0 to 10,000. Floor values refuse a number outside their range; these should too.
4. **A delete with a replacement leaves no message** saying what took its place and on which floor types.
5. **Pasting text that carries only content still makes a floor type** ("Standard floor 2").

From the builder, confirmed: the pouch, the draughts and the tools can be tuned and renamed, not copied. A copy of a gift piece becomes an ordinary tier 1 find; a copy of the gatekeeper becomes an ordinary enemy.

## For the director to try

Dev at the top right, or the backquote key. Browser (B), Equipment: sort by attack, open the Rusty cleaver, raise its attack, press cells in its shape, Save as new. Enemies: open the rat, drag its health, Save as new, then find the copy under "Group enemy" on the floor type. Delete an enemy that is in use. Mara: change her base health and read the table. Play this floor and meet what you changed.

The question for him, with the rest of the workbench at the end: can he change a thing, keep it as a type of its own and feel it in play within a minute?

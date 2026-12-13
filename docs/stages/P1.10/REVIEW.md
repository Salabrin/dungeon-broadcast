# P1.10 review (planner, 2026-12-13)

Branch `stage/p1.10-workbench-editor` at `f1851bb`, cut from P1.9 `a388e4b`. Reviewed as built by the planner; not played by the director, not accepted, not merged. The play link carries it: footer `Prototype build f1851bb (2026-12-13 16:47 UTC)`.

## Verdict

Built to the [brief](NOTE.md). The frame, the draft and Save, the two lines and the selection rule all behave as written, and nothing in play moved. Four things for a fix round, none blocking a first play; the first is the planner's own omission.

## What was checked, and how

- `npm run build` clean, no warnings. `npm test` 402 of 402. `node --import tsx tools/test-editor.mjs` passes (old sets, draft recovery, saved-only copy, refusal, save as, undo and redo, selection, 341 settings in exactly one section).
- `npm run bot 30` is identical, line for line, to the planner's own run on the P1.8 tip (the same baseline P1.9 was held to). `npm run floors` is identical to the census at `a388e4b`.
- The only change under `src/sim` adds `export` to `makeFoe`. No game view file changed, so the planner ran the workbench capture suite alone, on the software renderer the builder did not rerun: 168 pictures, no errors. The other 20 suites are the builder's run (21 of 21, 649 pictures).
- A build with `VITE_WORKBENCH=0` has none of the workbench's words.
- By real clicks and keys at 1440 by 900 on the built game, reading the pictures:
  - The Dev button is in the header; the backquote key opens it; Escape closes a dialog or the Browser and never the tool.
  - Seed 12, the second of three bunk rooms: Viewing, the outline row and the map agree. Frequency to uncommon: "Selection moved to another bunk room", now 1 of 1. Undo: back on 2 of 3. Rare: "No longer on this floor. Selection cleared." Undo: back again.
  - An edit shows "Preview · Different from the game" and "1 unsaved"; the saved store does not hold it; a reload brings it back as unsaved; Ctrl+S saves. 414 in a field with a most of 20 is refused at the field and not applied.
  - Copy changes with a draft says it uses saved values and offers Save first; after Save the text carries the id and the label.
  - Save as new makes the copy and leaves the source as saved. Delete asks, and undo brings the floor type back.
  - P1.9 sets placed in the browser's store load as floor types; the old store is left as it was.
  - The census compared with the game shows the change per figure. Pressing a total lists and highlights its rooms. Pressing a room twice frames it (100% to 465%).
  - Sheets: Mara has 38 health at level 1; a rat alone at level 1 has 15 health, 2.8 attack, 16 experience.
  - Play this floor shows "tuned" and the name in the footer; leaving returns to the same floor type, seed and room; the normal save is byte for byte the same.
- At 1280 by 720 and 820 by 700 nothing overflows sideways.

Not checked by the planner: the builder's 168 pictures one by one, the phone width by eye, a full pass by keyboard alone.

## Findings

1. **Rooms are still told apart by colour** (planner's omission). His note of 2026-12-13 asked for icons and no colour key. The brief carried that into the key only, and the map kept P1.9's fill per room type. Fix: one neutral fill, the room type's drawing in the room, as the mock has it.
2. **The new checks are outside `npm test`.** They pass, but only when someone runs the script by name. Fix: move them into `tests/` so the count rises with them.
3. **A read-only sheet sits under "Editing: (floor type)" and its Save row**, which reads as if Mara belonged to the floor type. The sheet also stays open through Back. Fix: while a sheet is open the Editing line says it is read only.
4. **Opening a sheet closes the Browser**, so comparing two enemies means reopening it each time.

Small: "1 problems"; the seed on show is not kept through a reload (the draft is); Standard floor's card does not say when it differs from the game.

Known wrong, from the builder: unselected labels are tiny at Fit and in the 12 seeds.

## For the director to try

Dev at the top right of the game, or the backquote key. Seed 12. Press the second bunk room in the list, set Frequency to uncommon and watch the two lines and the message, then Ctrl+Z. Raise "deep building" and read the mark and the share of floors beside it. Save. Save as new. Browser (B), Enemies, the rat. Census, "compared with saved". Play this floor, then Leave.

The question for him: does he always know where he is, what he is editing and what Save will change, and is tuning quicker than in P1.9's list?

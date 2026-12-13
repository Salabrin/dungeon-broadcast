# P1.11 review (planner, 2026-12-13)

Branch `stage/p1.11-room-mix` at `6cca88b`, cut from P1.10 `f1851bb`. Reviewed as built by the planner; not played by the director, not accepted, not merged. The play link carries it: footer `Prototype build 6cca88b (2026-12-13 18:05 UTC)`.

## Verdict

Built to the [brief](NOTE.md). The five fixes from the [P1.10 review](../P1.10/REVIEW.md) are in, the room mix is a section of numbers with removal and adding, old floor types and old pasted text give the same floors as before, and nothing in play moved. Four small things, none worth a fix round of its own; they go into the next brief.

## What was checked, and how

- No file changed under `src/sim`, in the game's view or in `package.json`. `npm run build` clean, no warnings. `npm test` 414 of 414 in 28 files (the editor checks are now inside it).
- `npm run bot 30` is identical, line for line, to the planner's baseline on the P1.8 tip. `npm run floors` is identical to the census at `a388e4b`. A build with `VITE_WORKBENCH=0` has none of the workbench's words.
- **Old words against numbers, end to end.** A text in the old form (kitchen "rare", `weights.rare = 3`, bunk room "never", deep building 2) and the numeric text the tool now copies for the same floor type give a byte-identical 200-seed report through `npm run floors -- --set`; so does the old text with its lines reordered. The same text pasted into the tool makes the same floor type.
- Every weight at zero still builds floors: 60 of 60 seeds, plain rooms fill the building.
- The workbench capture suite alone on the software renderer: 196 pictures, no errors. The other 20 suites are the builder's run (21 of 21, 677 pictures), as are its 1,000-floor comparisons.
- By real clicks and keys at 1440 by 900 on the built game, reading the pictures:
  - Rooms are one neutral fill with the room type's drawing and name; colour is left for ways between rooms and for state. The key lists drawings.
  - A P1.10 store holding the old words opens as saved with "3 changed" and no problems; kitchen reads 3, bunk room 0 under "Not on this floor type". The first Save writes a new store and leaves the old one as it was.
  - Kitchen from 4 to 6: 70.5% of floors and 1.02 a floor become 78% and 1.20, share 5.6% to 8.1%, "Saved 4" beside it. 414 is refused at the field.
  - Kitchen "At most" to 0: "1 problem", "never turns up on 200 seeds"; pressing the problem filters the inspector to the kitchen's rows. Undo clears it.
  - The x on kitchen moves it under "Not on this floor type" with no problem raised; "Add room type…" finds it by typing and restores weight 4. "Always placed" lists the start room, gate hall, store rooms, sealed rooms and the shaft with their counts on this seed.
  - Pressing the cistern puts its mix row first in the inspector, then its sizes and neighbour rules.
  - Browser, Enemies, rat, then squatter: the Browser stays open, the Editing line reads "Read only · from the game's code", the Save row is gone, Back closes the sheet.
  - A reload keeps the seed. An old floor type's card says "Different from the game".
  - Save as new, Play this floor ("tuned · name"), Leave: back on the same floor type and seed; the normal save is unchanged from before the tool was opened.
- At 1280 by 720 and 820 by 700 nothing overflows sideways. No console errors in any pass.

Not checked by the planner: the builder's pictures one by one, the phone width by eye, a pass by keyboard alone.

## Findings

All small.

1. **The missing-room problem points at Weight when the cause is "At most 0".** It should name the limit when the limit is zero, and otherwise name the room type without picking a row.
2. **"70.50% of floors" claims more than 200 seeds can know** (the step is half a percent). One decimal at most, in the mix rows and the census.
3. **The name tag of a selected room covers the bottom of the room above it.**
4. **The status button counts two things with no nouns**: "1 unsaved · 2 changed" is one floor type and two values.

Known wrong, from the builder and confirmed: drawings are small at Fit on a dense floor and in the 12 seeds; narrow layouts scroll down a long way.

## For the director to try

Dev at the top right, or the backquote key. Seed 12. Open "Room mix": drag kitchen up and read the share of floors and the count beside it. Press the x on a room type and find it again under "+ Add room type…". Set a room's "At most" to 0 and press the problem. Press a room on the map and see its mix row come first. Browser (B), Enemies, open two in a row.

The question for him, with the rest of the workbench at the end: is the mix easier to read and steer as numbers with measured outcomes than as five words?

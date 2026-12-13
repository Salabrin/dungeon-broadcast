# P1.9 reviewed (planner, 2026-12-13, at `497f759`)

Branch `stage/p1.9-workbench`, cut from P1.8 at `5cd1169`, so it has P1.8's fix rounds 2 and 3 and not round 4. The builder's own account is at the foot of the [stage note on the branch](https://github.com/Salabrin/dungeon-broadcast/blob/stage/p1.9-workbench/docs/stages/P1.9/NOTE.md).

## Checked here

- `npm run build`: clean, footer `497f759 (2026-12-13 07:06 UTC)`. Still three files; the game's script is 1,592 kB against 1,555 kB.
- `npm run shot` on the software renderer: 21 of 21 suites, 509 pictures, 0 errors.
- `npm test`: 335 of 335, 26 files.
- `npm run floors` (200 seeds): line for line the same as at `5cd1169`, run here on both commits.
- `bot 30`: line for line the same as at `5cd1169`, run here on both commits.
- A build with `VITE_WORKBENCH=0`: no Dev button, and none of "workbench", "Census", "Copy changes", "Paste changes", "Play this floor" anywhere in `dist/`. Script 1,557 kB.
- By hand with a real browser at 1440 by 900, and opened once at phone size: every item under "Findings". No console error in any of it.

## Findings

1. **It is the tool the brief asked for, and it looks like the mock.** The Dev button sits beside the build stamp. One screen holds the whole floor as a diagram with every room named, the values in folding groups with a search box, and the census. Wheel and drag move the floor; Fit brings it back. Layers put levels, enemies, finds, the walk to the gate and distance on the rooms. A pressed room shows its size, contents, neighbours and why it got its kind, with the weights that were in play.
2. **No play rule moved.** The census and the bot run are the same to the line as the commit it started from, so the generator now reads its numbers from one table (`src/sim/floorData.ts`) without a single floor changing.
3. **Change a number, see it.** Deep building from 1 to 2 on seed 12: the row turns gold with "was 1" and an arrow to put it back, the top reads "1 changed", and the census shows defaults beside current: floors with a shaft 49.5% to 60%, floors made again 18 to 19. The four passes (packed, joined, cast, filled) and twelve floors at once both work.
4. **It refuses nonsense.** Fewest rooms set above Most rooms is not applied and says so in red under the value. A pasted text with one unknown line is refused whole, naming the line; a clean one becomes a new named set.
5. **Text out and back.** Copy changes gives the build stamp, the set's name and one line a change (`plans.1.weight = 2`), on the clipboard and in a box to copy by hand. That text is what comes back to the planner; `npm run floors -- --set file` reads the same text.
6. **A tuned run leaves the real game alone.** Play this floor starts the tuned floor with "tuned" and the set's name in the footer and a way out beside it. The normal save was the same to the character before, during and at the moment of leaving, and the tuned run survives a reload of the tab.
7. **For his eye.**
   - Room names are tiny at Fit on a big building and in the twelve-floor view; zoom in or open the floor.
   - The wheel has no upper stop: it reached 1781%, where one word fills the view.
   - The red message and the copied lines use the table's own names (`floor.minRooms exceeds maxRooms`, `plans.1.weight`), not the labels on the panel. Fine for sending to the planner; not something he can read back.
   - Escape closes the whole workbench, not only the box in front.
   - On a phone everything stacks into one long column. It works; it is not comfortable. Desktop first was the brief.
   - Not tried here: the clipboard inside the play link's frame. If the browser blocks it there, the box with the text selected is the way.
8. **The builder's choices, for him to overrule:** the first edit makes a set by itself ("Experiment 1"); a tuned run lives in its browser tab only; Reveal floor changes what is drawn, not what Mara knows; a way's weight is the chance that a fitting connection is kept, since the building's shape decides which kind of way fits; enemy weights are in, fighting numbers are out (the next workbench stage).

## Merged with P1.8 fix round 4, checked (2026-12-13, at `a388e4b`)

The P1.9 conversation merged main and `stage/p1.8-floor-generator` at `42eca70` (merge commit `fe09711`), so this branch now carries the hunch roll by sight and range ([P1.8 review](../P1.8/REVIEW.md)). One conflict, the save line; both the normal save and a tuned run's save are now version 16 from one constant, and an older tuned run is dropped.

Checked here: build clean, footer `a388e4b (2026-12-13 10:23 UTC)`; full capture run on the software renderer, 21 of 21 suites, 547 pictures, 0 errors; 402 of 402 tests, 26 files; `npm run floors` line for line the same as before the merge; `bot 30` line for line the same as the P1.8 branch at `42eca70`; a build with `VITE_WORKBENCH=0` has none of the workbench's words. By hand: a new floor opens with one die for the ten containers in sight ("Hunch 14: read 5 of 10"); the workbench opens, a change shows, a tuned run plays, survives a reload and leaves the normal save the same to the character. No console error.

## Verdict

Built. Not played by Gilad. Published to the play link at `a388e4b`, with P1.8's four fix rounds in it.

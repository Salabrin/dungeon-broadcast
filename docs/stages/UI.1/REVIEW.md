# UI.1 review (planner, 2026-12-28)

Reviewed `stage/ui.1-frame` at `be2f561` against [the brief](NOTE.md). The play link shows this build (footer `be2f561 (2026-12-28 08:19 UTC)`).

## Checked, and how

- `npm run build` passes. `npm test`: 570 of 570 in 41 files.
- `npm run bot 30` (215 lines) and `npm run floors` (198 lines) are identical, byte for byte, to the same runs on main's rules. `src/sim` is untouched in the diff.
- The built game driven in a browser at 1440 by 900 and 390 by 844, with the planner's own captures read by eye: at rest; the strip shown by backquote; C on her room; nine seconds of play at 4×; the menu; the sheet; a search with Stop. The map's box is the whole window (0, 0, 1440, 900).
- Not run by the planner: the full `npm run shot` (the builder reports 29 of 29 suites) and the `VITE_WORKBENCH=0` build.

## Against the brief

Met: the scene fills the window; the floor chip and Pause, Follow Mara, Menu top left; the viewer chip top right with alerts under it; Mara's card bottom right with her line largest and Stop beside it during a search; bars without numbers; Supplies; Pack and Sheet; camp as a choice on her room with its cost and its refusal ("There is already a camp here."); the strip hidden until backquote, holding TESTING and DEV; the build stamp small in the corner; the phone fold.

## Findings

1. **Alerts are too loud. The brief's fault, not the builder's.** The brief said every log line of kind `bad` becomes a red alert that stays. In play that makes "Mara takes 7 damage" and "Hunch 10: nothing stands out" red and permanent, four deep within seconds of a fight. That breaks pillar 2 (quiet at rest, loud when it matters). [FIX-1](FIX-1.md) names the events one by one.
2. During the hits shown above her line still read "Waiting". If she is being struck before the fight state begins, the line should say so; FIX-1 asks the builder to check and report, not to change a rule.
3. Small: on the phone the Fog switch in the strip shows no On or Off. Dev only; carried.
4. The builder's known wrong stands: floating groups can cover a distant thing until he pans; a reload clears the history.

## For the director

The fun question: with the bar, the column and the log gone, is watching her the main thing on screen, and can you still find everything in one look? Finding 1 will get in the way of judging it during a fight; the rest can be judged now.

## FIX-1, reviewed 2026-12-28 at `3346895`

The play link shows this build (footer `3346895 (2026-12-28 09:43 UTC)`). `npm run build` passes, 570 of 570 tests, `src/sim` untouched. The planner ran the `ui1-frame` suite (passes) and read its fight pictures at both sizes: one red alert, "An enemy catches Mara.", through the fight, her line reading "Fighting", and no red alert after the win. Alerts are now chosen from a table by event (`alertByEvent` in `src/ui/strings.ts`) that the compiler forces every event to appear in. Finding 2 is answered: she was "Fighting" during the hits; the stale red alerts made it look otherwise.

Carried to UI.2: after a won fight each dropped item raises its own plain alert ("... landed on the floor"), four at once in the capture. They fade, but one grouped line would be quieter.

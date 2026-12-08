# P0.4: planner review

Reviewed 2026-12-08 at `b3ffc78` on `stage/p0.4-senses` (game code `f3d44ed`, cut from main `f4d2e40`). The builder's results are in that branch's NOTE.md; this file is kept on main so the builder's branch has one writer.

Re-run by the planner: 50 of 50 tests; build clean; `npm run shot` clean with clock 1.00× and no console errors, PNGs read (a drop, loot with its card, the "No room" tag, a rustle in the dark, a draught, a found passage). Bot, 30 seeds: careful 30/30, 13.1 minutes, 0.3 knock-outs, 4.3 items left behind, 1.2 draughts drunk, 1.0 passage found; rushing 2/30.

The build matches the brief, including the three carried-over fixes. Findings, none blocking:

1. Shortcuts do not yet change a run: the careful player finds one a floor, still clears 30 of 31 rooms and takes the same 13.1 minutes. A passage saves walking, and nothing yet makes walking the scarce thing.
2. The rustle is a small italic word in the dark. It may be too quiet to notice during a fight. For Gilad to judge.
3. A room with a draught can be searched again at full cost with nothing new to gain until Perception rises; the button does not say so.
4. A used-up pickaxe stays in the pack and takes four cells until the player leaves it somewhere.
5. The builder turned the side pouch into a one-cell pickup that opens its columns when collected (recorded under "Assumed").

Verdict: accepted by Gilad on 2026-12-08 ("P04 is approved"). The findings above stay open.

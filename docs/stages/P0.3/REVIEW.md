# P0.3: planner review

Reviewed 2026-12-08 at `8fe8bf6` on `stage/p0.3-pack` (cut from P0.2 at `a71dc49`). The builder's results are in that branch's NOTE.md; this file is kept on main so the builder's branch has one writer.

Re-run by the planner: 37 of 37 tests; build clean; `npm run shot` clean with clock 1.00× and no console errors, PNGs read (open pack, two-handed card, green and red footprints, a turn, floor outline, three pockets, phone width). Bot, 30 seeds: careful 30/30, 13.1 minutes, 0.3 knock-outs, 3.8 items left behind, 1.0 draught drunk.

All seven scope items were delivered, including the two past the cut line. Findings, none blocking:

1. **Draughts may undo P0.2's danger.** A belt pocket holds a whole stack of 3, so even without a belt Mara has three drinks mid-fight. Careful knock-outs fell from 0.9 back to 0.3. For Gilad to judge by play; the simple lever is one dose per pocket.
2. Every pack order except drinking is refused during a fight, including plain rearranging. The brief only barred changing gear.
3. Items in the pack show an icon and nothing else: no name, no merge level. Twins are hard to spot and a merged item looks like a plain one until hovered.
4. The figure behind the body slots does not read as a body; the slots cover most of it.
5. Merging loses value without saying so: two pickaxes give one extra use, not the sum, and merging past +3 throws the surplus away.
6. A found draught tops up a stack in the pack, never one on the belt.
7. The tooltip can run past the bottom of the pack window and cover the floor strip.

Verdict: accepted by Gilad on 2026-12-08 ("Stages so far are accepted"). The findings above stay open; those picked up by P0.4 are listed in its brief.

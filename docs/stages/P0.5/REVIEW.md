# P0.5: planner review

Reviewed 2026-12-08 at `6c5efb5` on `stage/p0.5-walls` (game code `0c07ec1`, cut from main `aa5c981`). The builder's results are in that branch's NOTE.md; this file is kept on main so the builder's branch has one writer.

Re-run by the planner: 63 of 63 tests; build clean; `npm run shot` clean with clock 1.00× and no console errors, 32 PNGs written and the P0.5 ones read (rubble with its hover line, a clear in progress, wall marks, a knock-through into an unseen room, a patrol turned back, a barricade under attack on camera, off camera and at phone width). Bot, 30 seeds: without a pickaxe 30/30, 10.8 minutes, 0.3 knock-outs, 25.9 of 31 rooms; with one 30/30, 13.5 minutes, 0.2 knock-outs, 28.3 rooms, 0.7 rubble cleared by pickaxe, 0.8 knock-throughs; rushing 5/30. These match the builder's numbers.

The build matches the brief and Gilad's three rules: the gate never needs a tool (tested over 30 seeds, also with every pickaxe use wasted and every affordable doorway barricaded), obstacles are a table in `content.ts`, and an attacked barricade raises a red bar across the top of the screen that stays wherever the camera is. Both items below the cut line were built. Findings, none blocking:

1. Nobody clears rubble by hand. Both automated players cleared 0.0 by hand over 30 floors: 40 seconds and 40 stamina always lost to walking round. As tuned, "hands work but take longer" exists and is never the right call.
2. Nobody builds a barricade. Neither careful player found a reason to; only the test player that barricades everything did. Whether a barricade is useful is unproven until Gilad plays.
3. Routes are now skipped, which earlier reviews asked for: rooms cleared fell from 30.0 to 28.3 with a pickaxe and from 28.0 to 25.9 without. But the gap between the two players is about what it was before the stage (2.4 rooms, 2.7 minutes), so the pickaxe did not become more valuable.
4. A pickaxe is not scarce: the tool player spends about 1.5 of its 3 uses on rubble and walls.
5. Rubble sits only on the short middle branch of each loop and at one pocket. That branch was already the harder one, so the fork from P0.1 now leans further towards the long way. No floor in 30 had rubble on the only way to the gate, which the brief allowed but did not require.
6. A wall mark sits at a corner of the room, not on the wall it opens, so the direction is read from the hover line. Marks show without a pickaxe (the brief said only with one); this reads well, as "a tool would open this", and should stay.
7. The orders for edges are a third row of small chips in the room panel. Small on a phone.
8. The builder edited STATUS on its branch. Main's copy wins at merge.
9. Builder's assumptions to carry into DECISIONS at merge: stamina and the crate are paid when work starts and the tool wears on completion; Mara can take a barricade down during a fight; a hunter that loses sight goes to its last sighting or to the noise.

Verdict: accepted by Gilad on 2026-12-08 ("P0.5 and 0.6 approved"). The findings above stay open.

# P0.6: planner review

Reviewed 2026-12-08 at `08667da` on `stage/p0.6-show` (game code `ba95ea5`, cut from `stage/p0.5-walls`). The builder's results and its own assumptions are in that branch's NOTE.md; this file is kept on main so the builder's branch has one writer.

Re-run by the planner: 69 of 69 tests; build clean; `npm run shot` clean with clock 1.00× and no console errors, 56 PNGs written and the new ones read (the wide shot, three plate states with a group seen next door, a search mid-way with finds dropping, searched containers, both hunch pictures, the enemy tooltip, the sockets with an upgrade arrow). Bot, 30 seeds: without a pickaxe 30/30, 10.3 minutes, 0.1 knock-outs, 25.9 of 31 rooms; with one 30/30, 13.2 minutes, 0.1 knock-outs, 28.0 rooms. These match the builder's numbers. The careful players got a little faster and safer because they now steer by the plates Mara can read.

The build matches the brief, including both items below the cut line, and the builder left STATUS and DECISIONS alone. The map carries no room text. Findings, none blocking:

1. Rooms of one family are identical. A floor has three furnaces and three tanks that cannot be told apart, so the name is still a hover away. Expected with six stand-in kits; it is the first thing real art or a second prop per family would fix.
2. Dropped loot covers what is under it. In a cluttered room mid-search the item tiles sit on Mara and on the open containers.
3. The gear sockets are small and faint against the figure. The dashed empty ones are hard to see on the body, and nothing but the hover name says which socket is which.
4. A figure seen from next door and a remembered one both look dim. Whether "I can see it now" and "I saw it earlier" read differently is for Gilad to judge.
5. The movement ripple is brief by design and easy to miss, as the builder also says.
6. A room that is seen but never entered is a blank dark box with no family look. Only entered rooms show what they are.
7. The room panel can now hold four rows of small edge buttons and the last row is cut off at the bottom.
8. Carried from P0.5 and unchanged: nobody clears rubble by hand, no automated player builds a barricade, a pickaxe is not scarce.
9. Builder's assumptions to carry into DECISIONS at merge: a search's result is fixed when it starts and each opening pays its share of stamina; a bare room keeps its old odds as a loose find on the floor; supply crates are still collected directly; a direction hunch ends when its prize is taken; Perception still reveals the rooms themselves and one open connection reveals who is in them; an unreadable enemy counts as two levels above Mara for the automated player; an empty slot counts as zero for the upgrade arrow.

Verdict: accepted by Gilad on 2026-12-08 ("P0.5 and 0.6 approved"). The findings above stay open.

# P0.7: planner review

Reviewed 2026-12-08 at `53ec4ff` on `stage/p0.7-sight` (game code `616497f`, cut from main at `a655606`). The builder's results and its own assumptions are in that branch's NOTE.md; this file is kept on main so the builder's branch has one writer.

Re-run by the planner: 76 of 76 tests; build clean; `npm run shot` clean with clock 1.00× and no console errors, 63 PNGs written and the new ones read (the junction with a straight run in sight, the same run cut short by rubble, a never-entered occupied room showing its look and containers and no enemy, the blind entry with its "?" plate and tooltip, an item held over the pack and over its socket, the crowded floor, the sockets on a phone, the wide shot). Bot, 30 seeds: without a pickaxe 30/30, 10.4 minutes, 0.2 knock-outs, 26.0 of 31 rooms, 23.8 scouts, 0.9 blind entries; with one 30/30, 13.0 minutes, 0.2 knock-outs, 27.7 rooms, 25.5 scouts, 0.8 blind entries. These match the builder's numbers.

The build matches the brief and the builder left STATUS and DECISIONS alone. Findings, none blocking:

1. The careful players barely changed: they scout as often as before and walk in blind as rarely. The fog rule changes what the player sees, not what a careful player does, so whether sight lines make looking a decision is for Gilad to judge by playing.
2. A sight line reaches Perception rooms, and Mara starts with 3. From a junction she already sees six or seven rooms. If straight runs should feel scarcer, the reach is the number to turn down.
3. A blind entry names the creature at once (tooltip title and log line) even when its level reads "?". Knowing the kind without the level may be more than "unknown until met" intends.
4. The pack and the figure still use two scales: a pack cell is about 65 px and a socket cell 44 px. A held item now takes the scale of what is under it, as asked, so it visibly shrinks when it crosses from the pack to the figure.
5. The sockets now cover most of the figure, so the body they sit on is hard to see. They are clear and large; the figure is no longer much of a guide to which socket is which.
6. Knock-outs rose from 0.1 to 0.2 a floor for both careful players. Small, and in the expected direction now that neighbours are no longer seen for free.
7. Carried and unchanged: the movement ripple is brief; rooms of one family are identical; nobody clears rubble by hand, no automated player builds a barricade, a pickaxe is not scarce. One auxiliary capture (`10-floor-card.png`) missed its hover card, as the builder says.
8. Builder's assumptions to carry into DECISIONS at merge: recognition follows a group (a new group entering a scouted room is unknown until scouted or met; a seen departure clears the old position); a blind entry is recorded before its occupants are read, and a scout who is spotted and pulled inside reads them on contact; socket cells are 44 px on desktop and phone and a worn item keeps the turn it was held at; loose loot takes fixed floor spaces from right to left and overflow joins one counted pile, which a map click collects from first.

Verdict: not played yet.

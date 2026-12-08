# P0: First playable floor

Fun question: is choosing where to go next, with partial information and a limited stamina budget, interesting for a whole floor?
Scope: one generated floor (14 by 3, about 32 rooms), one character, three states of room knowledge with scouting, stamina and camps, automatic fights with retreat and knock-out, gear in four slots with a pack, levels, cracked walls and a pickaxe, a gate boss, save in the browser.
Out of scope: audience, parties, more floors, classes and skills, settlement, art, sound.
Depends on decisions: the 2026-12-08 "Decided" lines; every "Assumed" line of that date in DECISIONS was chosen for this stage.
Checks: rules, pays-once, view, clicks, before-the-director-plays.

---

Built: 2026-12-08 on `main` by Claude (first commit of the repository; later stages use branches and are built by Codex).

Results:
- `npm test`: 11 of 11 pass. They cover floor shape and reachability, exact replay from a seed, the clock under small and large time slices, knowledge states, scouting cost and estimate, stamina only recovering in camp, exhaustion, a room paying out once across knock-out and re-entry, and both automated players.
- `npm run bot 30`: careful player finished 30 of 30 floors, 15.7 minutes on average, level 6.6, 0.1 knock-outs, 5.1 camps including the lift. Rushing player finished 1 of 30 within four hours.
- `npm run shot`: zero console errors, game clock 1.00x. Looked at the opening, a scouted room, a fight, a mid-game screen with a full pack, and phone width.

Known wrong:
- Found by the checks and fixed before delivery: the game ran six times too fast in the browser (LEARNINGS DB-1), and a growing side panel pushed the bottom panel off screen (DB-3).
- The careful automated player almost never gets knocked out, so the floor may be too forgiving for a person who plays well. Left for Gilad's play to judge.
- About 4 camps get built per floor. Supplies may be too generous for camp placement to feel like a hard choice.
- Scouting skill reaches its cap of 3 after 12 scouts, about a third of the floor.
- Enemy and gear variety is thin: 9 enemy kinds, 15 items.

Verdict: played by Gilad on 2026-12-08. Not formally accepted; he asked for seven changes (wheel zoom, movement drawn through ladders, pickaxe uses, risky scouting, faster rest, a possible search action, more forks). They are stage P0.1.

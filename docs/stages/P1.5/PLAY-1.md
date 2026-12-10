# P1.5: Gilad's play notes, 2026-12-10

After playing `e4de26d`. His words, then where each one goes. Only what [FIX-1](FIX-1.md) holds is briefed.

1. "When we're marking the thing the player is hovering on let's do it with a zoom animation (make the object a bit bigger) and an outline instead of a box" → [FIX-1](FIX-1.md), item 1.
2. "Hatches on ladder should start closed, with the peek action and open action on them" → the stage after this one, doors that shut, which now covers hatches as well as doors. Not in the fix: it is that stage's subject, and its rules (which ones start shut, whether enemies open them) go to him first.
3. "When searching, continue with the search container closest to the player (right now after searching one it goes all the way to the left and the does L->R search)" → FIX-1, item 2.
4. "Peeking/scouting shouldn't take time, it should just have a failure chance (2 failure modes, one is fails to scout the other is exposed)" → FIX-1, item 3. The chances and what a failed look costs are the planner's numbers, listed there under "Assumed".
5. "If I'm on a ladder and change the move order it moves me to the bottom of the ladder, that shouldn't be a thing" → FIX-1, item 4.
6. "Entering a camping zone shouldn't immediately heal, the player should tap the tent and then enter rest mode" → FIX-1, item 5.
7. "Allow me to break through the ceiling/floor at any spot, not a set spot (so I can potentially destroy an entire floor/ceiling)" → the holes stage on the ROADMAP (break, then drop or build), not this fix. It needs rules first: what it costs a step, what happens to things and enemies standing there, what a drop does.

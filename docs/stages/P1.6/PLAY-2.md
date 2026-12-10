# P1.6 play notes 2 (Gilad, 2026-12-10, 8:51 PM)

On the build `511cb7c` (fix round 2). His words in full, then what the planner saw when reproducing each, and where it went. All six go to [FIX-3](FIX-3.md).

1. "Can't see through open doors, that shouldn't be the case"
   Reproduced on seed 7: open the first door and stay in the first room. The room beyond is drawn grey, as a room she has only detected, and the squatter standing in it is not shown; the rules hold it as "detected" with nobody known inside. She has to pay for "look first" at a door that stands open. FIX-3 item 1. One question came out of it and went to him as a card: what the enemies inside do when a door opens onto them.
2. "Enemies don't attack you if you're on the ladder, they wait for the player to tap within the room"
   Reproduced on seed 2: climb from room 20 into room 1. She stops at the top of the ladder on step 8, the squatter stands on step 4, and nothing happens for 70 seconds. A fight starts today only when her own step brings her within 3 steps of an enemy, and a ladder or a doorway lets her in 4 steps away. The same happens in a doorway on seed 7. FIX-3 item 2.
3. "When peeping through a hatch the ladder doesn't become visible"
   Reproduced on seed 2, from room 1 down through the hatch in its floor: after the peep the room below is shown with its shelves and containers and no ladder, though the ladder stands in that room right under the hatch. Fix round 2 stopped everything past a shut lid from being drawn, and that still holds after she has seen the room. FIX-3 item 3.
4. "Tapping to move multiple times causes the player to backtrack every time you tap as if it cancels mid move, that shouldn't happen"
   Reproduced in the rules: each new order throws away the part of the step she has already walked, and the picture jumps back to the last whole step. One tap crosses a room (8 steps) in 3 seconds. Tapping again every 0.5 s she has made 6 steps in that time; tapping every 0.3 s or faster she never leaves the first step. FIX-3 item 4.
5. "The "Worth a search" should only indicate so on containers that have items in them, and the roll should be per contaienr rather than for an entire room (like a perception check in RPG games, look it up)"
   Today the hunch is one roll for the whole room, and the glint then sits on every container not yet opened up to the one that holds the main find, so most glints are on empty containers. Looked up:
   - Baldur's Gate 3 rolls by itself when the character comes near a hidden thing. Its wiki says the checks "are performed automatically when the player character is close enough to the thing that can be detected", that "a dice roll audio effect is played" and that "a small indicator in the corner of the screen displays success or failure" ([bg3.wiki, Passive Perception](https://bg3.wiki/wiki/Passive_Perception)).
   - Pathfinder second edition, Seek: "The GM attempts a single secret Perception check for you" and compares it to "the DC to detect each object in the area"; on a success "You learn the location of any object or get a clue to its whereabouts", and no outcome is listed for a failure ([Archives of Nethys, Seek](https://2e.aonprd.com/Actions.aspx?ID=2301)). So each object is judged on its own and a miss tells the player nothing.
   - Dungeons & Dragons fifth edition uses a passive score with no roll, 10 plus the modifier, against each hidden thing's own difficulty (memory, not fetched).
   The common shape: one check per hidden thing, a pass shows the truth about that thing, a miss shows nothing. FIX-3 item 5.
6. "Tapping on a hatch that's at the top of a ladder should cause the player to climb to the top of the ladder"
   Reproduced on seed 2: a tap on the shut hatch above room 20 walks her to the foot of the ladder and opens the choices there; a tap on the rungs stops her at the foot as well. She never stands on a ladder under a shut hatch. FIX-3 item 6.

Counted before briefing, for item 1: with sight through open doors and nothing else changed, no entry in 180 floors is blind any more, since a door has to be opened to be walked through, and the bold automated player ends a floor on 167.5 viewers against 267.2. That is why the card was needed.

Pictures from the reproduction are in the project files under `stages/P1.6/` (`play2-open-door-unseen.png`, `play2-peep-down-no-ladder.png`).

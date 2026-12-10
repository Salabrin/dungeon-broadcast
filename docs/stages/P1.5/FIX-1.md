# P1.5 fix round 1: his play notes, and two rules put back

For the builder of P1.5, on the same branch (`stage/p1.5-a-place-in-the-room`). Sources: Gilad's notes after playing `e4de26d` on 2026-12-10 ([PLAY-1](PLAY-1.md), quoted below) and the planner's [review](REVIEW.md), findings 1, 2 and 6. Items 2 to 7 change rules, so `npm run bot 30` will move: report every line against `e4de26d`, signed, as in BOT.md, and tune nothing to hide it.

## 1. Hover: the thing grows and gets an outline of its own shape

"When we're marking the thing the player is hovering on let's do it with a zoom animation (make the object a bit bigger) and an outline instead of a box."

The thing under the pointer grows by about a tenth over roughly 120 ms and shrinks back when the pointer leaves. Its outline follows the drawn shape of the thing. A rectangle or rounded box around it is what this replaces. The same treatment for every thing: containers, loose loot, crates, the camp, the gate, rubble, cracked walls, doorways, hatches and ladders. The name line stays. On touch, the long press does the same. Under reduced motion: the outline without the growth.

## 2. A search goes on with the nearest container

"When searching, continue with the search container closest to the player (right now after searching one it goes all the way to the left and the does L->R search)."

After the container she clicked, the next one is the unopened container nearest to the step she stands on; on a tie, the lower step. Time and stamina for the search itself are unchanged.

## 3. Looking first takes no time and can fail two ways

"Peeking/scouting shouldn't take time, it should just have a failure chance (2 failure modes, one is fails to scout the other is exposed)."

She walks to the doorway as now. The look itself is instant: `scoutTime` goes. One roll decides among three outcomes: she is exposed (today's "noticed": she is pulled into the room and the fight starts), the look fails (she learns nothing, and the log and the name line say so), or it succeeds (today's result).

## 4. A new order on a ladder starts from where she is on it

"If I'm on a ladder and change the move order it moves me to the bottom of the ladder, that shouldn't be a thing."

Her place on a ladder is part of the state: which ladder and how far along. A new order given mid-climb starts from that rung, onward or back, and she pays only for the rungs she actually climbs. She is drawn on her rung, never moved to a landing. A save made mid-climb reloads there. Replay stays exact.

## 5. Resting is something she is told to do

"Entering a camping zone shouldn't immediately heal, the player should tap the tent and then enter rest mode."

Standing in a room with a camp no longer restores anything. A click on the tent walks her to it and she rests: health and stamina come back at today's rates for as long as she rests. Any other order ends the rest. A group that arrives starts the fight, as today. She is drawn resting (sitting by the tent is enough) and the side panel says "Resting at camp" only then.

## 6. A blind entry is paid with the win again

Review, finding 1. Whether she walked in blind is still judged when the fight starts, so stepping in and out earns nothing. The viewers pay for it with the win, as before P1.5: `blind` is one of the parts of the win, with the sequin vest's bonus beside it, and a lost fight pays nothing for it. Put the expectations in `viewers.test.ts` and `gifts.test.ts` back to what they were on `58d0c6d` wherever they do not depend on steps.

## 7. A barricade can be taken down during a fight again

Review, finding 2. As on `58d0c6d`: the order is accepted in a fight, the enemy keeps hitting, no crate is paid. Restore the test under its old name, "allows dismantling in a fight without pausing the enemy or paying a crate".

## 8. Doorway choices have names on touch

Review, finding 6. A long press on one of the round choices shows its name in the name line, as hover does with a mouse.

## Assumed by the planner (list these again in your report)

- Item 3: a look still costs its 6 stamina each time. Exposed keeps today's chance by scouting skill (20, 15, 10, 5%). A failed look has the same chance again (20, 15, 10, 5%), so at skill 0 three looks in five succeed. A failed look can be repeated at once, for the stamina. Skill grows by looks made, as today.
- Item 5: after a knock-out she wakes at the camp already resting. Setting up a camp does not start a rest. Rest has no end of its own and shows no count. For the audience, resting is what waiting at a camp was. The bots rest wherever they used to wait at a camp.
- Item 7: in a fight the barricade is taken down from where she stands, as before; fights have no positions yet.

## Not in this round

Hatches that start closed (the doors stage). Breaking a floor or ceiling at any spot (the holes stage). Crossing an occupied room from the ladder to the right-hand doorway without a fight: Gilad has a card on it; do not change it. The free look from a doorway step. How long a floor takes.

## Checks

- Tests for items 2 to 7, including: the nearest container next, with a tie; the three outcomes of a look by seed, and no clock time spent; an order mid-ladder from rung 3 going on and going back, with the stamina each costs, through a reload; no recovery while standing at a camp, recovery while resting, the rest ended by an order and by an arriving group; blind paid once, with the win, and not on a loss or a step in and out.
- `npm run build`, then `npm run shot`, every suite, PNGs read. New pictures: a hovered container, a hovered doorway and a hovered piece of loot at their grown size with a shaped outline; Mara mid-ladder after a changed order; Mara resting; a failed look with its line.
- `npm run bot 30`, all six policies, against `e4de26d`. Say in particular what bold play's surges and Rare crates do.

Push to the same branch, add a "Fix round 1" part to the end of NOTE.md (what changed, results, assumed, known wrong), and report. Do not merge, do not open a pull request, do not edit STATUS or DECISIONS.

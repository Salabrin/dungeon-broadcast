# Play notes on P1.20 (the director, 2026-12-29)

Given after playing the proving floor in the dark on the play link, footer `51f29ee (2026-12-29 11:32 UTC)` (P1.20 at `005fb79` with UI.3).

## His words, in full and unchanged

2:53 PM: "I'm not seeing any changes to sight lines"

This turned out to be about where the stage is: the link opens on the old floor, which P1.20 does not touch. The proving floor is behind the Test mark, then Proving floor. The planner's hand-over did not say that plainly enough.

2:58 PM: "* Left clicking on the fog should move the character to the closest known location at a walking distance  - currently it's a mixed bag, sometimes tapping on a fogged room moves you to the point in the room above it instad of the door next to it

Otherwise agree with your notes"

"Your notes" are the four things the hand-over listed as known wrong: she cannot get past a walking group; a small room still shows whole when its door opens; remembered places are faint; the fog's edge is blocky and the phone header is five rows tall.

## What the code does today (planner, read at `005fb79`)

A press that is not on a known walkable place goes to the known walkable place nearest the pressed spot in a straight line (`issue` in `src/sim/proving.ts`: `nearest(p,ways)`, then the others in order of straight distance until she can walk to one). On this floor the storeys stack 3.3 steps apart and a small room is 11 steps wide, so for most of a fogged room the nearest known place in a straight line is the floor of the room above or below it, through masonry she has already seen, and not the door beside it.

This was the planner's assumption 4 in the brief, taken from NetHack's travel order. NetHack's map is seen from above, where straight nearness and walking nearness mostly agree. In a side view they do not. The reference did not carry over, and the planner did not check it against stacked storeys.

## Counted (planner's probe `blind.ts`, not committed)

Eleven moments of the builder's walk in the dark, every unseen spot on a lattice within 8 steps of something she knows: 3,925 presses. The yardstick is the walk still left from where she ends up to the spot pressed, with the whole floor known.

| Rule | Mean walk left | Ends 5 steps or more worse than the best rule | Ends on another storey than the one pressed |
| --- | --- | --- | --- |
| Today: nearest known place in a straight line | 22.0 steps | 1,558 | 2,927 |
| Nearest known place that no seen wall or floor separates from the press | 19.8 steps | 676 | 1,973 |
| Nearest edge of what she knows (a way that stops at the unseen, a shut door) | 20.1 steps | 1,035 | 1,683 |
| A flood from the press through everything unseen | 22.1 steps | 1,595 | 2,811 |

The second rule is the one briefed in [FIX-1](FIX-1.md). In 963 of the presses today's rule ends on another storey where the second rule ends on the storey pressed, 68 of them at a shut door. The flood does no better than today because unseen walls count as open and it leaks to wherever the fog is widest.

No named game was found that documents this rule for a side view. Its backing is this count and his note.

## How the planner read "the closest known location at a walking distance"

The known place she can walk to that is nearest the pressed spot, where nearness does not pass through a wall or floor she has seen. Not read as "nearest to where she stands now".

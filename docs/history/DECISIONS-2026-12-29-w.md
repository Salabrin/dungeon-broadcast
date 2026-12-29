# Decisions moved from the live page, 2026-12-29 (w)

## Art: the lead's motion

2026-12-29, 12:56 PM (art conversation): he chose "Accept, start drawing him" on the card "Accept the mannequin's motion and move on to drawing him?". Beside it the card said: "I brief the first drawn version of him on these poses, with the ladder exit, the walk's passing leg and an armed idle habit folded in."

2026-12-29, 11:24 AM, after the swing note in [v](DECISIONS-2026-12-29-v.md): "Also another note here, this is single handed swing for single handed weapon, but we'll have two handed swing for two handed weapons, or single handed plus shield, etc. Not sure if worth addressing now but just to keep in mind".

As reported by the art conversation (not his words): the motion is built at `stage/art.a1-motion` `c66a58e`; the next art stage is ART.A2, the veteran drawn on that motion, with nothing under `src/`. Still assumed there, not decided: a run at 3 times the walk on the bench (the game has no run), the weapon carried on his back, turning round as an authored move, the coat as a swappable item.

For the game later: combat needs an armed state, with draw and stow at its start and end; each weapon kind gets its own moves.

## P1.19: rules and numbers chosen by agents (stand as built)

- 2026-12-28, [P1.19 builder choices](stages/P1.19/NOTE.md#results): 0.1 s ticks, one speed on all ways, shortest clear route at the press, stop at contact and press again. Patrols wait one second and reverse in file. Leave the low tunnels and high gallery clear through the blocks. The proving button opens a temporary run with its own controls, seed 13 and no saves. Sizes, placements, timing and controls are in the note.
- 2026-12-28, [P1.19](stages/P1.19/NOTE.md) (told to Gilad): seven planner assumptions listed in the brief, chiefly that the new model of space is built beside the old game and takes over stage by stage (walking and bodies, then sight, then fights, then the rest, then a generator of areas), and that the proving floor has no fog, no enemy awareness and open doorways until the sight stage. Sizes there are in steps: Mara about 0.85 by 1.95, a level 2.7, today's storey 5.4.

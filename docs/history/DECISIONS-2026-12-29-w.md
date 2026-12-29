# Decisions moved from the live page, 2026-12-29 (w)

## Art: the lead's motion

2026-12-29, 12:56 PM (art conversation): he chose "Accept, start drawing him" on the card "Accept the mannequin's motion and move on to drawing him?". Beside it the card said: "I brief the first drawn version of him on these poses, with the ladder exit, the walk's passing leg and an armed idle habit folded in."

2026-12-29, 11:24 AM, after the swing note in [v](DECISIONS-2026-12-29-v.md): "Also another note here, this is single handed swing for single handed weapon, but we'll have two handed swing for two handed weapons, or single handed plus shield, etc. Not sure if worth addressing now but just to keep in mind".

As reported by the art conversation (not his words): the motion is built at `stage/art.a1-motion` `c66a58e`; the next art stage is ART.A2, the veteran drawn on that motion, with nothing under `src/`. Still assumed there, not decided: a run at 3 times the walk on the bench (the game has no run), the weapon carried on his back, turning round as an authored move, the coat as a swappable item.

For the game later: combat needs an armed state, with draw and stow at its start and end; each weapon kind gets its own moves.

## Art: how characters are drawn

2026-12-29, 2:45 PM (art conversation): he chose "Painted parts, fix the joins first" on the card "Pick how we draw characters from here, after trying both on the bench". Beside it the card said: "One fix round: the coat becomes one bending picture, front view, trousers and hands mended. Gear and weapons stay swappable."

As reported by the art conversation (not his words): ART.A2 (`stage/art.a2-drawn` `8f06958`) is built and reviewed, not accepted, with a fix round out. Still assumed there: the coat is a swappable item, a side view in play, the weapon carried on the back, and the bench's own player rather than a tool such as Spine. A front-on figure for the worn-gear window exists but he has not judged its look.

## Art, round 10: his words

2026-12-29, 1:07 PM (art conversation). He loved the kit ("six sheets of parts"), the clan hall and the barracks built from it, and the hall after one light repaint.

- The joins: "Yes, the construction reads as built". The look: "Built right but too plain and flat; bring back architecture, depth and variety". The repaint: "I see no real difference". Next: "One more room round: keep the joints, make it richer".
- "The front layer feels detached from the back layer in selection of materials. The joint system works well and this definetly feels more well constructed but the front layer and the back layer feel like 2 different worlds. Maybe this can be addressed with lighting later? Other thoughts on why this is?"
- "I want more thoughtfulness on how we place some things, for instance in AB1, below the top ladder, the ladder isn't centered and the bracing joints below the platform are too big relative to the platform and almost touch eachother - we need some rules on alignemnts and such here"
- "Some props don't make sense. The arch is basically treated like a big window, but that's not a thing. It either goes all the way down and is access to another room in the background or it's smaller and is a window, what we have here is an in-between thing that doesn't exist. Also, look at the table and bench - the table isn't sitting on the floor, and they're stacked in an odd way. Need more attention to detail here."

As reported by the art conversation (not his words): these became room rules 12 to 14 in `docs/stages/ART.C1/ROOM-RULES.md` on `claude/project-thread-yin6js`; rule 13 writes placement as data in the kit (stacked ladders share a centre line, supports sized to their span, typed openings), meant to be the rules a generator of areas follows when it places kit parts.

## P1.19: rules and numbers chosen by agents (stand as built)

- 2026-12-28, [P1.19 builder choices](stages/P1.19/NOTE.md#results): 0.1 s ticks, one speed on all ways, shortest clear route at the press, stop at contact and press again. Patrols wait one second and reverse in file. Leave the low tunnels and high gallery clear through the blocks. The proving button opens a temporary run with its own controls, seed 13 and no saves. Sizes, placements, timing and controls are in the note.
- 2026-12-28, [P1.19](stages/P1.19/NOTE.md) (told to Gilad): seven planner assumptions listed in the brief, chiefly that the new model of space is built beside the old game and takes over stage by stage (walking and bodies, then sight, then fights, then the rest, then a generator of areas), and that the proving floor has no fog, no enemy awareness and open doorways until the sight stage. Sizes there are in steps: Mara about 0.85 by 1.95, a level 2.7, today's storey 5.4.

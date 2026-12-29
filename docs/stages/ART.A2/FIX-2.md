# ART.A2 FIX-2: build the painted veteran properly

**For the builder, in the EXISTING ART.A2 conversation.** Branch `stage/art.a2-drawn`, on top of `18c9535`. Merge `claude/project-thread-yin6js` first: it carries this brief, [DRAWING-RULES](DRAWING-RULES.md) and [PLAY-FIX-1](PLAY-FIX-1.md).

## Why

The director did not accept FIX-1. He gave fifteen notes on layering, proportion, attachment, joints and angles and said there are many more of the same kind. The planner's frame-by-frame pass ([PLAY-FIX-1](PLAY-FIX-1.md)) found every note true in most frames of most moves, from seven causes in how the figure is built. Patching frames will not mend it. This round rebuilds the construction and leaves the accepted motion alone.

**Fun question:** built the way cut-out figures are built by hand (parts cut from the approved pictures, rounded joints on fixed pivots, a written depth order), does the painted veteran hold together in every frame at the size the director plays at?

## The nine rules

[DRAWING-RULES](DRAWING-RULES.md) 1 to 9 are the director's; P1 to P5 are the planner's. All fourteen apply to every frame of every move, coat on and off, slung and armed.

## Scope, in this order

### Step 0. Checks first, and they must fail today

Before changing the figure, build an audit of the **drawn picture** (`art/anim/drawn.mjs` or an extension of `measure.mjs`). It renders every part of every frame into a buffer that records which part owns each pixel, for all ten moves and the Sequence, coat on and off. Run it on `18c9535` and record the failures. **A check that passes FIX-1 on a frame the director marked is wrong; fix the check before fixing the figure.** Report the FIX-1 counts beside the FIX-2 counts.

| Rule | Check on the drawn picture (numbers are the planner's first guess; say so if one is wrong) |
| --- | --- |
| 1 One direction | The view used for chest, hips and feet is the same at rest and never more than one step (45 degrees) apart in motion. |
| 2 The approved man | Length and width of every part against head height within 6% of the approved picture of that view. No part changes drawn size between two frames by more than 3%; shapes of one hand share one palm size. |
| 3 Layered as in the world | In a side view the far arm and far leg own no pixel over the body, except frames listed in the depth table with a reason. Depth order changes only on a frame where the two parts overlap by under 2% of the smaller. |
| 4 Goes into | For each opening (cuff and hand, boot and shin, breeches cuff and shin, collar and neck, loop and stick, pocket and hand): the front of the opening covers the root of the thing, and the thing covers the back of the opening, in every frame. |
| 5 Joints | Each joint's pivot lies inside both parts by at least 6 px at bench size in every frame. The shoulder pivot is one fixed point on the chest picture of each view. No background or underlying-part pixel shows through a joint. |
| 6 Clothes in layers | With the coat on, the vest owns no pixel outside the coat's opening. |
| 7 Carried | The stick passes through its loop (rule 4), and is wholly behind the hair or wholly clear of it in every slung frame. |
| 8 Never breaks | No part is drawn through a clip, in two pieces or at unequal scale on its two axes (the coat's bend is the one named exception). |
| P3 Same cloth | A shaded far part keeps the hue of the lit part within 6 degrees. |
| P5 Face | In every frame at least 60% of the face is uncovered, except a named frame or two of a blow. |

### Step 1. The rig as data

Write `art/anim/rig.json`: for each view (side, three-quarter, front, and their mirrors) every part with its picture, its pivots in picture pixels, its parent joint, its size against head height taken from the approved picture, and its place in the depth order; each opening with its back and front pictures; the depth table per view with the named exceptions per move. The player draws only from this file. No size, offset or order typed into the drawing code survives (FIX-1's `parts()` holds dozens).

### Step 2. Parts cut from the approved pictures

The approved neutral pictures (`source/side.png`, `source/front.png`, and a three-quarter made to match them) are the masters. Each part is cut from the master of its view, and the area hidden under its neighbour is painted in: a rounded end at every joint, the upper arm under the coat's shoulder, the shin inside the breeches cuff and inside the boot, the neck inside the collar. Sizes come from the master, not from typing. At most **ten generations**, each given the master as reference; say what each was for. Likely needs: a side-view chest, vest and hips in the master's own angle so body and legs agree; breeches without the ballooned seat; a neck per view; cuff, boot top, collar and loop each as a back and a front; hands at the master's size (relaxed, open, fist, grip, into a pocket); a boot that is one rigid picture per view, with a separate toe piece only if the bend needs it.

### Step 3. Mend by rule, on every move

Work through rules 1 to 9 and P1 to P5 across all ten moves and the Sequence. The motion (timing, poses, joins, MOTION-RULES) stays as accepted; where a rule cannot be met without moving a joint target (the shoulder is the likely one), make the smallest change, list it, and rerun the A1 checks. Carried from the planner's earlier review: the far sleeve's tone, the face hidden in Draw and Stow, the stepped angles in Turn around, the stacked boots at Walk F82, the boot through the floor leaving the ladder (Sequence F1626).

### Step 4. See it at size

In the bench's Parts mode add: **Close-up** (whole figure, head and shoulders, hands, hips, feet; three times the size, following the figure) and **Layers** (each part tinted by its depth). Before / After in Parts now shows FIX-1 beside FIX-2. Then do rule 9 yourself: step through every frame of every move with Close-up on, coat on and off, and list what your eye still catches that the script does not.

### Step 5. The pockets, both ways

At rest and walking he keeps his hands at his pockets with the elbow behind him; drawn, that pose hides the hands and reads as a turned back. Behind one switch show Idle and Walk both ways: pocketed as accepted (the hand visibly entering a real pocket), and arms free as in the approved picture with a small swing. Default to pocketed. The director picks.

## Out of scope

`src/`, other characters, weapon sets, the drawn-frames way (it stays as it is), Spine or any other tool, paid or keyed services, changes to motion beyond Step 3's exception.

## Checks

- Step 0's audit: every rule at zero failing frames, with the FIX-1 count beside it. A rule that cannot reach zero is listed with its frames and the reason.
- All A1 and FIX-1 checks still pass (`measure.mjs`, the switch matrix with the two new controls, reassembly against the approved picture at 12% or better).
- Contact sheets at twice bench size: every second frame of every move, coat on and off (`art/anim/sheets/fix2/`), and one close-up strip per joint per move.
- `git diff --stat` shows only `art/anim/` and `docs/stages/ART.A2/`.

## Report

The play-ready bench at one commit; the table of fourteen rules against eleven moves (ten plus Sequence) with failing-frame counts for FIX-1 and FIX-2; generations used and what for; every motion change made under Step 3; what your own frame-by-frame pass still caught; what is still wrong.

## Assumed by the planner (not decided by the director)

Every number above. That cutting parts from the approved pictures mends proportion (untested). That the bench's own player is still enough (FIX-1 showed it can bend a coat; nothing here needs more). Rules P1 to P5. The pocket switch in Step 5. That ten generations is enough.

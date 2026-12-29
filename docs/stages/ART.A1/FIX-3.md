# ART.A1 FIX-3: head and body agree in every turn

Brief for the builder. A small round on `stage/art.a1-motion`, after [FIX-2](FIX-2.md) (`6a927ac`). Scope: `art/anim/` only.

## The director's note (2026-12-29, on Turn around)

> The turnaround looks really odd, like the head is turning in one direction and the body another, have a look at it

## What the planner found

Measured on the bench at `6a927ac` by comparing the direction the head is **drawn** facing with the direction the body is drawn facing:

| Move | Fault | Frames |
| --- | --- | --- |
| Turn around | The head is drawn as a full opposite profile while the body has turned only 10 to 60 degrees and the boots still point the old way. Drawn gap up to 163 degrees. | 25 to 31 |
| Turn around | After the body has arrived (180 degrees), the head swings back to a three-quarter view toward the camera, then returns to profile. The head's leftover turn is drawn against the new heading instead of being taken up by the body. | 49 to 54 |
| Look behind | The head is drawn as a full opposite profile for 48 frames while the body stays side-on. The skeleton says about 118 degrees shared across neck, chest and hips; the picture says 180. | 36 to 84 |

Cause: the head has three drawn shapes (profile, three-quarter, opposite profile) and jumps to the opposite profile once its turn passes 92 degrees, while the chest turn that shares the load is in the skeleton but not in the picture. FIX-2's neck check measured the skeleton, so it passed. The planner's review missed it too.

## The rule (sharpened today, [MOTION-RULES](MOTION-RULES.md) rule 3)

A turn is judged on the picture, not the skeleton: in every drawn frame the head points within about 60 degrees of where the chest is drawn pointing, and once the body arrives the head does not swing back.

## What to build

1. **A check on drawn directions**, for every move and every join, in `measure.mjs`: per frame, the heading the head is drawn at, the heading the chest is drawn at and the heading the boots are drawn at. Fail when head and chest differ by more than 60 degrees, when chest and boots differ by more than 45, or when the head's heading reverses after the body has reached its final heading. Report the worst frame per move. Run it first and report what it finds at `6a927ac` before changing anything.
2. **The head gets the views it lacks**, so its drawn heading is continuous from profile through front to the other profile: the three-quarter view carries on past front (a mirrored three-quarter) instead of jumping to the opposite profile. No pop between shapes.
3. **The chest turn shows in the picture.** Shoulder line, lapels and the slung weapon foreshorten with the chest's turn in every move, not only in Turn around. A look behind then reads as a twist through the chest with the head finishing it.
4. **Turn around**, rebuilt on that: eyes, head (leading by 60 degrees at most as drawn), chest, hips, then a step that re-plants the feet; the head arrives first and stays. Make it brisk: aim near 40 frames, and say what you chose. Boots turn by stepping, not by shrinking in place.
5. **Look behind** uses the same views: at its extreme the head is a three-quarter view from behind the shoulder, not a flat opposite profile, unless chest and hips have really come round far enough.
6. Sequence, interrupts and all FIX-2 checks still pass. Before / After compares FIX-2 with FIX-3 for these two moves.

## Not in this round

Leaving the ladder, the walk's passing leg and an armed idle habit wait for the director's verdict on the rest. No painted art.

## Assumed by the planner (not decided by the director)

The 60 and 45 degree limits; about 40 frames for Turn around; that an authored turn stays rather than an instant mirror flip (the plain alternative, common in side-view games, is to flip in one or two frames; the director has not chosen).

## Report

Worst drawn gap per move before and after, the frame counts chosen, a sheet of Turn around and Look behind every second frame, and the rule-against-move table again.

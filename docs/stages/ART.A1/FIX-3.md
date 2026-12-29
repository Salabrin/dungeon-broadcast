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

## Results

**Built at `bf72514`. Director review pending.** Open [bench.html](../../../art/anim/bench.html) from disk. Pause, choose Turn around or Look behind, enable Before / After and step with the arrows. The left pane shows FIX-2 at the same fraction of the action. The old turn took 72 frames, so the two counters differ. For the full scene, try [Sequence](../../../art/anim/sheets/sequence.png) at 420 for the look and 1653 for the turn.

### What changed

- [Turn around, every second frame](../../../art/anim/sheets/pivot-twos.png) · [all frames at three sizes](../../../art/anim/sheets/pivot.png). I chose 40 frames at 60 Hz, about two thirds of a second. The eyes lead at 2, head at 6, chest at 10, hips at 12 and the near boot lifts at 13. He takes the weight on the far foot, plants the near one at 21 and brings the other down at 32. The head reaches the opposite profile at 25 and stays there. The chest finishes at 29, hips and boot headings at 31. The last frames let him sink back into his stoop.
- [Look behind, every second frame](../../../art/anim/sheets/turn-twos.png) · [all frames at three sizes](../../../art/anim/sheets/turn.png). I kept 144 frames for the wary pause and slow return. The same five leads begin at 13, 19, 26, 34 and 41. At 50 the face reaches 123.51° over a 69.10° chest. He settles at 122° over 67° through frame 74. Both eyes are still visible.
- I used a continuous projection through front, carrying the nose, lids, jaw and hair around the head. The shoulder line, lapels and sling follow the chest across all moves. The boots keep their width end-on and rotate about the ball while supporting him. I allowed 12 frames for Look behind into Flinch after the default eight moved the face 22.58° in a single frame. The recoil still starts on the next frame.

### Worst drawn gaps

I ran the first check at `e07e8af` before changing the bench. The HTML was byte-identical to `6a927ac`. FIX-2 used the selected profile or the nose position on its intermediate face, with the canvas reflection and the projection of the side-on torso and soles. The old chest and boots turned as one plane. Its other shoulder twists barely moved the facing of the drawing, hence the zeroes.

Turn around 25 had a 180° head over a 17.05° chest. At 49 the body arrived and the head swung back to 70.87°, returning to profile at 55. Look behind showed the full opposite profile at 36–83 inclusive. Frame 84 had already returned to the intermediate face in my measurement.

Each cell gives the maximum in degrees and the first frame reaching it. The boot column uses the worse foot. Run covers all three paces, including a tie at frame 17 at 4×.

| Move | FIX-2 head to chest | FIX-3 head to chest | FIX-2 chest to boot | FIX-3 chest to boot |
| --- | ---: | ---: | ---: | ---: |
| Idle | 0 | 23 F91 | 0 | 23 F91 |
| Walk | 0 | 25 F61 | 0 | 25 F61 |
| Run | 0 | 29.89 F19 at 3× | 0 | 29.89 F19 at 3× |
| Climb | 0 | 28.00 F100 | 0 | 28.00 F100 |
| Swing | 0 | 37 F51 | 0 | 37 F51 |
| Flinch | 0 | 22 F20 | 0 | 22 F20 |
| Look behind | 180 F36 | 59 F29 | 0 | 42.70 F41 |
| Draw | 0 | 18 F18 | 0 | 18 F18 |
| Stow | 0 | 18 F31 | 0 | 18 F31 |
| Turn around | 162.95 F25 | 53.28 F17 | 0 | 43.33 F19 |

### Checks and evidence

- `node art/anim/measure.mjs` passed. Add `--headings` to print each frame's head, chest, near boot and far boot directions. FIX-3 records the nose stroke, lapel corners, seam and both edges of each sole from the drawing calls before rasterisation. It accounts for pitch and canvas facing. I judged what the eye can distinguish at 12 px separately.
- 62,812 sampled poses across moves, six Sequence variants, 100 ordered interrupt pairs and 736 additional exits to Idle and Flinch from every frame of both turns in both stances. No gap exceeded 60° or 45°. No head reversed after arrival. I also checked for head jumps over 20° per frame and for movement of a planted boot's pivot point. The interrupt pairs sample one pose per source. This does not exhaust arbitrary chains of button presses.
- All earlier checks passed. 176,232 joint checks at 240 samples/s, 0 violations, 0 loop endpoint error and 0 planted slide. Maximum neck turn 59°. Across 306 joins and 5,454 join samples, peak joint speed was 1.445629× against a 1.5× limit. The ten sampled flinches reacted in one frame. Balance had 14,228 supported samples, 1,752 caught within 12 frames and 2,636 on the ladder. At least two opposing contacts held. Run flight was 10/48, 14/44 and 14/40 frames at 2×, 3× and 4×.
- 18,616 weapon attachments passed. The two swings kept the stick in hand. No clothing references in the move data and no change to 58,744 body points with the coat off. All 21 rest checks passed.
- `node art/anim/sheets.mjs` ran in offline Chrome 159. The live pass observed 1,812 of 1,813 Sequence frames and captured 97. I reviewed both grids, the Sequence and samples from all 16 strips. The strips stepped 1,674 frames at 360, 60 and 12 px. Idle changed 18/49 occupied pixels at 12 px with the coat and 16/42 without.
- In a separate browser pass I exercised 616 switch pairs across the moves and Sequence, paused and playing. No page errors or network requests. I observed all 40 and 144 frames in playback with comparison both on and off. I compared the 360 px Before rendering with the old page from Git at 368 matched poses across both stances. All matched pixel for pixel.

### Standing rules by move

P means pass in this review. W means a weak visual read. A dash under power means there is no forceful stroke to counterweight. Rule 3 includes the gap check on every move and the lead order on the two deliberate turns. The four carrying variants share their body rows.

| Move | 1 Weary | 2 Balance | 3 Turn | 4 Power | 5 Timing | 6 Continuity | 7 Layers | 8 Joins | 9 Build | 10 At 12 px |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Idle | P | P | P | – | P | P | P | P | P | P |
| Walk | P | P | P | – | P | P | P | P | P | P |
| Run | P | P | P | – | P | P | P | P | P | P |
| Climb | P | P | P | P | P | P | P | P | P | P |
| Swing | P | P | P | P | P | P | P | P | P | P |
| Flinch | P | P | P | – | P | P | P | P | P | P |
| Look behind | P | P | P | – | P | P | P | P | P | W |
| Draw | P | P | P | – | P | P | P | P | P | W |
| Stow | P | P | P | – | P | P | P | P | P | W |
| Turn around | P | P | P | – | P | P | P | P | P | P |

### What still looks weak

Turn around 14–26 now reads to me as finding the exit, then stepping round. At 18–22 the boots crowd briefly and the head and shoulder hide most of the slung weapon. The front view still looks broad and square. In Look behind 50–74 I can read the shoulder check at 60 px, but lose the direction of the eyes at 12 px. Draw 21 and Stow 36 still rely on seeing where the stick ends up at that size. I left the stiff ladder exit, walk passing leg and quiet armed idle for the director's separate review. No painted art or game changes.

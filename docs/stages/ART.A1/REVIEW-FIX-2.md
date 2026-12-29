# ART.A1 FIX-2: planner's review

Reviewed 2026-12-29 against [FIX-2](FIX-2.md) and the [standing motion rules](MOTION-RULES.md). Builder's branch `stage/art.a1-motion` at `6a927ac` (implementation `c9fecd5`). **Built, not accepted.** The director judges the motion at speed; I judged from still frames and numbers.

## What I checked, and how

| Check | Result |
| --- | --- |
| Scope | Only `art/anim/` and this stage's documents changed. Nothing under `src/`. |
| `node art/anim/measure.mjs` rerun by me | Exit 0. 181,608 joint checks, 0 failures. Neck turn at most 59 degrees. Balance: 14,800 samples supported, 1,752 caught by a step, longest catch 12 frames. Weapon: 19,188 samples, never detached. Joins: 306, peak speed 1.28 times the faster move, foot slide 0, flinch answers in 1 frame. The builder's figures match. |
| `bench.html` read in full (1,569 lines) | No network call, no storage, no outside script. |
| Every pair of the eight switches on Sequence and all ten moves, paused and playing (616 combinations), the three run paces, 197 presses of move buttons at uneven moments, keyboard stepping | No console error, no network request. The FIX-1 defect (Before / After with Bones) is gone. |
| Frames read by me | Twelve or more per move, the armed versions, the Sequence at the draw, both blows, the stow and the ladder exit, and four frames of every join: `/mnt/project-files/art-anim/a1-fix2/grid-*.jpg`. |

## His notes, one by one

| His note | What is there now | My reading |
| --- | --- | --- |
| The swung thing appears and disappears | The weapon hangs from a sling behind the near shoulder, comes off in Draw, stays in hand through armed idle and both blows, and goes back in Stow. Swing starts and ends armed. | Met. The script finds it attached in every sample. |
| Head turn would break his neck | "Look behind": eyes, neck, chest, hips, then the far heel lifts and turns. Neck stays under 60 degrees. | Met in the numbers. In a flat side view the chest turn is small to the eye; the head and the lifted heel carry it. |
| Weary, not grumpy | Lowered lids, level brow, flat mouth. | Reads tired to me. His call. |
| Hair is off, climb especially | Hair hangs down first and only lags on a change of speed. | Met in climb, run and flinch. |
| Flinch: feet rooted, balance off | He rocks back, the far foot steps back to catch him by frame 26, then he straightens and returns. | Met. |
| Wants to see transitions | A Sequence of 1,845 frames: stand, walk, run, walk, stop, look behind, draw, two blows, stow, walk, flinch, ladder up, off, turn around, walk away. Move buttons interrupt from the pose on screen. | Met. Joins are named in the readout (Start walking, Stop, Break into run, Onto ladder and so on). |

## What is still weak

1. **Leaving the ladder** (Sequence 1610 to 1652) is stiff: he stands at the top with both arms held out to the rails, then lowers them. It needs a hand-over-the-edge and a step up.
2. **Walk**: the legs are straighter in the stride, but the passing leg tucks tight behind the standing one at 32 to 36 and 78 to 86, which reads as a small hop.
3. **Turn around** passes through a front view where the boots shrink to stubs (32 to 40) and the weapon nearly hides. A flat mannequin has no front view to show; drawn art will need a real one or a quicker flip.
4. **Draw and Stow at 12 px**: the hand-over cannot be followed at map size. At that size only "weapon on back" against "weapon in hand" needs to read, and it does.
5. **Look behind at 12 px**: the direction of the gaze is lost. Same limit as 4.
6. **Armed idle** is quieter than the unarmed one (the scratch is gone); it could use its own small habit.

None of these is about the method. They are polish on a stand-in figure, and 3 to 5 depend on drawn art more than on more mannequin work.

## Choices the builder made (assumed, not decided)

Weapon carried high on the back behind the near shoulder; low one-handed carry when armed; Stow slower than Draw; turning around goes through the front; default run pace 3 times walk; climbing always puts the weapon away first.

## Against the standing rules

The builder's table of rule against move is in [FIX-2](FIX-2.md) on its branch: all pass by its own judgment except rule 10 (reads at 12 px) for Look behind, Draw and Stow. I agree with that table, and add rule 4 (whole body) as weak for leaving the ladder.

## Next

The director's verdict on the bench. If accepted: ART.A2 note rewritten (neutral pose with arms free, drawn frames over these poses beside painted parts on this skeleton), with items 1, 2 and 6 folded into it.

# ART.A1 FIX-3: planner's review

Reviewed 2026-12-29 against [FIX-3](FIX-3.md) and [rule 3](MOTION-RULES.md). Builder's branch `stage/art.a1-motion` at `c66a58e` (implementation `bf72514`). **Built. Accepted by the director on 2026-12-29** (card: "Accept, start drawing him"), which accepts the ART.A1 mannequin motion as the base for drawn art. I judged from still frames and numbers, not from motion at speed.

## What I checked, and how

| Check | Result |
| --- | --- |
| Scope | Only `art/anim/` and this stage's documents. |
| `node art/anim/measure.mjs` rerun by me | Exit 0. The new check reads the directions of the head, chest and boots from the drawing calls: worst head to chest 59 degrees (Look behind), 53 (Turn around); worst chest to boot 43; no head reversal after arrival in 62,812 poses. 176,232 joint checks, 0 failures. Joins 306, foot slide 0. |
| The change to `bench.html` read in full (855 lines of difference) | No network call, no storage. |
| Every pair of switches on Sequence and all ten moves, paused and playing (616 combinations), run paces, 197 interruptions | No console error, no network request. |
| Frames read by me | Turn around every second frame, Look behind at 22 frames, six or more frames of every other move (the head and coat drawing changed for all of them), the turn inside the Sequence: `/mnt/project-files/art-anim/a1-fix3/`. |

## The director's note

"like the head is turning in one direction and the body another". Now, in Turn around (40 frames, was 72): the eyes go, the head comes through a front view, the chest opens behind it with lapels and both shoulders showing, the near boot steps across at 13 to 21, the far boot follows by 32, and the head is on the new side from 25 and stays. I found no frame where head and body point apart, and the swing back after arrival is gone. Look behind now ends in a three-quarter face over an opened chest with the far heel lifted, not a flat backwards profile.

## What is still weak

1. Turn around 18 to 22: the boots crowd each other at the front view, and the slung weapon is hidden behind the body for about four frames before it shows on the other side.
2. Look behind reads as a look over the shoulder toward the viewer more than straight behind; at 12 px the shoulders carry it, not the gaze.
3. Peak speed at a join rose from 1.28 to 1.45 times the faster move (limit 1.5). Within the limit, close to it.
4. Carried over from [FIX-2's review](REVIEW-FIX-2.md), untouched by design: leaving the ladder, the walk's passing leg, an armed idle habit.

## Lesson kept

A check has to measure the picture. FIX-2's neck check measured the skeleton and passed while the drawing was wrong; the planner's review of FIX-2 missed it as well. Rule 3 now says so, and the builder's check reads the drawing calls.

## Next

[ART.A2](../ART.A2/NOTE.md): the veteran drawn on this motion.

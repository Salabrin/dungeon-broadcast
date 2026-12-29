# ART.A1 FIX-1: planner's review

Builder branch `stage/art.a1-motion` at `0289b55`. Reviewed 2026-12-29. Built, not accepted: the director's verdict is pending.

## What was checked

- **Scope.** Only `art/anim/` and the results section of the fix brief changed. Nothing under `src/`.
- **The script.** `node art/anim/measure.mjs` rerun here: exit 0, 0 failures in 98,112 joint-limit checks; figures as the builder reported (swing peaks at frames 47, 49, 50, 52; release to contact four frames; recovery 82 of 156; no clothing in any move's data; 0 joint displacement with the coat off across 46,064 comparisons).
- **The page.** Read in full: one self-contained file, no network. Opened from disk in Chromium with every move and every switch pressed: no network requests.
- **Frames.** Twelve frames of every move, sixteen round the blow, ten round the head turn, and four moves with the coat off, read as stills (`/mnt/project-files/art-anim/a1-fix1/`). The planner cannot watch motion at speed; timing and feel are the director's to judge.

## What is better

He is now recognisably the veteran: stoop, hair, long nose, hands in pockets. Every move has holds and a point of view. The swing winds up on one leg, lunges, smears, sticks for five frames and takes half the move to recover. The coat hangs from the shoulders and is a separate layer; every move still reads with it off.

## Findings

1. **A page error.** Before / After together with Bones throws `TypeError: b is not iterable` on every frame and the large view stops drawing. Cause: the new skeleton's hip-to-belt link is drawn on the old figure, which has no belt joint (`bench.html` line 851). A defect under the working agreement.
2. **The head turn has two bald frames.** At frames 29 to 30 and 71 to 72 the in-between head shape has no hair, so the hair blinks off and on.
3. **The walk is crouched.** Knees stay bent all the way through and the legs cross at frames 30 to 35 and near 78. The approved model sheet stands on nearly straight legs. From stills it reads closer to creeping than to a weary lope.
4. **The swing is one-handed.** The far hand never leaves its pocket. In character, but the director asked for more body in the swing; his call.
5. **The run's hold is an air pose.** The run meets the hold check by freezing the airborne pose (the builder notes he floats at twice walking pace). Three times walking pace is the builder's default.
6. **The climb is still the weakest**, as the builder says: the poses barely differ through the cycle.

## Open with the director

His verdict on the motion; which run pace looks right (a game decision for the main thread); whether the swing stays one-handed.

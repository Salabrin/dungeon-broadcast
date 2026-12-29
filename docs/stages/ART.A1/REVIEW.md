# ART.A1 review (planner, 2026-12-29)

Built by Codex on `stage/art.a1-motion` at `77c1f6d`. **Built, not accepted.** The director judges the motion on the bench: https://claude.ai/artifact/W1ArYaatL7VxRZhdKHFoGY (the same `art/anim/bench.html`, unchanged).

## What was checked, and how

- **Scope**: the branch adds only `art/anim/` (bench, `measure.mjs`, `sheets.mjs`, seven contact sheets) and its results in the stage note. Nothing under `src/`, no shared documents, no dependency.
- **The page**: opened from disk in Chromium. No console error, no network request. Read in full before it was put on a link.
- **Measurements**: `node art/anim/measure.mjs` run again, exit 0, same figures as reported: no joint outside its limits in 50,064 checks, every loop closes, the run has 10 airborne frames of 48, the walk none, the climb never has fewer than two holds. Foot slide is zero by construction: a planted foot is fixed in floor space and the leg is solved to reach it. That is the right way to build it, so the number proves the build, not a lucky result.
- **By eye**: twelve evenly spaced frames of each move captured from the bench and read (`/mnt/project-files/art-anim/a1/grid-*.png`). The planner cannot watch motion at speed; this judges poses, not timing.

## What the planner saw

- **Walk**: contact, passing and push-off poses are all there, arms oppose the legs, the coat trails. Reads as a tired shuffle. The strongest move.
- **Swing**: clear wind-up, a real lunge with the weight going forward, follow-through and recovery. Strong.
- **Flinch**: sharp duck with the arms up, slower return. Reads.
- **Climb**: opposite hand and foot, always on the rungs. Plausible, a little mechanical.
- **Run**: the body leans like a sprint but the stride is short. See the pace point below.
- **Head turn**: he does look behind him, and the shoulders follow. The three head shapes swap visibly.
- **Idle**: almost still.

## Findings for a fix round

1. **His stance is not the model sheet's.** The mannequin stands and walks with bent knees and a forward lean from the hips. The approved model sheet has straight legs and a stoop in the upper back and neck. The mannequin was measured from the round 5 action poses, before the model sheet existed.
2. **The run is a jog.** The game walks at one step a second, which for his height is about half a body length a second, a slow walk. Twice that, the planner's assumption, is still slower than a brisk walk, so the pose says sprint while the floor says jog. Either the run needs to be three to four times the walking pace, or the pose should be a jog. The pace is a game decision.
3. **Head turn pops** at the shape swaps (Codex: frames 20, 30, 68, 80). Needs in-between shapes or a faster turn through the swap.
4. **Idle is nearly static**, and at 12 pixels nothing moves at all.
5. **Climb**: hands overlap (frames 14 to 19, 44 to 49) and the feet move mechanically.
6. Smaller, from Codex's own notes: the far shin vanishes behind the near leg in the walk (20 to 23), the run's landing is abrupt (22 to 24), the rear leg merges with the coat in the swing (47 to 53).

## Next

The director watches the bench and says whether the motion is convincing enough to carry his art, needs a fix round, or is not convincing at all (then the paid video route). ART.A2 stays held until then.

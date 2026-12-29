# ART.A2 FIX-4, the planner's review

Built by Codex on `stage/art.a2-drawn` at `763ad40`. Brief: [FIX-4](FIX-4.md). Rules: [DRAWING-RULES](DRAWING-RULES.md). The director's twelve notes on FIX-3: [PLAY-FIX-3](PLAY-FIX-3.md). Not yet seen by the director; nothing here is his verdict. Codex's own answer is "No, the veteran still doesn't hold up in every frame", and this review agrees.

## What was checked, and how

- **Scope.** The work commit touches `art/anim/` and the stage note only. One new source picture (`source/f4-palms.png`).
- **Joint check.** `node measure.mjs` exit 0: 176,232 checks, 0 failures.
- **The bench page.** No network, storage or script loading. The code changes since FIX-3 read in full. All 35 changed or new embedded pictures decoded and looked at. 600 random control presses including the new Put-away weapon menu: 0 errors, 0 network requests.
- **The twelve note strips**, FIX-3 above FIX-4, all read at full size.
- **Codex's 3× part crops**, coat off: far hand Swing F36–82 (every 2nd) and Climb F0–69 (every 3rd); near hand Draw F8–31 and Stow F26–49 (every frame); head Swing F44–59 (every frame); hips Swing F30–90 (every 4th); feet Walk (every 6th), Run (every 3rd), Flinch F10–70 (every 4th).
- **Turn around**, every frame, whole figure at 2×. **The carry**, five weapon kinds in six poses.
- **Not read:** anything with the coat on; Idle; armed versions; Climb feet and hips; Walk and Flinch hips; Swing near hand; Sequence beyond strips 8 and 9; Look behind beyond the six frames in strip 2. Not rerun: Codex's audit counts.

## His twelve notes

| # | His note | Now |
| --- | --- | --- |
| 1 | Face hidden in Draw and Stow | Not an issue, his decision. The face avoidance is removed. |
| 2 | Turning: shoulder, holster, legs, head on neck | Mended in the frames read. Torso, hips and legs are one body; the carrier turns with him. The neck reads long at Look behind F45 and F64. |
| 3 | Hand clips into the sleeve | Mended. |
| 4 | Far hand shows its back in the swing | Mended: a palm-side fist. See "new" below for the skin. |
| 5 | Second face at the swing's peak | Mended. None in Swing F44–59. |
| 6 | Shoe smears at the back | Mended in Walk F80–86. |
| 7 | Flinch centre of gravity | Better. The rear foot now steps back under him. Codex's check still flags F16 and F55–63. |
| 8 | Back of the hand at the ladder start | Mended: the palm shows. |
| 9 | Hand laid on the rung, then snaps | **Not mended.** The open hand now waits behind the rung and becomes a hook in one frame (Sequence F1429 to F1430). The same swap happens on the stick: Draw F20 to F21, Stow F35 to F36. |
| 10 | Turn around: sockets, lower body, holster, the jump | Sockets, lower body and holster mended. **The jump is not.** The turn now goes side, three-quarter, front, three-quarter, side, but each change is a whole-body swap in one frame; the worst are F13 to F14 and F26 to F27 (upright to hunched). |
| 11 | Vest against the legs | Order mended. A ragged cut edge of the seat still shows behind the vest (Swing F34–70, Draw F11–16); the hips picture itself has a ragged left edge. |
| 12 | Feet not pointing where the legs walk | Better in Walk, where planted boots lie flat. Still off in Run and the turn. Codex counts 2,086 failing variants, down from 3,870. |

## New or still there

- **The palm pictures are another hand.** They are darker and far more lined than the approved hands, so the far hand changes skin when it turns over (Climb F30 against F42).
- **Run F18–21 and F39–42:** a square brown stub sticks out behind the thigh.
- **Turn around F14 and F24–26:** a square tan patch at the hip and a dark notch between the legs.
- **Purple fringe** on the fingertips of the open hand (there since FIX-3).
- **The walk lost its heel lift:** boots stay flat through the push-off. The planner's eye, not a rule yet.
- **The carry, to confirm:** in the front view the handle rises over the shoulder opposite the hand that draws. The planner's reading.

## The carry

The director's choice works as built. Stick, sword, staff, bow and shield all lie against his back from the one chest anchor, in the side, three-quarter and front views, with no level strap and no cup. The four other weapons are plain stand-in shapes.

## The pattern

Four rounds have mended what was named each time. What remains is one family: **one picture replaced by another in a single frame** (hand shapes, body views). Rule 12 names it; the build has no in-between pictures to obey it with.

## Proposed for FIX-5 (assumed, his choice)

1. **Hands change shape through an in-between.** A half-closed hand picture for each side, and the closing spread over three or more frames, on the rung and on the stick.
2. **Palm pictures redrawn** from the approved hands, same skin and line.
3. **Turn around.** Either a flip with the head leading (it fits the rules, where she turns in one tick, and removes four swaps), or in-between body pictures for the drawn turn. His choice.
4. **Cut residue:** the hips edge, the run stub, the hip patch, the purple fringe.
5. **Feet:** heel lift back in the walk; Run and the turn.

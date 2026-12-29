# ART.A2 FIX-3: hands, depth, loose things that swing

**For the builder, in the EXISTING ART.A2 conversation.** Branch `stage/art.a2-drawn`, on top of `8f46005`. Merge `claude/project-thread-yin6js` first: it carries this brief, the sharpened [DRAWING-RULES](DRAWING-RULES.md) (now twelve of the director's) and [PLAY-FIX-2](PLAY-FIX-2.md).

## Why

FIX-2 rebuilt the figure and the profile now matches the approved man. The director still found thirteen faults, "Still loads of layering, angles, clipping issues", mostly where the figure does something: grips, swings, stows, climbs, turns. He decided two things: no pockets for now, and loose things move by physics.

**Fun question:** with hands that follow what they hold, a depth order that puts the near arm in front of the head, and a coat, hair and stick that swing with weight, does the side-view veteran hold up in every frame of every move?

## Narrower on purpose

- **Side view only.** The turned views are not worked on this round. The director is choosing between the drawn turn and a plain flip; build the flip so he can compare (Step 6).
- **No pockets.** His words: "Might be better to not have pockets and that type of interaction with it for now". Arms free is the rest and walk pose. Remove the hand-in-pocket pose, the moving pocket edge and the Pocketed switch. If a pocket shows at all it is painted on the coat picture and never touched (rule 10).

## Scope, in this order

### Step 0. Checks first, and they must fail on FIX-2

Extend `drawn.mjs`. Each new check must fail on `8f46005` at the places the director marked before anything is mended; report FIX-2 counts beside FIX-3 counts. Numbers are the planner's first guess.

| Rule | Check on the drawn picture |
| --- | --- |
| 5 hand and held thing | In every frame with something in a hand, the hand picture's grip axis lies within 5 degrees of the held thing's axis (stick, rung), and the stick passes between palm and fingers (rule 4). |
| 5 wrist | The angle between the hand picture and its forearm stays inside a wrist's range (60 degrees bend, 25 degrees sideways) in every frame; where the pose asks for more, the elbow gives, not the wrist. |
| 3 near and far | The near arm, its hand and what it holds own their pixels wherever they overlap the head or hair; the far arm never does. The near boot owns its pixels where the boots overlap. |
| 11 no passing through | No coat pixel over the face; no head or neck pixel outside the collar's opening below the jaw line; the coat's back panel owns no pixel over a leg that is in front of it, and no leg owns pixels over a coat panel that is in front of it. |
| 10 details stay put | Every painted detail (button, buckle, strap end) keeps its place on its own part's picture in every frame. |
| 12 nothing jumps | No part moves against its parent by more than 6 px, turns by more than 20 degrees, or changes picture or depth while overlapping, between two frames, except swaps named in `rig.json`. |
| 7 weight | With physics on, each loose thing swings past its rest angle and settles after a stop (at least one overshoot, at rest within 40 frames), and its loop closes within 1 px in Walk and Run. |

### Step 1. Hands that hold

In `rig.json` give each grip (stick, rung, open) its hand picture, the axis of the held thing in that picture, which side shows (knuckles or palm), and the wrist's limits. The hand's angle comes from the held thing; the forearm follows within the wrist's range. Swing: the hand turns with the stick through the whole arc. Climb: fingers hook over the rung from above, the rung between fingers and palm. Redraw a hand picture where the present one cannot face the right way; a mirrored fist is not a hand seen from the other side.

### Step 2. Near in front, far behind

In the side view the near arm chain (upper arm, forearm, hand, held stick) is in front of the head and hair in every frame; the far arm chain is behind head and body. This holds through the Swing wind-up, Draw and Stow. If that hides his face for more than a frame or two (planner's rule P5), change the arm's path a little, list the change, and rerun the A1 checks. The near boot is in front of the far boot always.

### Step 3. Coat and collar

The coat's back panel is part of the bending coat, not a fixed picture: it swings with the legs and the physics of Step 4 and never cuts through a leg. The head and neck come out of the collar: collar back behind the neck, lapels in front, and the collar rides with the chest when he leans or tips his head.

### Step 4. Loose things move by physics

His words: "I'm wondering if we can introduce physics based movements on it"; "also applies to the coat"; "And hair". Replace the speed formula in `hang()` with a small simulation: each loose thing (stick in its holder, holder on its strap, coat front and back panels, coat hem, hair mass and the loose lock) is a damped pendulum or short chain hung from its anchor, with gravity, drag and limits, stepped once per frame from the anchor's own motion. It must replay exactly: fixed step, no clock, no random; a looped move is run until it settles and the settled cycle is used. A **Physics** switch in the bench compares it with FIX-2's formula.

The holder: redraw it as a strap worn across the chest and over the shoulder, visible on coat and waistcoat, with the stick hanging through a loop behind the near shoulder. No strap line running into the collar. The stick hangs by its weight and knocks gently as he walks.

### Step 5. Smaller carried faults

Walk F82 boots; the coat-off seat too round; Draw and Stow hand-over hidden behind the hair; the far hand at the front of the hip, Sequence F234 to F240.

### Step 6. The flip

Add a bench switch **Turn: drawn / flip**. Flip mirrors the side-view figure on one frame at the midpoint of Turn around (head leading by a few frames is welcome if it costs little). Leave the drawn turn as it is.

### Step 7. Rule 9, in full

Sheets in `art/anim/sheets/fix3/` at three times bench size, **every frame**, coat on and off: head and shoulders, near hand, far hand, hips, feet, for all ten moves and the Sequence. Step through them yourself and list what your eye catches that the script does not. The planner will read every one before the director is asked to look.

## Out of scope

Turned views (beyond the flip), pockets, `src/`, other characters, weapon sets, the drawn-frames way, Spine or any other tool, paid or keyed services, motion changes beyond Step 2's exception. At most **eight generations**; say what each was for.

## Checks

- Step 0's table at zero failing frames in the side view, with FIX-2's counts beside. All FIX-2 audit rules still at zero in the side view.
- `measure.mjs` passes; the switch matrix with the new switches passes; reassembly 12% or better.
- `git diff --stat` shows only `art/anim/` and `docs/stages/ART.A2/`. Logs go to `artifacts/`.

## Report

One commit with the play-ready bench; the table of rules against moves with FIX-2 and FIX-3 counts; each of the thirteen notes with the frame to look at; every motion change; generations used; what your own every-frame pass still caught; what is still wrong.

## Assumed by the planner (not decided by the director)

Every number. Side view only this round. The strap across the chest. That a pendulum per loose thing in the bench's own player is enough (no Spine). That near-arm-in-front is the right reading of "head over arm" and "head layered over hand". Planner's rules P1 to P5.

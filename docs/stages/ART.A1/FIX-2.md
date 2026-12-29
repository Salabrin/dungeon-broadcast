# ART.A1 FIX-2: balance, shared turns, a weapon that exists, and moves that join up

Same builder conversation, same branch `stage/art.a1-motion`. Code only, inside `art/anim/`. Nothing under `src/`.

## What Gilad said after watching FIX-1 (his words, 2026-12-29)

- "In swing the thing he swings appears and disappears, what's the plan there?"
- "In head turn, shouldn't he turn more of his body? The way he does it seems like it'd break his neck"
- "Just want to make sure the look on his face is a standin, what we're aiming for is more weary and tired than grumpy and angry"
- "The way the hair moves looks completly off in some of these (climb for instance), is that an issue for now?"
- "In flinch both his feet are rooted in place which looks odd, his center of gravity looks completely off"
- "I want to see some transitions between animation states to see how we handle that"
- "I'm giving specific notes on specific states but I want to make sure as part of the process we make these instructions more generic so we apply them evenly, for instance the note on the center of gravity and rooted feet - that should be something we keep track of in general"

## Part A: the standing rules

Read [MOTION-RULES.md](MOTION-RULES.md). Apply **every rule to every move**, not only to the move a note named. Report a table of rule against move.

New script checks that make the rules measurable:

- **Balance (rule 2).** Estimate the centre of mass from the joints with standard body-segment mass shares (state the shares in the script). In every hold of six frames or more, its floor position lies between the heel of the rearmost and the toe of the foremost foot that is on the ground. Outside holds it may leave that span only if a foot lands beyond it within 12 frames. On the ladder, it stays within reach of the holds.
- **Shared turn (rule 3).** Neck turn never exceeds 60 degrees. Whatever a look needs beyond that comes from chest, hips and a foot, starting in that order.
- **Continuity (rule 6).** Every prop is fully drawn on every frame, attached either to a hand or to its carry point. No fades.
- **Loose things (rule 7).** After 12 still frames, hair and coat are at their rest hang. Their lag is opposite to the body's change of speed and bounded.
- **The page.** No console error with any pair of switches. FIX-1 threw `TypeError: b is not iterable` with Before / After and Bones together (`bench.html` line 851: the belt link drawn on the old figure).

## Part B: fixes to the moves

1. **The weapon exists, and stays out in combat** (the director, 2026-12-29: "He should keep the weapon out during combat, what you're describing is an additional animation state - taking out weapon, putting back weapon, not part of 'swing'").
   - Two stances. **Unarmed**: hands in pockets, the weapon slung on his back as a worn layer. **Armed**: the near hand holds it low, the far hand stays in its pocket.
   - **Draw** and **Stow** are their own states, played once when combat starts and ends. They are not part of the swing.
   - **Swing** begins and ends in the armed stance with the weapon already in his hand. It contains no drawing and no putting away. Two swings in a row never pass through unarmed.
   - Armed versions of idle, walk, run and flinch keep the weapon in his hand. They are the same body moves with the near arm carrying; do not author them twice.
   - An **Armed** switch on the bench. In the blow the far arm leaves the pocket as a counterweight and goes back during the recovery.
2. **Head turn becomes a look behind.** Eyes and head to the neck's limit, then shoulders, then hips, then the far foot pivots; back the same way, slower. No in-between head shape without hair (frames 29 to 30 and 71 to 72 were bald).
3. **The face.** Still a stand-in; the real face comes with the art. Make the stand-in weary: heavy lids, level brows, flat mouth. No scowl in any move; effort in the swing, not rage.
4. **Hair.** Gravity first. It hangs, lifts a little when he drops, trails when he speeds up, settles. On the ladder it never streams sideways.
5. **Flinch.** He steps back: one foot leaves the ground and catches him, hips stay over the feet, then the embarrassed recovery brings the foot back.
6. **Walk.** Straighter legs, as on the model sheet; the stoop lives in the upper back and neck. The legs must not merge into one shape (frames 30 to 35 and near 78).
7. **Run.** The air pose must not freeze; arms, coat and trailing leg keep moving through the flight.
8. **Climb.** The builder's and planner's weakest move. Give the pulls different poses: reach, hang, haul, rest.

## Part C: moves that join up

Standard practice in skeleton animation is a short crossfade by default and authored transition moves where a crossfade cannot work. Build both.

- **Default join:** a crossfade of 8 frames, with per-pair overrides. During a join a foot that is on the ground stays where it is, and the balance rule holds.
- **Authored joins:** start walking, stop, walk to run and back, draw, stow, onto and off the ladder, turn around to face the other way, and flinch from anything (it must begin within 2 frames).
- **On the bench:** a **Sequence** view that plays one continuous scene: idle, start walking, walk, run, stop, look behind, draw, armed idle, swing, swing again, stow, walk, flinch in mid-step, recover, onto the ladder, climb, off, turn around, walk away. Also make every move button work as an interrupt: pressing a move while another plays goes there from the current frame.
- **Checks:** across every join, no joint moves faster than one and a half times its top speed inside either move; a grounded foot slides at most 0.02 steps; the floor's speed and the feet agree throughout.

Before / After now compares FIX-1 with FIX-2. The original body from `77c1f6d` can go.

## Kept in mind, not built now

The director, 2026-12-29: "this is single handed swing for single handed weapon, but we'll have two handed swing for two handed weapons, or single handed plus shield, etc. Not sure if worth addressing now but just to keep in mind". So this swing is the one-handed set. Later sets (two-handed, one hand and shield) will each bring their own armed stance, draw, stow and attacks, on the same legs and trunk. Do not build them now. Keep what belongs to the weapon (the carrying arm, draw, stow, swing) apart from what belongs to the body (idle, walk, run, climb, flinch, look), so a second set can be added without touching the body moves.

## Out of scope

Painted art, anything under `src/`, game integration, new dependencies, paid tools, shared documents, a pull request.

## Assumed by the planner (say if any is wrong)

1. Out of combat he carries the weapon on his back. Where it sits is undecided. That it stays out during combat is the director's decision, not an assumption.
2. Turning to face the other way is an authored move, not an instant mirror flip.
3. The numbers: neck 60 degrees, 8-frame default join, 12 frames to catch balance, 0.02 steps of slide.
4. Still open with the director and unchanged here: run pace stays at three times walking; the swing stays one-handed except for the counterweight arm.

## Results

(the builder appends: the rule-against-move table, the new checks' figures, what it saw in the Sequence view, what still looks wrong)

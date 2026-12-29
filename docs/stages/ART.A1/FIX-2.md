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

**Built at `c9fecd5`. Director review pending.** Open [bench.html](../../../art/anim/bench.html) directly from disk. Sequence runs once at 60 Hz and stops after the walk away. Space pauses or resumes, arrows step and the amber marks jump to actions or transitions. A move button interrupts playback. While paused it goes straight to frame 0 for inspection. Try Armed during Walk, interrupt with Swing twice, then Stow. Before / After shows FIX-1 on the left. Where FIX-1 had no corresponding move, the comparison shows its idle.

### What I saw

In the [sequence](../../../art/anim/sheets/sequence.png) at 3× run pace with Effects on, Draw starts at 571 and the near hand takes the stick at 592. He keeps it through the low armed idle, two impacts at 808 and 971 and the entire gap between them. Stow starts at 1082 and the stick goes back to the sling at 1118. The post stays where he hit it. His interrupted step at 1298 reads as a surprise. At 1387 he reaches for the ladder. He steps off at 1610, turns at 1653 and walks back the other way. I find the catching step and both hits more convincing than the ladder exit.

### Standing rules by move

P is my pass, F is a weak read by eye. A dash means there is no deliberate turn for rule 3 or no power stroke for the counterweight test in rule 4. The neck limit and the joint checks still apply everywhere. Rule 8 covers the tested joins below. Idle, Walk, Run and Flinch include both stances.

| Move | 1 Weary | 2 Balance | 3 Turn | 4 Power | 5 Timing | 6 Continuity | 7 Layers | 8 Joins | 9 Build | 10 At 12 px |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [Idle](../../../art/anim/sheets/idle.png) | P | P | – | – | P | P | P | P | P | P |
| [Walk](../../../art/anim/sheets/walk.png) | P | P | – | – | P | P | P | P | P | P |
| [Run](../../../art/anim/sheets/run.png) | P | P | – | – | P | P | P | P | P | P |
| [Climb](../../../art/anim/sheets/climb.png) | P | P | – | P | P | P | P | P | P | P |
| [Look behind](../../../art/anim/sheets/turn.png) | P | P | P | – | P | P | P | P | P | F |
| [Draw](../../../art/anim/sheets/draw.png) | P | P | – | – | P | P | P | P | P | F |
| [Swing](../../../art/anim/sheets/swing.png) | P | P | – | P | P | P | P | P | P | P |
| [Stow](../../../art/anim/sheets/stow.png) | P | P | – | – | P | P | P | P | P | F |
| [Flinch](../../../art/anim/sheets/flinch.png) | P | P | – | – | P | P | P | P | P | P |
| [Turn around](../../../art/anim/sheets/pivot.png) | P | P | P | – | P | P | P | P | P | P |

### Checks

Run `node art/anim/measure.mjs` for geometry and `node art/anim/sheets.mjs` for offline Chrome using the existing Puppeteer dependency. The first script with `--browser` runs both.

- The weapon stayed attached in all 19,188 samples, with 6,195 in hand and 12,993 on the sling. Each Sequence changed hands exactly twice between sling and palm. Draw takes 54 frames and transfers at local frame 21. Stow takes 60 and transfers at 36. The two ends of Swing match armed idle at every joint. His free hand swings out against the blow, then returns to its pocket.
- [Armed idle](../../../art/anim/sheets/armed-idle.png), [walk](../../../art/anim/sheets/armed-walk.png), [run](../../../art/anim/sheets/armed-run.png) and [flinch](../../../art/anim/sheets/armed-flinch.png) use the same body as their unarmed versions. The script compared each frame outside the near elbow, wrist, grip and stick. There was no difference.
- Zero failures in 181,608 joint limit checks at 240 samples per second. Loop endpoints, bone length error and planted foot slide all measured zero. The standing height remains 1.95 steps. Walk had no flight and dropped 0.037904 and 0.006393 steps at the hips. Run had 10/48 airborne frames at [2×](../../../art/anim/sheets/run2.png), 14/44 at 3× and 14/40 at [4×](../../../art/anim/sheets/run4.png). Both ankles, the near grip and the hem kept moving in flight.
- The balance estimate uses [Dempster segment shares](https://holmeslab.ca/csb-scb/Archives/dempster.pdf) listed in the script, with no equipment mass. There were 14,800 samples over the supporting feet and 1,752 caught within 12 frames, the longest taking all 12. No unsupported hold. All 2,636 ladder samples stayed within reach. Climb covered six rungs in 180 frames, always with at least two opposing contacts. Near and far hands held for 125 and 128 frames, feet for 125 and 121. Minimum hand separation was 35.997 rig units.
- In Look behind, eyes, neck, chest, hips and heel started at frames 13, 19, 26, 34 and 41. Peak neck turn was 59°. Swing peaked in order at hips 47, chest 49, arm 50 and stick 52. Release to impact took four frames. Contact lasted five frames with Effects or one without. Recovery took 82 of 156 frames, or 82 of 152 without Effects. Only the stick stretched, up to 12% on flagged frames 50–51.
- No clothing references in move data. Switching the coat off changed none of 60,536 points across 2,162 paired frames. Maximum hair offsets were 13.993 horizontal and 12.077 vertical rig units. Panel lag peaked at 24.641°. All 21 rest checks settled after 12 still frames.
- The six Sequence variants cover all run speeds with Effects on and off. The interrupt test covers all 100 ordered move pairs from one chosen frame per source, including impact and a mid-step. Across 306 joins and 5,450 samples, maximum planted slide was 0 steps and peak joint speed was 1.277726× the faster of the two moves for that joint, measured on the rig before projection. All ten flinch interrupts reacted in one frame. This does not exhaust every possible frame or series of clicks.
- Offline Chrome 159 passed all 28 switch pairs, including Before / After with Bones, plus rapid interrupts and the combat controls. No console errors or network requests. The final live run observed 1,844 of 1,845 frame indices and captured 99 for the Sequence sheet. Separate passes stepped 1,706 frames across 16 move sheets at 360, 60 and 12 px. At 12 px, idle frames 0 and 110 differed on 18/48 occupied pixels with the coat and 18/42 without.

### Judgment and remaining work

- Swing 48–73 has weight even without the hit pause. The knee lift, counterweight and extra step sell it. Flinch catches him at 26 and the embarrassed pause at 53–71 gives him character. Armed idle loses the scratch at 138–166 and feels quieter.
- Walk has more daylight at the knees, though the legs still crowd each other at 34 and 81 at 12 px. I prefer 3×. The compressed pose at 0–5 can hitch at 4×. Climb now has a high reach at 25, hang at 55, haul at 78 and rest at 87–94. Shoulder and rail still crowd each other at 75–80. Leaving the ladder at Sequence 1610–1652 looks like a stiff backward step.
- Look behind reads through the shoulders at 360 px. At 12 px I lose the direction of his gaze during 57–75. The forearm crosses the face during Draw 13–16 and 29–32 and Stow 23–28. At 12 px the handoff is hard to follow. In Turn around 32–40 the boots go thin and the shoulder hides much of the slung stick.
- I chose a high sling behind the near shoulder, a low one-handed carry, a slower reverse reach for Stow and a turn through the front. The weapon set owns carry, exchange and attack. Climbing frees both hands. The default run stays at 3×. The face is a weary stand-in. Director judgment on feel and small-size readability is open. No painted art, other weapon sets or game integration in this round.

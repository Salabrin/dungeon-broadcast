# ART.A1 fix round 1: the mannequin gets a character

For the existing ART.A1 builder conversation, same branch `stage/art.a1-motion`. Code only, everything under `art/anim/`. Nothing under `src/` changes.

## What Gilad said after watching the bench (his words, 2026-12-29)

- "the animation itself very much lacks character and satisfaction. I want more body involved in the swing, for it to look more realistic but also more cartoony and powerful. I'm wondering if we can look at actual references, both from games, movies, animes, cartoons, etc. and find sequences we can get inspiration from to get something with more character."
- "The swing is just an example, I feel that way for all the cycles, they look very generic and lacking in satisfaction"
- "what's with the cape thing? It comes out of his lower back, why is that?"
- On the planner's review notes (stance, run, head turn, idle, climb): "I agree with your notes as well".

## The planner's reading

The research, with sources and a list of reference sequences: https://claude.ai/artifact/PiyRnNG9xPQsjNamsRwE72 . The first brief asked for correct motion and got it. It never asked for character. Read against how animators work, the mannequin:

- glides between poses on smooth curves and never holds one;
- uses moderate poses, never pushed;
- moves the whole body at once, not in sequence;
- spends a third of a second on the blow of the swing, eased in and out, where a studied game attack spends about three frames on the strike and more than half the move on the recovery;
- has nothing that reacts to a hit.

## Who he is when he moves (the planner's proposal; the director may change it)

**He has done all of this before and would rather not do it again.**

1. Least effort, then sudden competence. He slouches until the last moment, does the thing fast and exactly, and slouches again.
2. Hands in his pockets, as in every view of his approved model sheet (`art/concept/round6/source/u1-v4.png` on `stage/art.c1-concept`). One hand comes out when the job needs it and goes back after.
3. Everything hangs and arrives late: shoulders, arms, head, hair and coat follow the legs a beat behind.
4. He is not symmetrical: one shoulder lower, one step heavier.

## How to animate it (applies to every move)

- **Pose to pose, with holds.** Fewer, stronger key poses. Hold a pose, then snap to the next in a few frames, overshoot a little and settle. Do not let one curve run evenly through every key.
- **Push the poses** past what a real body would do: a clear line of action through the whole figure, and a sharp change of that line between wind-up and strike.
- **Lead and follow.** A move starts at the feet and hips; chest, shoulder, arm, hand and weapon follow in that order, each a few frames late. The head, hair and coat drag behind and arrive last.
- **Stretch on the fastest frames.** A limb or the weapon may stretch up to 15 percent, and a smear shape may replace the weapon, for one to three frames. Bone lengths are exact on every other frame.
- **Breathe.** Stillness before and after a burst.

## Scope

1. **Stance and build**, measured again from the approved model sheet: straight legs, the stoop in the upper back and neck, hands in pockets as the default arm pose.
2. **The coat as a coat**: hung from the shoulders, covering the torso, with separate front and back panels below the waist that swing late. No tail growing from the lower back. Add a mop of hair that lags the head.
   **The coat is worn, not part of him** (the director, 2026-12-29: "because we have equipment in the game and we swap out what the character is wearing shouldn't the animation for the equipment be separate from the base animations?"). So:
   - No move's key table holds a coat value. The coat and anything else worn is a separate layer that hangs from named points on the skeleton (shoulders, hips) and moves only because the body moves, by the same lag-and-settle code for every move.
   - A **Coat on / Coat off** switch on the bench. Every move must read and keep its character with the coat off. Where a direction below mentions the coat, that is what the layer should end up doing, not something to key.
   - Hair belongs to the body and stays on in both.
   - Hands in pockets with the coat off means trouser pockets; the arm pose is the same.
   - The script checks that no move's key data mentions the coat, and that with the coat off every body joint is in the same place, frame for frame, as with it on.
3. **All seven moves rebuilt**:
   - *Idle*: weight on one leg; every few seconds a long breath lifts the shoulders and drops them like a sigh; he shifts to the other leg; now and then a hand comes out to scratch his jaw. The shift must be visible at 12 pixels.
   - *Walk*: hands in pockets, head leading and low, long loping steps; each shoe lands heel first, the body drops into the step and stays down a few frames before rising; one step heavier than the other; coat and hair trail.
   - *Run*: he hates it. Long reaching strides with real air time, one hand out, coat streaming. A switch shows it at two, three and four times the walking pace.
   - *Climb*: he hauls himself: pull, the body swings to that side, the feet follow late; a short rest every few rungs; the coat hangs straight down.
   - *Swing*: a lazy one-handed wind-up, held. Then hips, chest, arm, weapon in that order; the blow from release to contact in two to four frames, with a smear; a freeze of four to six frames on contact; the weapon carries him a step past; the recovery is at least half the move and ends with the hand back in the pocket. A post stands in for a target and shakes when hit.
   - *Flinch*: the head snaps back first, shoulders next, coat and hair last; held; then a slow, slightly embarrassed recovery.
   - *Head turn*: slow to start; the head snaps through the middle shape in two frames, overshoots and settles; the shoulders barely follow.
4. **The bench**: a **Before / After** switch that plays the first version of each move beside the new one; a **Smooth / On twos** switch (the same poses shown every frame, or held for two frames at a time); an **Effects** switch for the smear, freeze and shake, so the bare motion can be judged alone.
5. **Checks by the script**, added to the existing ones, all of which still pass:
   - in the swing, the peak turning speed comes in order: hips, then chest, then upper arm, then weapon;
   - release to contact takes four frames or fewer; the recovery is at least half the move;
   - every move has at least one hold of six frames or more where the main joints move less than one degree;
   - bone lengths are exact except on frames flagged as stretch, and never more than 15 percent off;
   - in the walk, the two steps differ measurably;
   - in the idle at 12 pixels, at least a tenth of his pixels change between the two weight shifts.

## Out of scope

Painted art, generated pictures, anything in `src/`, the shared documents, new dependencies, more moves, a pull request.

## Checks

Open the bench in a real browser and watch every move at all three sizes, with each switch both ways. Remake the contact sheets. Run the script and report its numbers. `npm run docs:check`. Say plainly which moves now have character and which are still flat, with frame numbers.

## Assumed by the planner (say if any is wrong)

1. The character sentence and its four rules above. They are a proposal, taken from what the director approved (the veteran, his model sheet, dark and also funny).
2. Frame counts in this note are starting points from published breakdowns of game attacks. Tune them by eye.
3. This game is watched, not steered move by move, so long wind-ups and recoveries are allowed.
4. Neither the planner nor the builder can watch video. The motion is authored from these rules, not copied from a clip.

## Results

**Built and checked at `f368422`. Director review pending.** I think the swing and flinch sell the veteran best. I would judge the catching step after the hit, the run pace and the climb at room size before proceeding to ART.A2.

Open [bench.html](../../../art/anim/bench.html) from disk at 100% zoom. It starts on Swing. Try Before / After, then turn off Effects and Coat to judge the weight transfer alone. Space pauses, arrows step, amber diamonds jump to keys. On twos repeats each even frame, including the floor. Both versions use the same elapsed time and loop independently. The run selector changes After only.

### What I saw

Frame numbers start at 0 with Effects on. Each linked strip has every frame, with the large view reduced above the 60 and 12 px views. A hold is the longest span where each of the 21 joint angles varies by less than 1°.

| Move and sheet | Frames | Hold | My read |
| --- | ---: | ---: | --- |
| [Swing](../../../art/anim/sheets/swing.png) | 156 | 10 | The raised knee at 40–45, lunge at 48–52 and extra step to catch himself at 57–73 work even with both switches off. The forearm crowds the face at 35–45. |
| [Flinch](../../../art/anim/sheets/flinch.png) | 96 | 13 | His head recoils at 12–15 before the shoulders and hand at 16–22. Looking down at 53–71 makes him look embarrassed. |
| [Idle](../../../art/anim/sheets/idle.png) | 240 | 25 | The sigh at 51–72 and change of leg at 77–99 feel weary. The jaw scratch at 138–166 almost disappears at 12 px. |
| [Walk](../../../art/anim/sheets/walk.png) | 96 | 9 | He sinks into the first heel plant and stays there at 8–16. The lighter second step at 50–58 and hands in pockets give him a loping gait. The shins merge at 30–35. |
| Run [2×](../../../art/anim/sheets/run2.png), [3×](../../../art/anim/sheets/run.png), [4×](../../../art/anim/sheets/run4.png) | 60 / 44 / 36 | 9 / 7 / 6 | I prefer 3×. The one free arm and long reach at 14–20 make him look like he resents the effort. At 2× he floats at 20–28 and 50–58. At 4× the landings at 16–18 and 34–0 feel rushed. |
| [Climb](../../../art/anim/sheets/climb.png) | 180 | 10 | The reluctant start at 0–15 and pause at 87–94 help. Still the most mechanical at 12 px. The passing hands are difficult to separate there around 26 and 53. |
| [Head turn](../../../art/anim/sheets/turn.png) | 108 | 21 | The quick glance through 29–30 and 71–72 works at 360. The direction is easy to miss at 12 px, especially on twos. |

### Checks

`node art/anim/measure.mjs` runs the geometry checks at 240 samples/s. Add `--browser` for the canvas pixel test, controls, playback and contact sheets. I also used `--review` to inspect sequences from live playback. Offline headless Chrome 159 ran 45 playbacks covering all seven moves, three run speeds, all three sizes and both states of each switch. Bones draws at 360 and ghosts at 360 and 60. Some live captures skipped frames. I also stepped all 1,016 frames via the controls at all three sizes and inspected the nine sheets. No blank figures, console warnings, page errors or network requests.

- **Worn layer** — 0 clothing references in move data. Across 1,764 paired frames including Before, all paces and the shorter swing, 46,064 point comparisons gave exactly 0 displacement with the coat removed. Angles and hair matched too. Removing the impact pause preserved every remaining body, hair and coat pose.
- **Geometry** — 0 violations in 98,112 limit checks. Elbows flexed 14.0–120.8° and knees 3.2–148.2°. Signed bends agreed with the drawn chains. All endpoint errors and body bone length errors were 0.000000 steps. The largest displayed wrap was 0.135071 steps at 4×, within that run's ordinary frame travel. No floor penetration. Planted heel, ball and toe drift was 0.000000% of height.
- **Swing** — peak angular speeds in order at hips 47, chest 49, upper arm 50 and stick 52. Release 48 to contact 52 took four frames. The stick alone stretched, flagged at 50–51, peaking at 12% between them. Five contact frames at 52–56. Recovery from 74 took 82/156 frames (52.6%). Effects off leaves one contact frame and 82/152 recovery frames.
- **Idle** — at 12 px, comparing frames 0 and 110 by changed silhouette pixels divided by their union, 14/44 (31.8%) changed with the coat and 10/35 (28.6%) without. Alpha threshold 128, floor excluded.
- **Walk and run** — walk had 57 and 51 stance frames and 0/96 airborne. Hip drops were 0.084295 and 0.033718 steps, a 2.5× difference. Run flight at 2×, 3× and 4× was 22/60, 18/44 and 16/36 frames. Peak clearance of the lower foot was 0.210463 steps.
- **Climb** — six 0.45-step rungs in three seconds. At least two holds throughout, always an opposite hand and foot. The near and far hands held for 125 and 128 frames respectively, the feet for 125 and 121 out of 180. Closest hand centres were 35.997 rig units apart. Each grip has a radius of 13.
- **Documentation** — `npm run docs:check` passed. All 11 local links here resolved.

### Builder choices and limits

I estimated the hidden joint centres from the [approved side view](../../../art/concept/round6/source/u1-v4.png) at 0.65 rig units per source pixel. Nearly straight knees, an upright lower spine and a bent upper back and neck put the resting height at 462.662 units, scaled to 1.95 steps. The bench uses 60 Hz and the game's walk of one step/s. I chose 3× for the bench default. Game run pace is still open.

The coat hangs from shoulders, waist and hips. Both panels use the same body history at 3, 7 and 12 frames for every move. Hair stays on the body and the hand targets double as trouser pockets. Before preserves the original body and stick timing from `77c1f6d` (15,080 points across 596 frames matched exactly). Its old lower-back silhouette remains for comparison, now driven by the shared routine in place of the old keys. The stick fades as the hand leaves and returns to the pocket. There is no holster or cloth collision simulation.

This is a code-only motion study. No game integration, painted parts, new dependencies or pull request. ART.A2 remains held for the director's verdict.

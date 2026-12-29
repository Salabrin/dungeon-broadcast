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

**Verdict**: not played yet

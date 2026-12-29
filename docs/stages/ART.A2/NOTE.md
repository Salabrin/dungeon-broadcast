# ART.A2: The veteran, drawn, on the accepted motion

Brief for the builder. A NEW conversation, branch `stage/art.a2-drawn` cut from `stage/art.a1-motion` (`c66a58e`) after merging the planner's branch. Everything lives under `art/anim/`. Nothing under `src/` changes. The earlier draft of this note is kept as [NOTE-draft-held](NOTE-draft-held.md); this one replaces it.

## Fun question

Does the veteran, drawn in his approved look, still move like the tired man on the mannequin? And of two ways of putting his picture on that motion, which is good enough to build the game's characters with, given that his gear is switched in play?

## Where this starts

- **The motion is accepted.** The director accepted the ART.A1 mannequin on 2026-12-29 (card: "Accept, start drawing him") after three fix rounds. The bench, its ten moves, the Sequence and every check in `art/anim/measure.mjs` are the base. Do not re-author accepted motion except for the three small items in step 5.
- **His look is approved.** Model sheet `art/concept/round6/source/u1-v4.png` ("Approved, this is him"): rangy, stooped in the upper back, long face and nose, dark hair with one grey streak, stubble, heavy lids. Starting clothes: mauve long coat over a green waistcoat, pale shirt, baggy tan trousers, big brown boots. His hands are in his pockets in every view of that sheet, so it shows no arms or hands. Other references: `art/concept/round5/source/p1.png` (six actions), `p2.png` (expressions), `p3.png` and `p4.png` (kits).
- **Standing rules.** [MOTION-RULES](../ART.A1/MOTION-RULES.md) applies to every move and now to every picture: report the table of rule against move again. Rule 1 is the one drawn art can break most easily: he is weary and tired, never grumpy or angry.

## His words that bind this stage

- "I want to see arms moving convincingly, legs, head turning, and the whole package". On a card: "Both tracks, side by side".
- On gear: "this game has removable/switchable equipment so it's not going to stay on him always"; "shouldn't the animation for the equipment be separate from the base animations?"
- On ART.1's built figures: "the construction is entirely physically wrong, with the arms sticking out in a weird way and a bunch of layering issues".
- On rooms, and it applies here: "these read very much like AI generated assets". One hand, one material drawn as itself, no machine polish.
- "purely with generative tools and code"; no paid video tool ("the route that doesn't add any cost").
- "He should keep the weapon out during combat"; weapon sets will differ by weapon kind, later.

Research behind the two ways, with sources: https://claude.ai/artifact/RDFyM4PQ8yyt758Pr66MMX. In short: parts on a skeleton with gear as attachments is the standard answer for switchable gear; drawn frames look best but every outfit needs its own frames.

## Scope, in this order

1. **Neutral pose, two views** (picture tool, the model sheet as reference): the veteran standing, arms slightly away from his sides, hands open, in starting clothes. Side view, for the parts. Front view, standing straight, readable at about 200 by 330 px: the UI thread needs it for the worn-gear window and will place it later. Check both against the model sheet before going on (proportions within five percent, palette, the grey streak on the same side). At most four generations per view; keep every attempt and say which was chosen and why.
2. **Way B, painted parts on the accepted skeleton** (the main bet):
   - A part sheet generated as sheets, several parts per picture so the hand and materials agree: head, neck, chest, hips, upper and lower arms, upper and lower legs, boots, each drawn whole with the hidden overlap painted in. Hands: open, fist, grip, in pocket. Head views to match what FIX-3's turn needs: side, three-quarter, front (mirrored for the other side). Boots: side and front.
   - Base body and clothes are separate layers. The coat is a worn layer hung from the shoulders, moved by the existing lag-and-settle code, never keyed. The Coat switch must still work, and he must read with the coat off (waistcoat, shirt, trousers).
   - The weapon is a drawn prop on the existing sling and grip points.
   - A reassembly check by script: parts put back in the neutral pose, compared with the neutral picture.
   - All ten moves and the Sequence then play on the parts with no change to motion data.
3. **Way A, drawn frames, three moves only** (idle, walk, swing): the picture tool draws him over the mannequin's key poses, using the mannequin frame and the neutral pose as references. Walk at eight frames, swing at its eight key poses, idle at two. A script keys out the background, registers feet to the floor line and plays them on the bench at the accepted timing. No frame is edited by hand. At most thirty generations in all; if he does not stay the same man across frames after that, report the way as failed and go on.
4. **The bench** gains a switch: Mannequin, Parts, Frames, and Parts beside Frames. All three sizes (360, 60, 12 px) stay.
5. **Three motion items carried from the reviews**, fixed on the skeleton: leaving the ladder (a hand over the edge and a step up, not arms held out); the walk's passing leg (no tucked hop at 32 to 36 and 78 to 86); the armed idle gets one small habit of its own.

## Checks

- Every ART.A1 script check still passes, including drawn directions, weapon continuity and joins.
- New, by script: reassembly difference; no gap at any joint in any frame of any move at 360 px; his height within five percent of the neutral pose except listed crouches; colours stay inside the model sheet's palette (report the worst outliers); Way A's feet do not slide more than two pixels a frame at 60 px.
- By eye, and say so: contact sheets of every move for both ways in `art/anim/sheets/`; the face in every head view reads weary; at 12 px he is still found and still reads as the same man; nothing appears or vanishes.
- Every pair of switches on every move, no console error, no network request.
- `npm run docs:check`.
- If a figure of yours differs from one in this note, report yours and carry on. Do not stop.

## Out of scope

Anything in `src/` or the game's view; other characters and enemies; other kits (heavy armour, robe) and other weapon sets; installing Spine or buying anything; a paid video tool; hand editing of any picture; a pull request.

## Assumed by the planner (not decided by the director)

1. Side view only in play, mirrored for the other direction; the front view exists for the turn and the gear window.
2. The coat is a swappable item, so the body under it is drawn whole. The director has not said whether the coat is his base look.
3. Way A is tried on three moves, not ten, to keep the stage small.
4. The weapon stays the plain one-handed stand-in, drawn as a short club or hatchet handle.
5. The numbers: five percent, two pixels, the generation limits.
6. The bench keeps its own player. Spine is a later choice.

## Report

One bench file, the commit, what to try, the rule-against-move table for both ways, each check with its figure, how many generations each step took, which way you would build the game's characters with and why, and what is still wrong with frame numbers.

## Results

**Verdict**: not built yet

# ART.A2: The veteran moves, with his art on (draft, held)

For the existing ART.A1 builder conversation, same branch. HELD until the director has judged the mannequin motion of ART.A1. The veteran's model sheet is approved (his words, 2026-12-29: "Approved, this is him"): `art/concept/round6/source/u1-v4.png` on `stage/art.c1-concept`. His hands are in his pockets in all four views, so this stage must first draw him in a neutral pose with his arms free. Nothing under `src/` changes. This draft will be rewritten then; it was written before the director chose the route with no added cost.

**Changed by the director on 2026-12-29: "Let's try the route that doesn't add any cost and if that doesn't work we'll try the alternative".** So there is no video generator. Track A below becomes frames drawn one by one by Codex's picture tool over the mannequin's poses from ART.A1. Track B uses the mannequin's skeleton and motion directly. A paid video generator is the fallback only if this fails.

## Fun question

Can the lead move convincingly, with arms, legs and a head that turns, in a way that still lets his gear be switched? And which of two ways of making that motion is good enough to ship?

## His words

- 2026-12-29: "I want you to make a plan on how to animate. Let's start with the main character. What do we need before we can animate him? How do we get a proof of concept for his locomotion? I want to see arms moving convincingly, legs, head turning, and the whole package - walking, running, climbing, swinging a weapon... what's the best approach here? Do some research into how profesionals do this and on whether there are effective methodologies for accomplishing this with generative tools and code"
- 2026-12-29, on a card: "Both tracks, side by side".
- 2026-12-29: "install any skill you need".
- 2026-12-29, on gear: "this game has removable/switchable equipment so it's not going to stay on him always".
- 2026-12-28, on ART.1's built figures: "the construction is entirely physically wrong, with the arms sticking out in a weird way and a bunch of layering issues".
- Standing rule, 2026-12-28: everything "purely with generative tools and code".

The research behind this note, with sources: https://claude.ai/artifact/RDFyM4PQ8yyt758Pr66MMX

## Today, checked against the code at 5e70bad

- The lead is the veteran, drawn in `art/concept/round4` and `round5` on `stage/art.c1-concept`: six actions (`round5/source/p1.png`), six expressions (`p2.png`), eight kits (`p3.png`, `p4.png`). His model sheet is sheet U of round 6.
- The proving floor walks a body at `provingPace.walk` steps a second (`src/sim/rules.ts`); the lead's box is `sizes.mara` in `src/sim/provingFloor.ts`. There is no run and no climbing pace yet.
- An earlier skeleton lives in `art/trial2/` (`frame.js`, `cut.js`, `motion.js`). It cut a finished picture into parts. The director rejected what it produced in ART.1. Read it for what not to repeat; do not build on it unless it truly fits.
- Phaser is `^4.2.1`. Spine's official Phaser 4 player needs exactly that or newer. It is not installed and this stage does not install it.

## Scope

Seven moves: idle, walk, run, climb a ladder, swing a weapon, flinch, and turn the head to look behind. Everything lives under `art/anim/`.

1. **The bench**: `art/anim/bench.html`, one self-contained page. It plays any move from either track at three sizes at once: a third of a 1080-high screen, 60 pixels tall, and 12 pixels tall. Controls: move, track A or B or both side by side, speed, pause and single-frame step, a floor that scrolls at the game's walking pace (and twice that for the run), scarf on or off, starting clothes or the heavy fighter kit. Where a track cannot do a switch, the control is greyed out and says why.
2. **Track A, filmed frames.** From the approved side view, the video generator films each move against a flat key colour. A script removes the background, registers the frames so the feet stay on one line, finds the loop for the cycles, and packs an atlas with a manifest. No frame is edited by hand.
3. **Track B, the built figure.**
   - A neutral pose of the veteran, side view, arms slightly away from the body.
   - A part sheet: head, neck, chest, hips, upper and lower arms, hands, upper and lower legs, feet, coat tails, each drawn whole with the hidden overlap painted in. Three head angles (side, three-quarter toward the viewer, three-quarter away) and four hands (open, fist, grip, pointing).
   - Skeleton data: bones, joint positions, and a drawing order that can change per pose.
   - A reassembly check by script: the parts put back in the neutral pose, compared with the neutral pose picture.
   - Key poses set to match track A's frames, with code filling the frames between. Easing, not straight lines.
   - The scarf and the heavy fighter kit as attached items, with no change to any animation.
4. **Measured checks, by script, on both tracks**: the figure's height stays within five percent of the model sheet through each move (crouches excepted and listed); feet do not slide more than two pixels a frame against the scrolling floor at play size; the last frame of each cycle meets the first; in track B no gap opens at any joint in any frame.

## Out of scope

- Anything in `src/`, the game's view, or the shared documents.
- Other characters, enemies, more kits, or more moves.
- Installing Spine or buying anything. If track B passes, the choice of player comes next.
- Hand editing of any frame or part.
- A pull request.

## Checks

- Open the bench in a real browser and watch every move on both tracks at all three sizes. Capture a contact sheet of each move (every frame in a row) into `art/anim/sheets/` and read them.
- The measured checks above, with their numbers in the results.
- `npm run docs:check`.
- Say plainly what fails. A move that looks wrong is reported as wrong, with the frame numbers.

## Waiting on the director

1. Which video generator track A uses. Codex cannot film: OpenAI closed Sora in 2026 (the API on 24 September), and Codex has no image-to-video tool. The planner recommended an xAI key for Grok's video model, which both open-source skills support. Asked on a card, 2026-12-29.

Answered, 2026-12-29: "install any skill you need". Codex may install sprite-gen (github.com/aldegad/sprite-gen, Apache-2.0) or Agent Sprite Forge (github.com/0x0funky/agent-sprite-forge, MIT) for track A. It reads what the skill runs first and says so in the results. A key is never written into the repository, a prompt or a log; it is read from the environment.

## Assumed by the planner (say if any is wrong)

1. Side view only, mirrored for the other direction.
2. The weapon for the swing is the hatchet from his action sheet.
3. The run is twice the walking pace. The game has no run yet.
4. Track A is made in starting clothes without the scarf, and once more with the scarf, to show what a gear change costs on that track.
5. Twelve frames a second is enough for track A's cycles; track B is drawn at the screen's rate.
6. If the video generator cannot keep his look after five attempts at a move, that move is reported as failed on track A and the stage goes on.

## Results

**Verdict**: not played yet

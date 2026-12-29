# ART.A1: The mannequin moves (motion before art)

For a new builder conversation. Branch `stage/art.a1-motion`, cut from `stage/art.c1-concept` after merging `origin/claude/project-thread-yin6js` into it. Nothing under `src/` changes.

## Fun question

Before any art is drawn on him: does the lead's motion itself look convincing? Arms, legs, weight, a head that turns, in walking, running, climbing and swinging a weapon, judged on a plain grey mannequin with his build.

## His words

- 2026-12-29: "I want you to make a plan on how to animate. Let's start with the main character. What do we need before we can animate him? How do we get a proof of concept for his locomotion? I want to see arms moving convincingly, legs, head turning, and the whole package - walking, running, climbing, swinging a weapon... what's the best approach here? Do some research into how profesionals do this and on whether there are effective methodologies for accomplishing this with generative tools and code"
- 2026-12-29, on a card: "Both tracks, side by side".
- 2026-12-29: "Let's try the route that doesn't add any cost and if that doesn't work we'll try the alternative". So no paid video generator. Motion is authored in code.
- 2026-12-29: "install any skill you need".
- 2026-12-28, on ART.1's built figures: "the construction is entirely physically wrong, with the arms sticking out in a weird way and a bunch of layering issues".

The research behind this note, with sources: https://claude.ai/artifact/RDFyM4PQ8yyt758Pr66MMX

## Why a mannequin first

Studios plan motion on a few key poses and judge it before detail goes on. With no film to copy, the motion has to be authored, and a skeleton of plain shapes is the cheapest thing to author and judge it on. The same skeleton then serves both later tracks (ART.A2): its poses become the guides that frames are drawn over, and its bones carry the painted parts.

## Today, checked against the code at 0ab6898

- The lead is the veteran. His approved action poses are `art/concept/round5/source/p1.png` on `stage/art.c1-concept`: idle, walk, climb, swing, flinch, rest. His build: tall, rangy, stooped, long coat.
- The proving floor walks a body at `provingPace.walk` steps a second (`src/sim/rules.ts`); his box is `sizes.mara` in `src/sim/provingFloor.ts`, 0.85 by 1.95 steps. A ladder between storeys is `level` (2.7 steps) long. There is no run and no climbing pace in the game yet.
- An earlier skeleton lives in `art/trial2/` (`frame.js`, `motion.js`). The director rejected the figures it produced. Read it for what not to repeat. Start clean unless a piece truly fits.

## Scope

Everything lives under `art/anim/`. No generated pictures in this stage: code only.

1. **The skeleton**, as data in one file: hips, spine (two bones, so he can stoop and lean), neck, head, and for each side upper arm, forearm, hand, thigh, shin, foot with a toe joint. Bone lengths are measured from his idle pose in `p1.png` and scaled so he stands 1.95 steps tall with his stoop. Each joint has limits (an elbow and a knee bend one way only). A drawing order that can change per pose (the near arm in front of the body, the far arm behind).
2. **The mannequin**: each bone drawn as a simple solid shape with thickness, near limbs lighter than far limbs so left and right can be told apart, a head with a nose so its direction shows, a long coat as two or three trailing segments that follow the hips with a delay, and a plain stick for the weapon.
3. **Seven moves**, each authored as key poses with eased frames between, never straight-line blends:
   - idle: breathing, weight shifting, his stoop;
   - walk: a full cycle with contact, down, passing and up poses on each side, arms opposite the legs, the hips rising and falling, the head steadying;
   - run: a different gait, with a moment when both feet are off the ground and a forward lean, not a faster walk;
   - climb a ladder: hand over hand with the opposite foot, seen from the side, one rung at a time;
   - swing: anticipation, the blow, follow-through, recovery, with the weight shifting from the back foot to the front;
   - flinch: a sharp recoil and a slower return;
   - head turn: he looks behind him and back, the neck leading and the shoulders following a little, using three head shapes (side, three-quarter, the other side) swapped at the right frames.
   His character shows in all of them: tired, economical, stooped.
4. **The bench**: `art/anim/bench.html`, one self-contained file that opens from disk with no server and no network. It plays any move at three sizes at once: 360 pixels tall, 60 and 12. Controls: move, speed, pause, single-frame step, show bones, show a ghost of the key poses, and a floor that scrolls at the game's walking pace (the run at twice that, the climb against a ladder with rungs). A second view places the walk, run and climb side by side at 12 pixels.
5. **Measured checks**, by a script that prints numbers: a planted foot slides less than 2 percent of his height against the floor over a stride; the last frame of each cycle meets the first; no joint leaves its limits in any frame; both feet are off the ground in the run and never in the walk; in the climb a hand or a foot is always on a rung.

## Out of scope

- Any generated art, painted parts or filmed frames. That is ART.A2, held.
- Anything in `src/`, the game's view, or the shared documents.
- Other characters, gear beyond the weapon stick, more moves.
- New dependencies. Plain JavaScript and canvas.
- A pull request.

## Checks

- Open the bench in a real browser. Watch every move at all three sizes, at full speed and stepped. Capture a contact sheet of each move, every frame in a row, into `art/anim/sheets/` and read them.
- The measured checks, with their numbers in the results.
- `npm run docs:check`.
- Say plainly what looks wrong, with the move and the frame numbers. A stiff or floaty move is reported as stiff or floaty.

## Assumed by the planner (say if any is wrong)

1. Side view only, mirrored for the other direction.
2. The run is twice the walking pace, and a climb takes about three seconds a storey. The game has neither yet.
3. Motion is authored from the four-pose walk rule and his approved action poses. Openly licensed motion capture data may be used as a source for joint angles if its licence is checked and recorded; nothing paid.
4. Sixty frames a second on the bench; the 12-pixel view may step at a lower rate if that reads better, and the note says which.
5. No skill needs installing for this stage. The director allowed it ("install any skill you need") if one is truly needed; say what it runs before using it.

## Results

**Built and checked at `3e30798`. Director review pending.** My strongest reads are the walk and swing. I would judge the ladder handoffs and the head turn before using this rig for painted parts.

Open [bench.html](../../../art/anim/bench.html) directly from disk at 100% zoom. It starts on Walk at 1×. Space pauses, arrows step, amber diamonds jump to keys. Bones shows both chains on the large figure. Key ghosts shows the surrounding poses at 360 and 60. Mirror reverses travel. Watch the three 12 px travellers together, then compare Swing 33–51 and Climb 14–19 with and without bones.

### What I saw

Offline headless Chrome 159 played all seven at 1×, at 360, 60 and 12 px together. I inspected sequences captured from that playback and the stepped sheets linked below. Each sheet runs left to right from frame 0, with a reduced copy of the large view above the two small views. The final capture observed 596 distinct frames in playback and stepped all 596 through the controls. No missing figures, browser errors, console warnings or network requests. The script also checked wrap in both directions, a key jump and the three switches. This is a bench review only.

| Move and sheet | Frames | My read |
| --- | ---: | --- |
| [Idle](../../../art/anim/sheets/idle.png) | 144 | Tired, with a visible inhale at 35 and sag at 96. Almost still at 12 px, especially 122–143. |
| [Walk](../../../art/anim/sheets/walk.png) | 80 | The heel roll and opposed arms sell the weight at 0–9 and 40–49. The far shin disappears briefly at 20–23. |
| [Run](../../../art/anim/sheets/run.png) | 48 | Lean, raised heel and bent arms make it distinct. The drop into landing at 22–24 and 46–0 feels abrupt. Flight is hard to see at 12 px. |
| [Climb](../../../art/anim/sheets/climb.png) | 60 | The pulls read at 360. At 14–19 and 44–49 the hands overlap in profile and the level feet look mechanical, especially at 12 px. |
| [Swing](../../../art/anim/sheets/swing.png) | 90 | The load at 27–33, drive at 40–45 and low finish at 51 read well. The back leg blends into the coat at 47–53. No target or hit reaction. |
| [Flinch](../../../art/anim/sheets/flinch.png) | 66 | Fast collapse at 4–9 and slower recovery at 26–57 work. The far guard crowds the nose at 9–17. |
| [Head turn](../../../art/anim/sheets/turn.png) | 108 | The backward look at 42–60 reads. The nose pops at the shape changes on 20, 30, 68 and 80. The direction is weak at 12 px. |

### Measurements

`node art/anim/measure.mjs` checks the page's own solver at quarter-frame intervals (240 samples/s). `--ranges` prints every joint. `node art/anim/sheets.mjs` repeats playback and writes the strips with Chrome and the existing Puppeteer dependency. The capture keeps Canvas 2D on software so repeated readback uses the same rasterizer. `npm run docs:check` passed.

- All seven closed at 0 steps of endpoint error and 0 bone-length error to six decimals. Frame N meets 0. Playback uses 0 through N−1. The largest point displacement on a displayed wrap was 0.042792 steps (run), within that move's ordinary frame-to-frame travel.
- 0 violations in 50,064 joint-limit checks. Elbows flexed 10.0–118.1°, knees 3.8–138.9°. The signed bends measured from the actual endpoints agreed with the solver. No foot penetrated the floor.
- Maximum drift of any planted heel, ball or toe in floor coordinates was 0.000000% of height, including across the seam. Walk had 48 contact frames per foot and 0/80 airborne. Run had 19 per foot and 10/48 airborne (19–23, 43–47), with 0.062720 steps peak clearance of the lower foot.
- Climb held at least two contacts at every sample, always including a hand and the opposite foot. Each hand held 34/60 frames and each foot 37/60. Each cycle gains two 0.45-step rungs. Three cycles cover 2.7 steps in three seconds.

### Builder choices and limits

I estimated joint centres under the coat from [p1](../../../art/concept/round5/source/p1.png), recorded them in the embedded rig and scaled the stooped idle to 1.95 steps. The 0.85-step body width describes the game's box. Limbs and the stick can reach beyond it. I used eased cubic pose tracks, two-link solves for legs and climbing arms, three delayed coat segments and a profile / three-quarter / reverse head. The run uses 2 steps/s against the game's walk of 1. All sizes share 60 Hz timing, with slightly thicker limbs at 12 px.

The browser review caught a cropped climbing foot, a hand and stick crossing the face, and a recovery arc grazing the front knee. I reframed the climb, redid the reach and windup and lifted the recovery. These checks cover projected joints and contacts only. No physical cloth or collision simulation, painted parts, generated art, game integration, extra dependencies, publication or pull request. ART.A2 remains held.

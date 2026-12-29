# ART.A2 FIX-5: no bare swaps, the turn as a flip, one skin, clean cuts

**For the builder, in the EXISTING ART.A2 conversation.** Branch `stage/art.a2-drawn`, on top of `763ad40`. Merge `claude/project-thread-yin6js` first: it carries this brief, [DRAWING-RULES](DRAWING-RULES.md) (rule 12 sharpened, planner rule P6 new) and [REVIEW-FIX-4](REVIEW-FIX-4.md). Nothing under `src/`. No pull request.

## Why

FIX-4 mended most of the director's twelve notes: the turning body is one body, the carrier turns with him, the hand is clear of the cuff, the far hand shows its palm, the second face and the heel smear are gone. The carry he chose works for five weapon kinds. You said yourself that he still does not hold up in every frame, and the planner's review agrees.

What remains is one family: **a picture replaced by another in a single frame**. The hand on the rung (his note 9) and the jump in the turn (his note 10) are both that. Your own count of abrupt changes rose from 460 to 790.

**Decided by the director (card, 2026-12-29, after FIX-4):** "Fix round, turn around by flip". Turning to face the other way mirrors the side view. The drawn turn gets no more work.

**The planner's mistake, corrected here.** The FIX-4 check for "arriving on a grip" asked for the gripping picture "from the first frame of overlap". A one-frame swap passes that. It is replaced by the check below.

**Fun question:** when no picture changes without an in-between, and turning around is a flip, does he hold up in every frame, coat on and off?

**Is this the standard way?** Fetched today. Spine: "The flip checkbox has been long deprecated in favor of negative scaling." ([Esoteric Software forum](https://esotericsoftware.com/forum/d/12261-flipping-character-in-spine)). Toon Boom on cut-out figures: "It is also typical to have several hand drawings in the hand layers" ([Harmony 21, About Swapping Drawings](https://docs.toonboom.com/help/harmony-21/premium/cut-out-animation/about-swap-drawing.html)). That a swap needs an in-between drawing to read as a movement is the planner's own knowledge, not fetched.

## Scope, in this order

### Step 0. Checks first, and they must fail on FIX-4

Extend `drawn.mjs`. Each must fail on `763ad40` at the places named before anything is mended. Report FIX-4 counts beside FIX-5 counts. Numbers are the planner's first guess; if a number passes and the frame still looks wrong, say so.

| Rule | Check on the drawn picture | Must fail on FIX-4 at |
| --- | --- | --- |
| 12 no bare swap | Whenever a part's picture changes between two frames (hand shape, hand face, head view, body view, boot view), the change runs through an in-between picture, each picture on screen at least 2 frames and the whole change at least 3. A mirror flip is exempt. | Sequence F1429 to F1430; Draw F20 to F21; Stow F35 to F36; Turn around F13 to F14 and F26 to F27 |
| 12 a hand closes | In the frames before a hand lands on a rung or a handle its fingers are already curling: the half-closed picture is on screen before contact and the closed one from contact. No frame has a flat open hand lying across the rung or the handle. | The frames before Sequence F1430, Draw F21 and Stow F36, and every rung in Climb |
| P6 one skin | For each hand, the palm picture and the back picture agree: mean colour of the skin within a small step, and about the same amount of line. | The four FIX-4 palm pictures |
| 8 clean cuts | No part picture shows a ragged, stepped or straight-cut edge where it can be seen. No pixel of a far leg's shin shows above its own trouser cuff. No purple or magenta pixel remains on skin. | The hips picture's left edge (Swing F34 to F70, Draw F11 to F16); Run F18 to F21 and F39 to F42 (the square stub behind the thigh); the open hand's fingertips |
| 1 feet | As FIX-4, and in Walk the pushing boot lifts its heel before its toe leaves the ground. | Both push-offs in Walk (boots flat through the push-off; the planner's eye, find the frames) |
| 7 the carry | In every view the handle of a put-away weapon rises over the shoulder of the hand that draws it. | The front views of Turn around (drawn) and Look behind; the planner reads the handle over the other shoulder there. Confirm before changing. |

### Step 1. Turn around is a flip

- Turn around becomes: head leads, the body mirrors, loose things swing through. Frames 0 to 3: the head goes one view ahead and the body narrows a little toward the turn. By frame 4 at the latest the side view is mirrored. Then he settles into his stance while coat, hair and the put-away weapon swing through by the physics you already have.
- The whole move may be shorter than the 40 frames accepted in ART.A1. Say what length reads best. This is the one motion change allowed this round.
- The Sequence uses it wherever he turns round, so the hand-off into mirrored walking at Sequence F1693 goes away.
- The bench's Turn switch stays, with **flip as the default** and the drawn turn kept only as a comparison. Do no more work on the drawn turn's body pictures.
- **Look behind stays drawn** and keeps the turned views, which now hold. Its changes of view obey the no-bare-swap check: use an in-between picture, or carry the change on a narrowing of the part over two frames either side. Say by eye whether it reads.

### Step 2. Hands: in-betweens and one skin

- Redraw the palm-side hands **from the approved hands**: same skin, same line, same amount of detail as the back-of-hand pictures already in the rig. The far side may be in shade (P3), never another skin.
- Add the in-betweens: a half-closed hand for each face that is used, and a half-hook for the rung.
- The rung: the hand approaches with fingers curling, the fingers pass over the rung and the palm behind it, and it is closed at contact. The stick: the fingers begin to curl as they near the handle; the flat hand waiting on the handle before Draw F21 goes; the handle is taken through the half-closed picture. Stow reverses it.
- Remove the purple fringe from the open hand.

### Step 3. Clean cuts and feet

- The hips picture's ragged edge, so no cut seat shows behind the vest.
- The square stub behind the thigh in Run.
- The walk's heel lift back, with planted boots still flat. Run and Look behind feet within the FIX-4 cone.
- Flinch F16 and F55 to F63, where your own balance check still fails.

### Step 4. The carry

Confirm the shoulder question in Step 0 and mend it if the planner is right. Nothing else about the carry changes: the director chose it and it works.

### Step 5. Read it before he does, coat on as well

- Export the sheets to `art/anim/sheets/fix5/`. One strip per row of the Step 0 table, FIX-4 above FIX-5, at 3×.
- Rule 9: read the part crops at full enlargement, **coat on and coat off**. If any are not read at full size, list which.
- Bench header to FIX-5.

## Out of scope

`src/`; expressions; painted art for the other weapon kinds; new moves; any ART.A1 key other than the turn; the room work. At most **six** generations (expected: palm-side hands with in-betweens; back-side in-betweens; one spare each). Say what each was for. No key is written into the repository, a prompt, a log or the chat.

## Report

One commit, pushed. Lead with a plain yes or no: does he hold up in every frame. The two rule tables with FIX-4 beside FIX-5. The strips. Where to look, by move and frame. What your own eye still finds wrong. Do not call anything accepted; the director decides.

## Assumed by the planner

- That a half-closed in-between and three frames are enough for a hand to read as closing.
- That the mirror lands by frame 4, and that a shorter turn is acceptable.
- That Look behind may keep its drawn views.
- The shoulder the handle belongs over.
- Every number.

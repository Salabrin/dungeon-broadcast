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

### Builder handoff · ART.A2 · 2026-12-29

**Verdict for bench 0518a29** — Both methods are playable. I recommend **Parts** for the game. The measurements below include misses, so this is a comparison for director review. No acceptance claimed. Base c66a58e, planner e7d4c07, merge 0e022f5. The next commit only appends this report.

Open [bench.html](../../../art/anim/bench.html) directly from disk in Chrome. It carries all its pictures. No server, build, account or key. [Bench at impact](../../../art/anim/sheets/bench-a2.png) · [gear window cutout, 200 × 330](../../../art/anim/gear.png) · [prompts and originals](../../../art/anim/source/SOURCES.md) · [sheets](../../../art/anim/sheets/).

1. Select **Parts**. Restart Sequence. Toggle Coat while he walks, draws, hits twice and climbs. Pause near F1610, step to F1653, then watch the turn. Space plays or pauses, arrows step. The diamonds use the A1 clock.
2. Pause and select **Parts beside Frames**. Try unarmed Idle, Walk, then Swing at ¼× and 1×. Try Bones at F38, F52 and F137 of Swing. Compare the near sleeve, the club tip and both shoes. Check 60 and 12 px too. Switch Armed off again for the slung drawings. Frames have their coat painted in. In joins, unsupported moves and armed Idle or Walk the status line identifies the Parts fallback. Before / After remains the historical mannequin comparison.
3. Judge whether he looks tired through the changes of direction, whether the shortened passing step and exit feel better, and whether the gain in continuous costume changes outweighs the painted seams. No game code, other kits or shipping pipeline tested.

### What was drawn

| Step | Built-in calls | Selection and evidence |
| --- | ---: | --- |
| Neutral | 1 side + 1 front | Both first attempts retained. Side arms trail and lead, front hands clear both hips. Grey streak above the visible profile ear and stronger on viewer left from the front. [Side](../../../art/anim/source/side.png) and [front](../../../art/anim/source/front.png). |
| B | 6 | Heads, arms, legs with boots and club, shirt and vest, coat, then closed shoulder replacements with sling and pocket trim. The first socket looked hollow at Swing F52. All six contribute. |
| A | 6 of 30 | Two idle attempts, two four-cel walk sheets and two four-cel swing sheets. Rejected the extra arm in rest.png. Selected 2 + 8 + 8 cels. All five grey guides are the accepted mannequin before the three refinements. |
| Controls and motion | 0 | 14 generations total. No hand touch-ups. The key, cell extraction, compression, registration, comparison and captures are scripted. |

I used the third and first views of the approved sheet for profile and front. Round 5 informed the eyes, stoop and folds. The face keeps the high inner brows, heavy lids, stubble and grey temple through the three angles. By eye the man holds across all 18 cels. The drawn cuffs, prop and stance do vary.

I compared landmark positions as percentages of crown-to-sole height. Approximate model → neutral, side then front, chin 22.24 → 21.33% and 22.30 → 21.12%, lowest coat point 85.13 → 85.16% and 84.46 → 84.25%. Within 1.2 points of stature. If measured as a relative change of head length, side is −4.1% and front is **−5.3%**, marginally outside five. Fine flyaway hair makes the crown a judgement call. The front passed my visual check at window scale.

Parts use whole overlaps. Shirt, vest, coat torso, sleeves, lining and flaps are separate. Tails follow the existing hem response, an extra hair lock takes the hair lag, and the club spans the existing butt and tip. Most hair is baked into the head. Switchable clothing here means coat on/off. Sleeves replace each other at the same joints. The script mirrors the drawn views. The head has three angles plus reflections and no independent eye animation.

Frames hold Idle F0 and F140, sampling the scratch at F130–173. Walk uses F0/12/24/36/48/60/72/84 and picks the nearest exposure across the wrap. Swing uses F0/17/38/48/52/64/74/120, reusing F0 at F137 as he settles. I used the first eight distinct attack keys and treated the closing rest as a repeat. The script finds boot runs in the bottom 4% of the keyed image, anchors the support to the moving floor and matches the F52 strike to the post. No extra drawings for a costume change or a join.

### Checks and figures

- **Original scripts unchanged.** Node 24 and offline Chrome 159. Ran `node measure.mjs --browser` on an identical copy under art/anim to preserve the A1 sheets. 176,232 limits at 240 samples/s, 0 failures. Balance 14,247 supported, 1,733 caught, longest 12 frames, 2,636 ladder. Climb ≥2 holds, minimum hand separation 36.00 rig units. Walk and run foot slide 0%. Walk hip drops 0.037904 and 0.006393 steps.
- **Direction and timing.** A1 drawing calls across 62,812 poses, head/chest max 59° Look behind, 53.28° Turn around, chest/boot max 43.33°, 0 reversals. Strike peak frames 47/49/50/52, release 48, contact 52 for 5 exposures, recovery 82/156, stretch F50–51 only, 12% max. Prop 18,616 checks, 6,163 held and 12,453 slung, 0 detached on rig. 306 joins, 5,454 samples, peak speed ratio 1.445629 of 1.5, 0 slide, 100 interruptions and 10 flinch responses with 1-frame latency. Clothing references in move data 0, 2,098 paired frames and 58,744 points unchanged. 21 settle checks, peak hair lag 13.99 horizontal and 12.08 vertical, panel lag 24.64°.
- **A1 browser.** Idle F0 vs F110 at 12 px changed 18/49 pixels coat on and 16/42 off. 28 switch pairs, full Sequence 1,813 frames with 97 sampled, arm, two swings, stow, rapid interruptions, and 16 stepped variants passed.
- **B reassembly.** [360 px comparison](../../../art/anim/sheets/reassembly.png) uses a neutral arm fixture without the slung prop. 24,011 intersection / 33,231 union. 9,220 differing silhouette pixels (27.75% of union), mean absolute RGB difference 46.12/255 per channel on shared pixels. Same floor and height. The hands hang higher, the back hem flares wider and the torso-to-skirt seam is visible.
- **B painted joints.** 7,166 poses at default pace with effects, both coats, all ten moves plus Sequence, also armed Idle, Walk, Run, Flinch, Look behind and Turn around. 15 joint pairs per pose, **0 gaps in 107,490**. Searched for common opaque pixels in the two independently transformed tiles within 25 px of each joint at 360. This catches disconnections even behind a coat. It cannot certify natural contours. Painted head and torso directions read from stamped views and reflection, maximum 45°, 0 reversals from pivot F25. Club tile present in 2,822 held samples. Occlusion is separate.
- **Height misses.** The table below reports measured silhouette ranges at nominal 360 px. Target 342–378. B isolates crown and boot edges, including the rolling toe clip. A uses keyed height excluding the raised club at F38/48. Low poses include bends, lifted feet, flight and crouches. No vertical rescaling of the A1 skeleton to hide misses. Even outside deep crouches, Walk compresses and Flinch overshoots.
- **Palette misses.** Using 5-bit RGB bins on source pixels with channel spread ≥21, exact model-bin coverage side 99.85%, front 99.93%, B sheets 98.66–99.99%, chosen A sheets 99.63–99.92%. Worst RGB distances to nearest occupied model bin, body 25.3 (244,116,20 → 252,116,44), rest2 24.0 (212,52,28 → 204,68,44), repair 22.6 (172,92,12 → 188,92,28). Mainly warm trim. This compares the source paint before compression, excluding grey, with no recolouring.
- **A shoe motion at 60 px.** Peak floor-relative displacement between frames, measured from keyed contacts scaled to 60. Idle 0.025 px at F130 (480 comparisons), Walk 1.037 at F18 (176), Swing **14.395 at F137** (166). F38 changes supports without a common mark. The closing step at F127–137 has no airborne drawing. The toe jumps straight back. The ≤2 px check fails even though the club hits at F52.
- **New browser matrix.** All eleven selections, paused and playing, 28 pairs on Mannequin and 21 on each other view, **2,002 cases**. Also 638 mode changes with switches and all 3 run paces. Zero console errors, warnings, page errors or network requests. Local HTML only. In separate 1× live runs, all 10 moves seen and Sequence reached F1812. Parts coat on 30.217 s / 1,802 distinct frame indices sampled, coat off 30.219 / 1,812, paired 30.220 / 1,060. The paired study skipped more visible frames on software Canvas. These counts include browser scheduling and sampling. Use Parts alone to judge timing.
- **Visual review.** I read the Parts contact sheets for every move, armed idle, the Sequence and coat-off samples, all three Frames sheets and both 60 and 12 px sheets. The slouch, hair and mauve shape make him findable at 12. Face, gaze, fingers and equipment transfer do not survive reliably at that size. The club passes behind the torso in the turn. No judgement of director acceptance.
- **Docs.** `npm run docs:check` passed all seven files. STATUS, DESIGN and DECISIONS are near their caps. Scope checked relative to the planner merge. Only art/anim and this append. No src changes.

| Move | B min–max at 360 | B low / high F | A min–max at 360 |
| --- | --- | --- | --- |
| Idle | 346–369 | 67 / 47 | 360–361 |
| Walk | 331–360 | 7 / 75 | 325–356 |
| Run | 305–331 | 9 / 14 | — |
| Climb | 314–366 | 132 / 25 | — |
| Swing | 268–361 | 68 / 0 | 278–360 |
| Flinch | 327–383 | 55 / 15 | — |
| Look behind | 346–377 | 107 / 31 | — |
| Draw | 343–368 | 39 / 19 | — |
| Stow | 343–368 | 15 / 30 | — |
| Turn around | 344–367 | 32 / 18 | — |
| Sequence | 268–377 | 824 / 451 | — |

### Against the standing rules

P pass, F fail, dash in R3 means no deliberate turn. R4 assesses coordinated effort including counterweight where relevant. R5 assesses the characteristic hold/change rhythm on loops. R8 includes visible joins. R9 counts the height misses outside intentional low poses. R10 asks if the specific action reads at 12 px. For A, only three moves were drawn. Every other move and the complete Sequence are inapplicable to A. A cannot supply its own joins or separate clothing. These are my readings of the pictures alongside the script evidence above.

| Way and move | 1 weary | 2 balance | 3 turn | 4 body | 5 snap | 6 continuity | 7 layers | 8 joins | 9 model | 10 tiny |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| B Idle | P | P | — | P | P | P | P | P | P | P |
| B Armed idle | P | P | — | P | P | P | P | P | P | F |
| B Walk | P | P | — | P | P | P | P | P | F | P |
| B Run | P | P | — | P | P | P | P | P | P | P |
| B Climb | P | P | — | P | P | P | P | P | P | P |
| B Swing | P | P | — | P | P | P | P | P | P | P |
| B Flinch | P | P | — | P | P | P | P | P | F | P |
| B Look behind | P | P | F | P | P | P | P | P | P | F |
| B Draw | P | P | — | P | P | P | P | P | P | F |
| B Stow | P | P | — | P | P | P | P | P | P | F |
| B Turn around | P | P | F | P | P | P | P | P | P | P |
| B Sequence | P | P | F | P | P | P | P | P | F | F |
| A Idle | P | P | — | F | F | P | F | F | P | F |
| A Walk | P | P | — | P | F | F | F | F | F | P |
| A Swing | P | F | — | F | P | P | F | F | P | P |

### Where to look and what is still wrong

- [Parts Walk](../../../art/anim/sheets/parts-walk.png) F32–36 and F78–86. Lower pitch and clearance put the passing toe 7.47–10.01 rig units above ground across the two windows. The boots still merge in profile near F34 and F82. [Frames Walk](../../../art/anim/sheets/frames-walk.png) F36 almost hides the back shoe. The visible cuff and sling change at the sheet boundary F48. F84 retains the earlier tucked shoe.
- [Exit](../../../art/anim/sheets/parts-sequence.png) F1610–1652. The far hand reaches about 22 units above the rail cap around F1620–23. The high foot crosses onto the landing by F1629, the other steps up by F1642. The lower shoe still shows below the landing line until about F1632. The open hand reads as a hook. [Armed Idle](../../../art/anim/sheets/parts-armed.png) F57–100 tests the weight twice, peaks at 66 and 80. That gesture largely disappears on the map.
- [Look behind](../../../art/anim/sheets/parts-turn.png) F45–80 and [Turn around](../../../art/anim/sheets/parts-pivot.png) F17–25. He looks past the viewer and does not whip back. The painted heads do not move the eyes independently. Thus R3 fails the eye lead even though the direction cap passes. The changes between angles are visible, the shoulders crowd his chin, boots overlap near F18 and the back club is occluded around F19–23. The attachment continues. Draw F21 and Stow F36–39 lose the exchange at map size.
- [Idle](../../../art/anim/sheets/frames-idle.png) F130 and F174. A cuts straight to and from a scratch. B F140 brings the hand up onto the cheek. [Swing](../../../art/anim/sheets/frames-swing.png) F48–52 skips most of the acceleration in A. F64–74 the painted shoes bunch up, then F137 loses the return step. [Parts Swing](../../../art/anim/sheets/parts-swing.png) F52 shows the coat seam and mitten-like grip. The full cel is much better at carrying the shoulder into the cloth.
- **Recommendation.** Build with B. It preserves the one-handed attack, arm timing, interruption path and swappable coat across every move. Use A for pose and material references. A reads better as a still, but even these 18 drawings need a new set for another coat, leave holes in the action and skip the return step. Before scaling B up, refine the eye lead, coat waist overlap, hand contact and small-size weapon silhouette.

From art/anim, `node review.mjs` exercises both coats. Pass one argument per run, `audit`, `slide`, `controls`, `live`, `sheets`, `frames` or `preview`. `guides` captures current motion separately under sheets. The original guides are under source. Browser checks use the project Puppeteer Core and Chrome or CHROME. `node pack.cjs` rebuilds the embedded pictures and gear.png, and `node palette.cjs` repeats the palette census. These two authoring scripts used the available Sharp 0.35.5. No dependency added to the game.

## ART.A2 FIX-1 · builder review · 2026-12-29

**Yes. Keep the bench player for the next stage.** At Swing F52 the coat now bends from shoulder to hem with no waist line or opening. The veteran reads as one man through the strike. The remaining giveaways are a sleeve edge, a change of painted view, an awkward ladder release and overlapping boots. A mesh editor could make weight adjustment easier. These pictures give me no reason to install Spine for this bend. This is a bench judgment for one character, with director review pending.

Open [bench.html](../../../art/anim/bench.html) directly in Chrome. Build `74c849d` on `stage/art.a2-drawn` follows `8f06958` and planner merge `201c4a5` (planner `ebc02c5`). Select **Parts → Before / After → Swing**, pause and step around [F52](../../../art/anim/sheets/fix1/compare.png) with the arrow keys. Left is A2, right is FIX-1 at the same time. Toggle Coat. Then try Walk F34/F82, Turn around F17–22 and Sequence F1616–1640. The open question for the director is whether the shoulder, pocket and foot overlaps still call attention to the pieces in motion.

### Motion rules on FIX-1 Parts

P means pass, F means miss. A dash in R3 means there is no deliberate turn. R4 includes counterweight, R5 includes hold and release on loops, R8 concerns moves joining each other, and R9 allows the deliberate low poses listed below. R10 asks whether the particular action can be identified at 12 px. The script covers the rig and drawing directions. Readability and the character judgments are mine.

| Move | 1 Weary | 2 Balance | 3 Turn | 4 Body | 5 Snap | 6 Continuity | 7 Layers | 8 Joins | 9 Model | 10 Tiny |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Idle | P | P | — | P | P | P | P | P | P | P |
| Armed idle | P | P | — | P | P | P | P | P | P | F |
| Walk | P | P | — | P | P | P | P | P | F | P |
| Run | P | P | — | P | P | P | P | P | P | P |
| Climb | P | P | — | P | P | P | P | P | P | P |
| Swing | P | P | — | P | P | P | P | P | P | P |
| Flinch | P | P | — | P | P | P | P | P | F | P |
| Look behind | P | P | P | P | P | P | P | P | P | F |
| Draw | P | P | — | P | P | P | P | P | P | F |
| Stow | P | P | — | P | P | P | P | P | P | F |
| Turn around | P | P | P | P | P | P | P | P | P | P |
| Sequence | P | P | P | P | P | P | P | P | F | F |

### Drawing rules on FIX-1 Parts

D1 checks the worn coat. D2 checks exposed joins, D3 checks whether tone identifies the far limb at study size, and D4 checks a held object or pocket. Free reaches are releases. D5 is the open-hand registration test on the resting body. Ordinary Idle has his hands in pockets. A dash means the neutral fixture does not occur in that action.

| Move | D1 Whole garment | D2 Filled joins | D3 Depth | D4 Hold | D5 Neutral |
| --- | --- | --- | --- | --- | --- |
| Idle including fixture | P | P | P | P | P |
| Armed idle | P | P | P | P | — |
| Walk | P | P | P | P | — |
| Run | P | P | P | P | — |
| Climb | P | P | P | P | — |
| Swing | P | P | P | P | — |
| Flinch | P | P | P | P | — |
| Look behind | P | P | P | P | — |
| Draw | P | P | P | P | — |
| Stow | P | P | P | P | — |
| Turn around | P | P | P | P | — |
| Sequence | P | P | P | P | — |

### What changed

- **Five of eight generations.** The built-in picture tool supplied two coat attempts (the second replaced the profile), one collar and waistcoat sheet, one trouser and boot sheet and one grip sheet. Depth and eyes used zero. [Originals, inputs, prompts and choices](../../../art/anim/source/SOURCES.md) are preserved. No hand retouching, keys, paid tools, animation packages or game dependencies.
- **Coat.** One continuous picture per view passes through 33 cross sections making 32 strips. Each row interpolates the shoulder, waist, hip and lagging hem offsets in the tilted garment plane. The hem takes 82% of horizontal travel from the long side and 18% from the short side. The player submits one raster so adjacent triangles cannot leave a line of half-transparent pixels. A separate lining sits behind the legs. The foreground knee can cross the open front of the coat.
- **Body.** Painted neck, linen and green waistcoat fill the lapels. Shoulder caps tuck behind the garment. A plain thigh overlaps a single gather at the knee. Pocket, rung and two club orientations get separate hands. Fingers register against the nearest reachable rung, then open down from the cuff. The rear arm, leg and boot use 73% brightness and trade sides as the body turns. Three pupil positions per head redistribute the original eye pixels between the lids using the existing gaze channel.
- **Scope.** Compared with `8f06958`, the motion, projection and mannequin code match, all 54 previous embedded pictures match byte for byte and the 18 drawn frames and their timing remain intact. The bench now has 68 pictures. I compared 184 Before renders with the original A2 in the same offline browser across all moves and the Sequence with each coat setting. Zero bitmap differences. No changes under `src/`.

### Measurements

- **ART.A1** passed `node measure.mjs --browser` on a copy of the final bench and the unchanged scripts under `artifacts/fix1/a1/` to preserve previous sheets. 176,232 joint checks at 240 samples/s, 0 failures. Of 62,812 direction samples, 0 reversals. Head to chest peaked at 59° (Look behind F29), 53.28° in Turn around F17. Maximum chest to boot 43.333333° at F19. Balance counts were 14,247 supported, 1,733 caught, longest catch 12, and 2,636 ladder samples. Minimum 2 holds and 35.997337 rig units between hands.
- **Timing and continuity.** Swing peaks F47, 49, 50, 52. Release F48, contact F52 held for 5 exposures, recovery 82/156, 12% maximum stick stretch at F50–51. Weapon 18,616 samples, 6,163 in hand and 12,453 slung. 306 joins over 5,454 samples, peak speed ratio 1.445629 against 1.5, slide 0. All 100 interrupts passed, including 10 flinches with 1 frame latency. Hair lag maxima 13.993063 horizontal and 12.077443 vertical, panel lag 24.641314°, 21 rest tests.
- **Paint.** 7,166 posed samples over 10 moves, armed variants and Sequence with each coat state. 107,490 pairwise joint tests and 2,822 additional palm to club tests, 110,312 total, zero gaps. The original 25 px overlap search checks each pair in isolation. Painted heading difference at most 45°, zero reversals. 3,583 coats × 97 unique edges = 347,551 edges, including 111,073 shared edges. Checked monotone coverage, transform, bounds and source pixel equality across 1,433,200 raster rows (272,156,400 texels). Zero errors. This tests continuity in the submitted surface. Contact sheets cover the visible result.
- **[Neutral](../../../art/anim/sheets/fix1/reassembly.png).** Same 360 px open-arm fixture, no slung prop. Alpha >127, 26,634 intersection, 30,051 union, 3,417 differing pixels. **11.37%** against ≤12%, previously 27.75%. Mean absolute RGB error on overlap 34.79/255 per channel. The new hand spread and hem are closer. The lapel opening, hair tips and trouser volume still differ.
- **Source palette misses.** I repeated the earlier 5-bit RGB census excluding spread below 21. Exact coverage and worst Euclidean RGB distance by sheet were coats 99.97% / 8.0, profile 94.98% / 8.0, bibs 94.81% / 17.9, breeches 99.99% / 11.3 and grasps 99.98% / 11.3. Worst bib colour (244,116,28) was nearest (252,116,44). These figures precede compression and far-side shading.
- **Offline Chrome 159.** ART.A1 passed 28 switch pairs, 16 stepped variants, the arm / two swings / stow path, rapid interrupts and 97 samples of the 1,813-frame Sequence. The 12 px Idle alpha comparison at F0 and F110 changed 18/49 pixels (36.73%) with coat and 16/42 (38.10%) without on the mannequin. Parts changed 21/44 (47.73%) and 13/35 (37.14%). All exceeded the 10% threshold.
- **Switches.** 2,156 pairs across four drawing modes, ten moves and Sequence paused and playing, including Before / After in both supported modes. 660 switch and mode changes, three Run paces, 220 seeded button presses and 22 arrow presses. Zero console warnings, errors, page errors or network requests.
- **Contact sheets.** 41 study poses per coat state at 360 px plus 94 per coat state at each of 60 and 12 px. The small sheets include every move and armed idle. All 16 FIX-1 evidence pictures are under [sheets/fix1](../../../art/anim/sheets/fix1/).
- **Live playback.** All ten clips appeared and each run reached F1812. In the final headless run I saw 1,796 distinct exposures in 30.195 s for Parts on, 1,812 in 30.218 s off, and 1,235 in 30.225 s for Parts beside Frames. The side-by-side run skipped visible exposures under concurrent browser testing. These are observed presentation counts, with full pose coverage measured separately in the audit.
- **Documentation.** `npm run docs:check` passed all seven size checks. STATUS, DESIGN and DECISIONS were near their caps. The stage note is append-only in this change.

### Height at 360 px

**Both bodies miss the 342–378 px band.** For a like-for-like measure I rendered each unarmed body without coat, sling or club onto transparent canvas at 360/H, using the same projected pose, floor and alpha threshold. This counts every occupied row from top to bottom, including hair, over 96 frames per move per renderer. The skeleton scale was unchanged. Walk is already 11 px short on the mannequin. Flinch already goes 5 px above the ceiling. The paint lowers the top of that range by 1 px and compresses the low pose by another 2 px.

| Move | Mannequin range and extrema | Frames below / above | Parts range and extrema | Frames below / above |
| --- | --- | --- | --- | --- |
| Walk | 331–365, F7 / F77 | 23 / 0 | 331–360, F7 / F76 | 25 / 0 |
| Flinch | 328–383, F56 / F14 | 21 / 4 | 326–382, F56 / F15 | 25 / 4 |

The existing Parts test separately samples just the crown and soles from the painted masks over both coats and applicable armed variants. Those ranges in pixels, including deliberate low poses, are Idle 346–369, Walk 331–360, Run 305–340, Climb 312–364, Swing 267–361, Flinch 327–382, Look behind 346–377, Draw and Stow each 343–368, Turn around 344–367 and Sequence 267–377. The running crouch and flight (F31), ladder haul (F132) and low swing recovery (F68, Sequence F824) are deliberate. The Walk compression and Flinch overshoot remain R9 misses.

### What I saw and where to look

I read the contact sheets with the coat on and off. Frame numbers start at zero. The heavy lids and raised inner brows still look weary in profile, three-quarter and front views.

- [Stride on](../../../art/anim/sheets/fix1/stride-on.png) and [off](../../../art/anim/sheets/fix1/stride-off.png) show Idle F0 and Walk F24, F34 and F82. The single gather stays with the knee. F34 has a separate dark passing shoe. At F82 the bright sole stacks almost exactly on the dark toe. Tone distinguishes the feet at 360 px but their outlines merge at map size.
- [Swing on](../../../art/anim/sheets/fix1/swing-on.png) and [off](../../../art/anim/sheets/fix1/swing-off.png) show F38, F52 and F74. The raised thigh crosses the far flap. The lapel runs into the fold at impact and the fingers cross the shaft. The rear lining makes a second small point behind the hem at F52. The cuff and fist still meet at a narrow wrist at F74.
- [Turns on](../../../art/anim/sheets/fix1/turns-on.png) and [off](../../../art/anim/sheets/fix1/turns-off.png) cover Turn around F17–22 and Look behind F45, F60 and F80. Shirt and neck fill the old hollow. The shoulder cap still shows a rounded edge at F17 and Look behind F60. The boots overlap at F18, snap to a different painted angle at F19 and swap depth around F20. The head switches at F21. The [eyes](../../../art/anim/sheets/fix1/eyes.png) first shift at F14 and reach full lead at F16 in Look behind, ahead of neck motion F19 and the view change F23. Turn around gives F3, F4, F6 and F10 respectively. This is subtle at 360 px.
- [Exit on](../../../art/anim/sheets/fix1/exit-on.png) and [off](../../../art/anim/sheets/fix1/exit-off.png) cover all 25 frames F1616–1640. All 508 planted Climb hand samples overlapped the rung. Both painted hands overlap rungs through F1625, the near hand crosses the upright F1626–30 and opens clear at F1631. The far hand crosses the outside rail F1632–35 and a rung again F1636–40. These are mask contacts. The far reach still looks high around F1620–24 and the near fingers change shape in a single exposure at F1631. The low boot remains below landing level around F1628–32.
- [Other moves](../../../art/anim/sheets/fix1/other.png), 60 px [on](../../../art/anim/sheets/fix1/all-60-on.png) and [off](../../../art/anim/sheets/fix1/all-60-off.png), 12 px [on](../../../art/anim/sheets/fix1/all-12-on.png) and [off](../../../art/anim/sheets/fix1/all-12-off.png). The 12 px rows follow the same order as 60 px. I can follow travel, the strike and the direction change. Armed idle F66/80, Look behind F45–80, Draw F21 and Stow F36–39 lose the specific gesture at 12 px. The earlier Frames comparison still skips the swing return step. It received no work this round.

Checks can be repeated from `art/anim/` with `node review.mjs audit`, `node review.mjs controls`, `node review.mjs live`, `node review.mjs fix1` and `node palette.cjs`. Local logs are in `artifacts/fix1/`. The contact sheets and source records are in the branch.

## ART.A2 FIX-2 · director review build

**No, he still does not hold together in every frame.** The rebuilt figure passes the opening, vest, hair, face and rigid-shoe tests. He changes width in steps as he turns. The arm crossing the body pops to the other side at Turn around F21 and the shoulder assignment changes again at Sequence F1693. There are 68 distinct failing render states in 7,166. The director decides whether to keep this construction.

Open [bench.html](../../../art/anim/bench.html) locally. Choose Parts, pause and use the arrows or scrubber. Try [Before / After at Run F18](../../../art/anim/sheets/fix2/compare.png), then [Layers](../../../art/anim/sheets/fix2/depth.png) and Close-up 3×. The camera follows the whole figure, head and shoulders, either hand, hips or feet. Warm tints are behind the cool ones. On slung Idle and Walk, [Pocketed / Arms free](../../../art/anim/sheets/fix2/choice.png) starts pocketed. The picture shows Idle F0 and Walk F24, with the coat on and off. I would use free arms for the clearer silhouette. Pocketed preserves the scratch and the elbows drawn back.

### Failing frames by rule

Each cell gives FIX-1 / FIX-2 counts. I ran the ownership audit against the unchanged `18c9535` HTML before changing the figure, tested the marked cases, and reran that blob with the final checks. The baseline failure lists match. Each frame counts once per rule, coat and available carry state. The columns contain 960, 384, 176, 360, 312, 384, 576, 108, 120, 160 and 3,626 observations. Turn means Look behind. Pivot means Turn around. Sequence uses its own carry state. [Inclusive ranges for both builds](../../../art/anim/sheets/fix2/ranges.md) split these by coat and carry. R9 counts uninspected default-playback frames separately below. FIX-1 has no complete visual census.

| Rule | idle | walk | run | climb | swing | flinch | turn | draw | stow | pivot | sequence |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 960/0 | 384/0 | 176/0 | 360/0 | 312/0 | 384/0 | 308/0 | 108/0 | 120/0 | 120/0 | 3472/0 |
| 2 | 960/0 | 384/0 | 176/0 | 360/0 | 312/0 | 384/0 | 576/24 | 108/0 | 120/0 | 160/20 | 3626/22 |
| 3 | 336/0 | 131/0 | 56/0 | 0/0 | 115/0 | 144/0 | 220/0 | 42/0 | 46/0 | 79/4 | 1459/4 |
| 4 | 960/0 | 384/0 | 176/0 | 360/0 | 312/0 | 384/0 | 576/0 | 108/0 | 120/0 | 160/0 | 3626/0 |
| 5 | 960/0 | 384/0 | 176/0 | 360/0 | 312/0 | 384/0 | 576/0 | 108/0 | 120/0 | 160/0 | 3626/2 |
| 6 | 480/0 | 192/0 | 88/0 | 179/0 | 156/0 | 192/0 | 288/0 | 54/0 | 60/0 | 80/0 | 1812/0 |
| 7 | 480/0 | 192/0 | 88/0 | 360/0 | 0/0 | 192/0 | 288/0 | 42/0 | 48/0 | 80/0 | 2574/0 |
| 8 | 960/0 | 384/0 | 176/0 | 360/0 | 312/0 | 384/0 | 576/0 | 108/0 | 120/0 | 160/0 | 3626/0 |
| 9 | —/0 | —/0 | —/0 | —/0 | —/0 | —/0 | —/0 | —/0 | —/0 | —/0 | —/0 |
| P1 | 0/0 | 0/0 | 0/0 | 0/0 | 0/0 | 0/0 | 0/0 | 0/0 | 0/0 | 0/0 | 0/0 |
| P2 | 588/0 | 237/0 | 119/0 | 46/0 | 131/0 | 293/0 | 491/0 | 94/0 | 104/0 | 112/0 | 2408/0 |
| P3 | 0/0 | 0/0 | 0/0 | 0/0 | 0/0 | 0/0 | 0/0 | 0/0 | 0/0 | 0/0 | 0/0 |
| P4 | 960/0 | 384/0 | 176/0 | 0/0 | 212/0 | 384/0 | 576/0 | 108/0 | 120/0 | 160/0 | 2894/0 |
| P5 | 0/0 | 0/0 | 0/0 | 0/0 | 0/0 | 0/0 | 0/0 | 27/0 | 30/0 | 0/0 | 57/0 |

- **R2, 66 failures.** The head, waistcoat and boot silhouettes change width by more than 3% as the views swap. Look behind F23, 32, 45, 81, 90, 99. Turn around F10, 14, 17, 21, 25. Sequence F443, 452, 465, 501, 510, 519, 1663, 1667, 1670, 1674, 1678. These are distinct drawings at the same scale. More intermediate views would help. The rule correctly detects the jump.
- **R3, 8 failures.** At Turn around F21 and Sequence F1674, 1693 the near and far drawing orders exchange while parts overlap by more than 2% of the smaller silhouette. The continuous motion has no open interval between the arm and trunk at the switch.
- **R5, 2 failures.** Sequence F1693, both coats. On return from the mirror to local coordinates the named shoulders exchange attachment points on the same chest image. The six-pixel discs still have cover. I counted the change.
- **Limits of the numbers.** [drawn.mjs](../../../art/anim/drawn.mjs) captures actual submitted masks and last opaque owner at alpha ≥128. It measures registered views, not an independent estimate of the painted perspective. Head, boots and open hand have master rulers. Hidden ends use the registered cut sizes and hand swaps use calibrated palm breadth. Those measurements cannot independently establish the anatomy of a generated replacement. The bending coat has its own mesh test. R4 requires order and shared coverage within 17 px of the socket. R6 tests visible vest against the coat silhouette row by row. P2 tests background in joint discs. P4 tests contact rather than finger articulation. P5 uses the painted facial region. Minimum coverage rose from 8.2% to 100% because the face draws last. P3 passes both builds, including the very dark FIX-1 sleeve. Hue alone cannot tell how dark a colour looks. The new far side uses 84% brightness, peak hue shift 0.021° rounded up.

### Construction and motion

- **Nine of ten attempts**, built-in image tool only. Three-quarter master, continuous coat, declined sleeve attempt with no file, breeches and shin, waistcoats, sleeves with loop and coat welt, hand poses, necks and collars, trouser welt. [All eight outputs, references, prompts and choices](../../../art/anim/source/SOURCES.md). No hand repaint. [cut.cjs](../../../art/anim/cut.cjs) keys, cuts, fills rounded hidden margins from the same source fabric and embeds [rig.json](../../../art/anim/rig.json) for offline playback. The 68 existing pictures are unchanged. The player has 121 including 53 new cuts.
- **Fidelity limit.** Heads, relaxed hands and rigid boots come directly from the three masters. Concealed clothing, limbs and closed hands use the referenced extension sheets, including shared cuts for sleeves, seat, thighs and stockings across views. The old club, strap and lining remain. This falls short of extracting every visible part independently from each master. The front seat still reads too round and the same side thigh serves several angles.
- **No accepted motion edits.** The move definitions, solver, projection, join paths, rates and frame counts match the baseline. No edits to the drawn frames. The two parents of the required merge `b748b6d` are `18c9535` and `297f938`. That merge also brought the planner's ART.C1 ROOM-RULES and ROUND-11 documents. The builder diff from the merge is confined to art/anim and this note.
- **Visible registration changes.** In rig units the vest and seat move back by 10 times their respective facing components. The vest adds 0.09 radians of resting lean times facing. Fixed sockets on each vest drive shoulders and hips on the seat drive thighs. The neck aims 8 back and 18 up from the old nape, with the head on the painted neck end. The upper arm aims toward a two-link elbow solution bounded to 12 units from the old elbow for a pocket, rung or club. Other elbows aim 10 back. The sleeve lengths locate the wrist. Pocket aim is 8 back on the near side and 30 back on the far side, 2 up. Arms free replaces the pocket and scratch with a hanging pose and opposing 9° swing.
- **Legs and prop.** Ankle registration shifts 6 back and separates the feet by 6 to 24 per side times facing outside ladder poses. Rigid shoes roll about the low sole with pitch bounded to −1.09 to 1 radians. At the landing the shoe can rise by up to 42 units over 15 units of edge travel starting at 376. Knee aim separates by 7 to 20 per side and can approach the reachable arc by up to 23 units. Those bounds apply to the aim, not the resulting painted joint displacement. The shin seats in the fold. A held club follows the palm. Slung registration and the loop lie 19% and 46% along the anchor-to-tip line. The club is rigid even when the mannequin stretches on impact. The head stays in front during the exchange.

### Regression checks

- **A1** · 176,232 limit tests at 240 Hz with zero failures. 62,812 direction samples, no reversals. Maximum head to chest 59°, chest to boot 43.33°. 14,247 supported, 1,733 caught, longest catch 12 frames, 2,636 ladder samples. 18,616 weapon checks, 6,163 held, 12,453 slung. 306 joins over 5,454 samples, speed ratio 1.445629 and zero slide. 100 interrupts, 10 flinches, latency one frame. Swing peaks F47, 49, 50, 52. Release F48, contact F52 for five exposures, recovery 82/156. 2,098 paired frames with 58,744 points unchanged by coat. A1 browser checked 28 switch pairs, 97 Sequence samples, arm, two swings, stow, draw and rapid interrupts.
- **FIX-1** · 110,312 searches including 2,822 grip checks within the original 25 px radius, zero gaps. 45° maximum painted view difference, no reversals. 3,583 coats, 347,551 edges, 111,073 shared, 2,951,641 scanlines and 968,574,409 texels, zero mesh errors. 508 planted rung holds, zero misses. At the exit both hands overlap rungs F1616–24, then the near hand overlaps an upright through F1632. The far hand still overlaps ladder pixels through F1640.
- **[Reassembly](../../../art/anim/sheets/fix2/reassembly.png)** · 3,093 differing pixels in 29,842 union, 26,749 intersection, **10.36%** against 12%. Mean RGB difference 29.65. Arms open, 360 px, no weapon. Free Idle and Walk add 1,344 audit samples, zero script misses. At 12 px the painted Idle F0 to F110 change is 22/42 on and 21/36 off, over the 10% threshold. Mannequin 18/49 and 16/42.
- **Height still misses 342–378 px.** On the paired unarmed, coat-off test Walk measures 334–359 with 21 short frames against mannequin 331–365 with 23. Flinch measures 327–375 with 40 short against 328–383 with 21 short and four tall. Crown-to-sole ranges in move order over all states are 349–362, 334–359, 305–328, 305–358, 272–360, 327–375, 347–359, 345–360, 345–360, 342–359 and 272–369 px.
- **Palette misses.** Exact 5-bit occupied RGB coverage and worst distance against the model after excluding low chroma were quarter 99.96% / 11.3, shell 99.97% / 8, breeches 99.96% / 8, vest 86.49% / 13.9, tailor 99.93% / 16, hands 99.35% / 19.6, collar 99.93% / 16 and welt 99.99% / 8.
- **Offline Chrome** · 2,750 pairs, 726 mode changes, 1,320 focus combinations, 220 seeded presses and 22 arrows, zero issues. I reran 320 whole-camera cases after including the raised club in the crop. After final landing registration I repeated the affected Sequence matrix, 250 pairs, 66 mode changes, 120 focus combinations, 220 presses and 22 arrows. No console errors or network requests. Live Sequence reached F1812 in all three runs with all ten clips. Parts on showed 1,668 distinct exposures in 30.172 s, off 1,812 in 30.218 s and Parts beside Frames 1,357 in 30.219 s. Playback drops exposures, particularly in the comparison. Use the arrows to judge contact.
- **Evidence** · [190 double-size pages and 165 joint strips](../../../art/anim/sheets/fix2/) cover 2,924 even exposures including both coats. Page names give the first frame, with 16 poses on a full page. Each joint strip has key poses with coat above and without below. There are also 88 key poses per coat at both small scales.

### Visual pass and remaining faults

R9 is a process check. I stepped the ten default clips and Sequence in both coat states through the Parts close-up, 5,846 exposures. I read chronological crops of all 15 visible joint locations at 2×, 87,690 cells in 29 sheets. The cells cover the 12 px diameter of the joint test. I used larger strips and full poses for context and rechecked the changed landing cells. Zero omitted cells is a coverage count. It cannot certify every contour or a joint hidden by another part. The separate armed variants outside Sequence and the arms-free alternatives got the script checks and selected visual comparisons, without a second complete visual census.

- **Idle F0, 118 and 179.** He looks tired. The strap still points into the hair in silhouette. The welt disappears and reappears with the hand, so the pocket looks attached to the hand. The palm keeps its width but the visible length still jumps. See also Sequence F233–235 and F343–345.
- **Walk F24, 34, 58 and 82.** A small pointed edge on the thigh and a round seat are easiest to see without the coat. The swinging boot remains readable at F34. At F82 both shoes overlap heavily and can read as one stepped sole.
- **Run F12–20 and Climb F40–46.** The back arm stays behind. At F18 the outstretched thumb ends abruptly and the shoulder outline is a strong arc. The leather still has a narrow straight edge. The high climbing sleeve comes close to the chin. The rung meets the knuckles but the closed fist looks laid across the bar from some angles.
- **Swing F34–38 and 52–56.** The whole camera now keeps the raised club in view. At contact the shaft almost kisses the post and the coat opening compresses into a dark line. The far fist projects beyond the back like a small separate shape.
- **Flinch F16–18.** I see neck under the jaw instead of daylight. The collar edge is still sharp and the hand changes abruptly as the pocket goes away.
- **Look behind F45–80 and Turn around F17–25.** The legs gather under a wide front coat, the far pocket edge peeks past the body and the club stands upright. Face and feet change view in distinct steps. The switch at F21 and the reset at Sequence F1693 are the most distracting changes.
- **Draw F15–29, Stow F24–43.** The face stays clear, but the hair hides the hand and much of the handoff. Also see Sequence F586–600 and F1108–1124.
- **Sequence F1610–27.** The landing line appears across the ladder before the trailing foot leaves its lower rung. The boot still appears below that line by 51 px at F1610 and 5 px at F1625. Its lowest opaque pixel is one pixel above the line at F1626 through F1640. The final lift adjustment affected only F1615–26. The remaining early crossing needs a clearer relationship between ladder and platform.

From `art/anim/`, run `node drawn.mjs base`, `node tally.mjs base`, `node drawn.mjs` and `node tally.mjs`. Use `node drawn.mjs free idle` and `node drawn.mjs free walk` for the alternatives. Use `node review.mjs` with each of `audit`, `controls`, `whole`, `live` and `fix2`. Use `node contacts.mjs`, `node sockets.mjs` and `node palette.cjs` for the sheets and palette. I ran `node measure.mjs --browser` from a copy with the current HTML and unchanged A1 scripts to preserve prior evidence. Logs and joint-cell sheets are local in `artifacts/fix2/`.

`npm run docs:check` passed all seven files. STATUS, DESIGN and DECISIONS are near their limits. Rebuilding the cuts produced identical bench and rig file hashes.

## FIX-3 — hands, depth and weight

**No. The profile still breaks on some frames.** The club turns with the grip, the ladder fingers wrap over the bar and the hair, coat and sling now move independently. Draw and Stow trade the old hidden hand for a sleeve across the face. The transfer still snaps through the loop. The zero-failure target is missed. This is a review build for the director.

Open [bench.html](../../../art/anim/bench.html) locally, reload if already open and select **Parts**. Pause and step through Swing F37–52, Draw F12–32, Stow F25–43, Climb F46–54 and Walk F80–86. Compare **Physics** on and off in Run, then **Turn: drawn** and **Turn: flip** in Turn around at F19–20. Try both coats and the depth colours. The flip changes the entire projected profile at F20 of 40 without a separate head lead. The drawn turn remains available. The switch compares the drawing modes without changing the motion keys.

### Drawing checks by move

FIX-2 on `8f46005` → FIX-3. Counts are **failing rendered frame variants**. One failure per rule per frame, coat state and carry state, irrespective of how many pixels or parts failed. Both coats, also both carry states where selectable, Run at 3×, effects on, drawn turn. Sequence uses its scripted carry. Head means Turn head, Around means Turn around. Of 7,166 renders per build, 6,620 have head and torso in the same profile. The other 546 are outside this round's totals. The first profile frame after a turned view still counts against its preceding frame. [Exact ranges by state](../../../art/anim/sheets/fix3/ranges.md) include the baseline. The old layer, joint and carry tests are separate from the new, narrower rows.

| Rule | Idle | Walk | Run | Climb | Swing | Flinch | Head | Draw | Stow | Around | Seq | Total |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Profile variants | 960→960 | 384→384 | 176→176 | 360→360 | 312→312 | 384→384 | 272→272 | 108→108 | 120→120 | 100→100 | 3444→3444 | 6620→6620 |
| 1 Directions | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| 2 Size | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 4→4 | 0→0 | 0→0 | 4→4 | 4→4 | 12→12 |
| 3 Layers | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→2 | 0→2 | 0→2 | 0→3 | 2→8 | 2→17 |
| 3 Arm, club, boots | 19→0 | 0→0 | 0→0 | 152→0 | 53→0 | 0→0 | 0→0 | 40→0 | 46→0 | 0→0 | 344→0 | 654→0 |
| Boot overlap¹ | 960→960 | 36→12 | 0→0 | 12→12 | 70→70 | 204→204 | 272→272 | 108→108 | 120→120 | 84→84 | 1350→1298 | 3216→3140 |
| 4 Insertion | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| 5 Joints | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 2→2 | 2→2 |
| 5 Grip and wrap | 480→0 | 192→0 | 88→0 | 360→0 | 312→0 | 192→0 | 136→0 | 66→0 | 72→0 | 50→0 | 1414→0 | 3362→0 |
| 5 Wrist | 14→0 | 0→0 | 46→0 | 0→0 | 2→0 | 97→0 | 0→0 | 27→0 | 31→0 | 0→0 | 364→0 | 581→0 |
| 6 Vest | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| 7 Carry | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| 7 Weight | 960→0 | 384→0 | 176→0 | 360→0 | 312→0 | 384→0 | 272→0 | 108→0 | 120→0 | 100→0 | 3444→0 | 6620→0 |
| 8 Integrity | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| 9 Enlarged rows² | 480 | 192 | 88 | 360 | 312 | 192 | 288 | 108 | 120 | 80 | 3626 | 5846 |
| 10 Details | 264→0 | 192→0 | 130→0 | 276→0 | 90→0 | 182→0 | 72→4 | 56→0 | 60→0 | 50→4 | 1778→4 | 3150→12 |
| 11 Collar and face | 169→0 | 50→0 | 176→0 | 272→0 | 159→0 | 165→0 | 20→0 | 6→0 | 9→0 | 0→0 | 996→0 | 2022→0 |
| 11 Panels | 288→0 | 192→0 | 88→0 | 180→0 | 153→0 | 192→0 | 136→0 | 54→0 | 60→0 | 44→0 | 1656→0 | 3043→0 |
| 12 Jumps | 8→2 | 0→8 | 40→36 | 3→12 | 14→10 | 6→8 | 4→4 | 32→38 | 28→34 | 12→12 | 191→194 | 338→358 |
| P1 Garment | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| P2 Hollow | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| P3 Hue | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| P4 Contact | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| P5 Face | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→8 | 0→10 | 0→0 | 0→18 | 0→36 |
| Any rule³ | 960→2 | 384→8 | 176→36 | 360→12 | 312→10 | 384→8 | 272→4 | 108→38 | 120→34 | 100→12 | 3444→194 | 6620→358 |

¹ Informational. More than 35% of the far boot back picture overlaps the near one. Standing still often qualifies. FIX-2 already got boot order right at Walk F82. The extra overlap measure reproduced the visual problem there. It would be misleading to count that as an inverted layer.

² Coverage of current sheets, including turns. [372 WebPs](../../../art/anim/sheets/fix3/) contain 2,923 frames twice, 29,230 crops in all. Each file starts at the numbered frame and runs down for up to 16 rows. Left to right are head and shoulders, near hand, far hand, hips and feet. Each 2,488 × 672 row comes from a 1,080 px figure (3 × 360). I checked page counts, dimensions, crop bounds and both coats. I stepped through the chronological contact sheets at reduced scale and examined selected problem areas at native 3×. I did not inspect all 29,230 crops at native resolution. The WebPs are lossy review copies. The pixel checks use the live canvas.

³ Unique variants with any scripted failure, excluding the overlap diagnostic. The pulse test is shared across frames. FIX-2 had no such simulation, so all its profile rows fail weight by construction. That total cannot measure visual improvement. The jump count actually rose from 338 to 358. No zero-failure claim follows from the browser or A1 results.

**How to read the tests.** The checks use transformed artwork, alpha masks, draw order and local picture coordinates at 360 px. The baseline probes catch Walk F2 detail movement, F82 overlap, armed coat-off Walk F0 and Swing F49 collar, Run F14 back panel, Run F12 wrist, Swing F37 and Stow F27 arm depth, Swing F49 and Climb F50 grip, and Turn around F25 jumps. On the older art there is no separate palm/bar sandwich and some hair belongs to the head mask. Grip and collar counts include those differences. The collar opening, face box and coat vent are calibrated masks, not a general cloth collision solver. Rule 10 tests separate attachments for disappearance and sliding over 0.3 px. Buttons and other fixed marks travel inside their texture. Occlusion can still hide them.

The hand's drawn axis must agree with the shaft or bar within 5°. The grip needs actual palm/item/finger overlap. On the ladder the finger fold must also land between the rung edges. A single plane is measurable in a flat picture. Flexion uses 60° for the two holding views and sideways deviation uses 25° for open and fist. Rule 12 flags movement over 6 px relative to a parent, rotation over 20°, or image/depth changes during overlap. Only named hand picture swaps in `rig.json` are exempt. The turn boundary can change the parent picture. An abrupt angular change during the accepted swing can also fail. Both remain in the figures.

### Thirteen notes and where to look

| # | Director's concern | What to inspect |
|---|---|---|
| 1 | Pockets move or disappear | Idle F0 and Walk F2–10. Parts rests with both arms free. No interactive pocket, separate welt or Pocketed control. Historical mannequin and comparison drawings keep their original reference poses. |
| 2 | Wrong grip direction | Armed Idle F0 and Swing F37. The knuckles follow the diagonal of the handle. The shaft sits behind the fingers and ahead of the palm. |
| 3 | Boot order | Walk F82. The painted passing foot separates further and stays in front, but still reads close to the supporting shin. Overlap remains high at F33 and F85–86. |
| 4 | Head over swinging arm | Swing F37–48. The near sleeve and weapon now pass in front of the hair. At least 66.8% of the measured face stays visible through Swing. |
| 5 | Fixed back flap | Walk F34, Run F18 and Swing F52. The back return bends on the leg side of the vent, behind both legs. It gets thin enough to look like a cord between the legs. |
| 6 | Hand does not turn with club | Swing F48–52. The grip follows the entire arc. It still turns very quickly through contact. |
| 7 | Head hides hand at stow | Stow F26–28, F36 and F42–43. The hand is in front while holding. The sleeve hides nearly the whole face around F27. The club changes depth across the loop and hair at F36. Draw does the reverse at F21. |
| 8 | Wrist to forearm | Run F12, Flinch F14–19 and Swing F50–52. The elbow now gives first. The wrist still looks heavily flexed at impact even inside the limit. |
| 9 | Ladder grip | Climb F25, F50, F101 and Sequence F1531. The hooked fingers come over the rung. The hand stays curled between contacts and during departure around Sequence F1635–40. |
| 10 | Head and neck through coat | Run F14, Swing F49 and Climb F101. The chest carries the collar back and front around the neck. The side jaw reads clearly against the lapel. |
| 11 | Turning | Turn head F99, Turn around F19–27, Sequence F519 and F1678–93. The drawn angles and neck still change abruptly. Flip avoids the intermediate drawings but visibly reverses in one frame. No corrective turned artwork this round. |
| 12 | Detail jumps after turn | Turn around F25 and Sequence F1678. The pocket jump is gone. The belt and strap still change registration against the returning profile vest. |
| 13 | Awkward holder and stick | Walk F12–38, Run F18, Draw F20–21. The chest strap, short tether and split loop carry the stick. The tether looks stiff and almost horizontal. The buckle goes under the sleeve and the stick tip can disappear into the hair. |

**Other things I saw.** Idle F145–160 reads like a fist near the mouth during the scratch. Run F30 coat off has a shorter, less round seat but a hard tan ledge below the vest. At Sequence F234–240 the far hand no longer floats ahead of the hip. It can disappear altogether behind the body. The line of the landing still cuts across the departing foot at Sequence F1610–25. The front sleeve crowding the face is most severe in Draw F14–15 and F28–29 and Stow F26–28 and F42–43. Minimum face visible is 4.2% and 0.5% respectively against the 60% test. Sequence repeats this at F585–586, F599–600, F1108–1110 and F1124–1125. The club transfer changes order at F592 and F1118. At F1693 the figure changes sides entering Walk and the shoulder and layer checks both fail. Check the far shin at Walk F34 and F38 and both arms at Run F9–12 and F31–34 for quick reversals.

### Motion, drawings and replay

I left the accepted skeleton, timing, ladder targets, stance keys, weapon keys and Frames alone. These are the visible adjustments in Parts.

- Free hands ease out of the old rest targets. The wrist aim shifts back by 26 near and 22 far and drops 10 drawing units at full relaxation, with opposite arm swing in Walk. Elbows solve for the painted arm lengths, grip angle and wrist limits. The held club registers at the resulting hand. The ladder uses longer exposed sleeve lengths from the same painted overlaps and a separate contact pin on the rung.
- I redirected the near arm around the nose during Draw F11–34 and the reverse interval in Stow (roughly F21–47), with upper-arm offsets between −18° and +24° and lower-arm offsets up to 32°. Swing F32–51 backs the elbow off by up to 6°. Climb caps the raised upper arm at 111° with local adjustments at F46–54 and F97–105 and turns the free forearm up to 20° at F21–32. Stow still obscures the face for three consecutive frames. Further rerouting would change the handoff substantially.
- Walk widens the painted shoe spacing by up to 12 units per side when the ankles pass and lifts an airborne shoe by up to 11. This is a visible change to shoe placement. A1 slide measures the original contacts. It does not certify the painted soles.
- Physics on is the default for Parts profiles. Seven bounded damped angular responses run at 60 Hz from anchor acceleration, with the stick following the holder and the hem following the back panel. The return also follows the rear knee. Walk and Run warm up for whole cycles covering at least 200 frames. Scrubbing reads the same cache. Physics off uses the earlier hang calculation with the new art. The drawn turns use their existing projection. Flip only mirrors the side view at the midpoint.
- **Two of eight generations**, both first takes with the built-in tool. [Hands](../../../art/anim/source/f3-hands.png) supplied the club grip and ladder hook. [Sling](../../../art/anim/source/f3-sling.png) supplied strap, tether and loop. [Prompts and choices](../../../art/anim/source/SOURCES.md) are beside the originals. Existing paint supplied the scripted panel split, hair mass, lock and seat. No new external tool, service or key.

| Loose part | First overshoot F | Settled by F | Walk range ° | Run range ° | Changed pixels from +4° at Walk / Run F0 |
|---|---|---|---|---|---|
| Holder | 12 | 30 | 11.36 | 24.00 | 3392 / 2974 |
| Stick | 16 | 29 | 7.30 | 21.64 | 3378 / 2859 |
| Back | 13 | 25 | 9.25 | 23.30 | 9532 / 9601 |
| Front | 11 | 30 | 12.16 | 23.69 | 8821 / 8833 |
| Hem | 10 | 28 | 6.88 | 27.43 | 9197 / 9278 |
| Hair | 10 | 18 | 6.07 | 16.00 | 2702 / 2747 |
| Lock | 8 | 23 | 11.98 | 28.00 | 555 / 561 |

The stop test applies a single −6 horizontal acceleration pulse then zero input through F40. Settled means within 0.1° for the remainder. This tests each response independently. Worst extra-step displacement at the seam is below 0.000001 px in both cycles. At 360 px, substituting that actual extra physics step on the same F0 body changed zero pixels in both moves. Clearing and rebuilding the cache also changed zero. The last column tests whether the simulated values affect real drawn pixels.

### Other checks and reproduction

- A1 at 240 samples/s passed 176,232 joint-limit checks, zero violations, zero measured planted slide, at least two ladder contacts and 18,616 weapon checks (6,163 held and 12,453 slung). Chrome offline passed the original 28 switch pairs. Sequence has 1,813 frames.
- The full offline matrix exercised 2,992 pairs, 748 view changes, 1,452 focus combinations, 220 seeded button clicks and 22 arrow presses. I repeated the matrix in six groups on the final art, including Physics and Turn. Whole-camera checks covered 352 cases. Zero browser errors, warnings or external requests. The small previews cover 88 keys. At 12 px Idle changes 21/42 mask pixels coat on and 17/35 off.
- Reassembly differs by 3,396 of 30,020 silhouette pixels, **11.31%** against 12%. Intersection 26,624, mean RGB difference 28.30. The separate coverage audit found zero holes in 110,312 joint probes over 7,166 poses, 2,822 held samples, 508/508 rung contacts, 45 direction samples and zero reversals. Zero mesh errors on 3,583 coats and 3,349 returns, 672,404 edges and 214,892 shared edges. A covered joint can still change registration.
- Height ranges at 360 px including low poses were Idle 347–362, Walk 330–357, Run 302–326, Climb 305–350, Swing 268–358, Flinch 325–367, Turn head 345–359, Draw and Stow 343–358, Turn around 342–358 and Sequence 268–362. The old height band flags 2,744 short and zero tall variants. This includes the crouch at Swing F68 and Sequence F824. Maximum measured shade hue change rounded to 0.02°.
- From `art/anim/` run `node drawn.mjs base`, `node tally.mjs fix3 base`, `node drawn.mjs`, `node tally.mjs fix3`, then `node review.mjs` separately with `audit`, `controls`, `whole` and `fix3`. Use `node inspect.mjs` for all pages or append a move and start/end frame on 16-frame boundaries. I ran `node measure.mjs --browser` on an identical bench copy with the unchanged A1 scripts to preserve earlier sheets. Logs are local under `artifacts/fix3/`.
- The implementation diff from the planner merge is confined to `art/anim/` and this note. The requested merge itself also carried the planner's ART.C1 review. No changes under `src/`.
- `npm run docs:check` passed all seven files. STATUS, DESIGN and DECISIONS remain near their size limits. The staged diff passed the whitespace and path checks.

## FIX-4 · On his back, and in the turn

**No. He does not hold up in every frame.** The keeper follows the chest, the hand reaches the handle clear of the leather and the moving hair no longer carries a second eye. The worst remaining problems are the flying feet, the change of silhouette in the turn and the weight on recovery. The zero-failure target was missed. This is a build for review.

Open [bench.html](../../../art/anim/bench.html) directly, reload if it was already open and check for **FIX-4**. Use Parts, Physics on, drawn turn, single frames. Try Look behind and Turn around with Put-away weapon set to Stick, then Staff and Shield. The four plain alternatives are stowed stand-ins only. Draw always takes out the painted stick. Compare the coat both ways. Try Swing F49–53 and Sequence F1395–1430 with the hand focus. The flip, Mannequin and Frames remain comparisons.

### Drawn audit, including turns

FIX-3 (`1fe02e5`) → FIX-4. A count is the number of failing frame variants for that test, once per frame, coat and available carry state. Sequence supplies its own carry state. Head means Look behind, Around means Turn around. Zero-based [ranges by state for both builds](../../../art/anim/sheets/fix4/ranges.md) include every miss. The totals include all orientations. The Step 0 baseline reproduced all 13 marked test locations in `tally.mjs`. The old turn already had intermediate pictures. The check that caught Turn around F25 was full profile at only about 141°.

| Rule | Idle | Walk | Run | Climb | Swing | Flinch | Head | Draw | Stow | Around | Seq | Total |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Frame variants | 960→960 | 384→384 | 176→176 | 360→360 | 312→312 | 384→384 | 576→576 | 108→108 | 120→120 | 160→160 | 3626→3626 | 7166→7166 |
| 1 Body views | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| 1/5 Turn sockets | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 304→0 | 0→0 | 0→0 | 60→0 | 182→0 | 546→0 |
| 1 Feet | 0→0 | 304→112 | 176→136 | 278→278 | 252→108 | 188→72 | 340→0 | 0→0 | 0→0 | 76→68 | 2256→1312 | 3870→2086 |
| 2 Size | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 164→172 | 0→0 | 0→0 | 32→48 | 98→110 | 294→330 |
| 3 Layers | 0→0 | 0→0 | 0→0 | 0→12 | 0→0 | 0→0 | 6→0 | 2→2 | 2→2 | 11→4 | 14→22 | 35→42 |
| 3 Arm and boots | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 2→0 | 0→0 | 0→0 | 1→0 | 0→0 | 3→0 |
| 3 Waistcoat | 35→0 | 1→0 | 0→0 | 40→0 | 17→0 | 49→0 | 0→0 | 21→0 | 24→0 | 0→0 | 172→0 | 359→0 |
| Boot overlap¹ | 960→960 | 12→12 | 0→0 | 12→14 | 70→70 | 204→212 | 576→308 | 108→108 | 120→120 | 104→96 | 1460→1306 | 3626→3206 |
| 4 Insertion | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| 4 Cuff | 476→0 | 192→0 | 88→0 | 0→0 | 219→0 | 192→0 | 288→0 | 58→0 | 61→0 | 80→0 | 843→0 | 2497→0 |
| 5 Joints | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 2→2 | 2→2 |
| 5 Grip and wrap | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 8→0 | 0→0 | 8→0 |
| 5 Wrist | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| 6 Vest under coat | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→10 | 0→0 | 0→0 | 0→2 | 0→6 | 0→18 |
| 7 Carry order | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| 7 Back mount | 960→0 | 384→0 | 176→0 | 360→0 | 312→0 | 384→0 | 576→0 | 108→0 | 120→0 | 160→0 | 3626→0 | 7166→0 |
| 7 Weight | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| 8 Integrity | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| 8 Hair | 960→0 | 384→0 | 176→0 | 360→0 | 312→0 | 384→0 | 272→0 | 108→0 | 120→0 | 116→0 | 3452→0 | 6644→0 |
| 8 Boot | 960→0 | 384→0 | 176→0 | 360→0 | 312→0 | 384→0 | 576→0 | 108→0 | 120→0 | 160→0 | 3626→0 | 7166→0 |
| 9 Reviewed rows² | 480 | 192 | 88 | 360 | 312 | 192 | 288 | 108 | 120 | 80 | 3626 | 5846 |
| 10 Details | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 16→0 | 0→0 | 0→0 | 16→0 | 16→0 | 48→0 |
| 11 Collar | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 195→0 | 0→0 | 0→0 | 42→0 | 119→0 | 356→0 |
| 11 Panels | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 134→0 | 0→0 | 0→0 | 22→0 | 78→0 | 234→0 |
| 12 Jumps | 2→2 | 8→24 | 36→90 | 12→48 | 10→22 | 8→16 | 24→32 | 38→34 | 34→30 | 60→56 | 228→436 | 460→790 |
| 12 Arrival | 0→0 | 0→0 | 0→0 | 212→0 | 0→0 | 0→0 | 0→0 | 6→0 | 8→0 | 0→0 | 364→0 | 590→0 |
| 12 Turn order | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 8→0 | 6→2 | 14→2 |
| 13 Palm or back | 960→0 | 384→0 | 176→0 | 360→0 | 312→0 | 384→0 | 432→0 | 108→0 | 120→0 | 144→0 | 3546→0 | 6926→0 |
| 14 Balance | 30→0 | 59→55 | 17→20 | 0→0 | 15→12 | 54→23 | 91→2 | 17→5 | 19→6 | 28→39 | 400→247 | 730→409 |
| P1 Garment | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| P2 Hollow | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| P3 Hue | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| P4 Contact | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| Any rule³ | 960→2 | 384→129 | 176→158 | 360→278 | 312→115 | 384→84 | 576→181 | 108→37 | 120→33 | 160→80 | 3626→1580 | 7166→2677 |

¹ More than 35% of the far boot covered by the nearer one. This also happens at rest. The depth check separately catches reversed order.

² Counts of exported rows reviewed in contact sheets, not a zero-miss score. There are 2,923 frame numbers across the moves and Sequence, 5,846 coat rows and 29,230 part windows in 372 WebP pages. Open `art/anim/sheets/fix4/<move>/off-xxxx.webp` or `on-xxxx.webp` with the frame rounded down to a multiple of 16. Each row is a 3× crop of the head, near hand, far hand, hips and feet in that order. The strips below use the director's coat-off view. Each has FIX-3 above FIX-4.

³ Union of the automated failures, excluding the overlap diagnostic. A row can fail many rules. A dirty attachment counts every time it is used, even if the stray pixels are hidden. P5 is withdrawn. No penalty for a sleeve crossing his face.

### Twelve notes in the director's order

| Strip | Where to stop | What I see |
|---|---|---|
| [1. Face crossing](../../../art/anim/sheets/fix4/notes/01.webp) | Draw F14–15, F28–29 and Stow F26–27 | The arm passes across the eyes. I removed the face avoidance. The hand still closes fast at the catch. |
| [2. Look behind](../../../art/anim/sheets/fix4/notes/02.webp) | F32, F44–45, F64, F81, F99 | The shoulders, hips and head now have measured sockets. The neck looks long in F64. The stick follows the carrier but disappears too far behind the front silhouette. I cannot consistently read both ends past shoulder and hip. |
| [3. Hand outside cuff](../../../art/anim/sheets/fix4/notes/03.webp) | Swing F0, F46, F53 | The grip clears the lip. A narrow strip of wrist shows inside the sleeve. The cuff edge is still square. |
| [4. Far hand](../../../art/anim/sheets/fix4/notes/04.webp) | Swing F50–76, especially F53 | Palm-side fist. More sleeve shows behind the body. The arm is quite straight at full reach. |
| [5. Second face](../../../art/anim/sheets/fix4/notes/05.webp) | Swing F48–52, especially F49 | Confirmed before recutting. The lock took a strip of eye and brow and the hair took ear pixels. Both now stay on the skull. Watch the hard boundary behind the ear. |
| [6. Heel](../../../art/anim/sheets/fix4/notes/06.webp) | Walk F33–37, F80–86 | The boot contained the start of the master shin. The moving shank also carried a rim. The two boot halves were already registered. The cuts now meet under the leather. The two shoes still overlap at F82. |
| [7. Balance](../../../art/anim/sheets/fix4/notes/07.webp) | Flinch F26–40, then F56 | The rear sole catches the recoil at F28. He still falls behind the support during the recovery. |
| [8. Ladder palm](../../../art/anim/sheets/fix4/notes/08.webp) | Sequence F1395, F1402, F1414 | The reaching hand shows its palm. The straight rung across the open hand and cuff can look very blunt. |
| [9. Rung approach](../../../art/anim/sheets/fix4/notes/09.webp) | Sequence F1411, F1424–1430 | Open behind the rung, hooked across it at contact. The change of fingers at F1430 is abrupt and the hook looks shallow. |
| [10. Turn around](../../../art/anim/sheets/fix4/notes/10.webp) | F14, F17, F20–22, F24–27 | There is a front hold and a second quarter view before profile. The arm contour, boots and near/far order still jump, especially at F22. |
| [11. Vest over seat](../../../art/anim/sheets/fix4/notes/11.webp) | Walk F87, Draw F16, Flinch F29, Swing F35–38 | The green tips cover the tan seat. Swing F37 still shows a straight tan cut at the back below the vest, even with the layers in the right order. |
| [12. Boot direction](../../../art/anim/sheets/fix4/notes/12.webp) | Walk F12, F32, F82 and Turn around F17, F24 | The lifted boot pitches with the stride. On the return and crossing step the toe still points sideways relative to the moving ankle. |

### Where the build still fails

**2,677 / 7,166 variants fail at least one rule.** Feet improved from 3,870 to 2,086 misses but the jump count rose from 460 to 790. Turning the boots with the leg introduces fast pitch changes and shifts the shins. Examples include Walk F34–38, Run F14–21, Climb F22–87 and Swing F48–52. Balance still fails in Flinch F16 and F55–63 and Turn around F17–20 and F24–31. The new poses can pass through the right point without arriving smoothly.

The size flags include the front open hands in Look behind F45–80 and the head, vest and boot swaps. The layer flags include cuff changes in Climb F18, 48, 68, 97, 123 and 144, the club at Draw F21 and Stow F36 and the body exchange at Turn around F22. The worn vest escapes its mask in Look behind F44 and F81–84, Turn around F21 and Sequence F464, F501–504 and F1674. At Swing F53 and F60 the lower return is wider but a thin strip of mauve still ends abruptly over the tan leg. At Sequence F1693 the turn hands off to mirrored walking. Both shoulder identities and the view index change. The painted face stays left through F1692–1694. I kept both failures for each coat state.

**Rule 9 is incomplete at full enlargement.** I stepped through the exported rows as reduced contact sheets with both coats and reviewed all 12 comparison strips. I also inspected these specific areas from the final pages at native 3×. All other part windows were **not** opened individually at 3×. Reduced views can hide small faults.

- Coat off — Swing F0 near hand, F37 hips, F49 head, F53 far hand. Walk F12 and F82 feet, F87 hips. Run F14 feet. Flinch F28 feet. Look behind F64 head. Draw F15 head and F19–21 near hand. Stow F35–36 near hand. Turn around F17 hips and F22 and F24 feet. Sequence F1395, F1411 and F1429–30 far hand, F1693 hips.
- Coat on — Climb F18 far hand. Swing F49 head, F53 far hand and F53 and F60 hips. Look behind F44 hips and F81 neck. Draw F21 near hand. Turn around F21 hips. Sequence F1692–94 head.

### Motion and art changes

No A1 keys, timing, weapon states, joins or simulation files changed. These are changes to what Parts draws. They can move a painted joint away from its mannequin mark.

- I kept the drawn turn. The three chest registrations use the approved turnaround. The stowed angles relative to the chest are −12°, −18° and −48° for side, quarter and front, mirrored on the other side. The side lean adds to that angle. The corresponding fractional vest anchors are (0.114, 0.217), (0.120, 0.192) and (0.660, 0.153). The keeper uses a piece of the old sling. The old level strap and cup are gone from playback. The chest strap stays on one route and the keeper leaves with the stowed state. I applied the existing lag in the turned views too and limited weapon sway to 6°.
- Draw eases the grip to the anchor over nine frames on either side of F21. Stow reverses that reach around F36. The open fingers approach higher, with up to 28 drawing units of lift, then close at the exchange. No extra detour around the face. The free ladder hand opens behind the nearest bar. On contact the palm goes behind the bar, fingers above it and clear of the cuff. I used the far palm on reaches and counters, backs for both hands facing front at rest.
- Swing uses more of the far sleeve from F39–100. The arm aims back toward −76° and the wrist target reaches 42 units farther back, with full counterweight F50–76. The coat return uses a wider cut, follows the knee and rides higher between the legs. The front vents sit behind the legs. The seat sits four units lower with more of the vest tilt, 65% normally and 90% in Swing.
- Look behind uses the original turn timing, with less chest tilt, the neck following the vest and the arms and legs seated on the turned views. The new foot spacing is 29 units either side at quarter view and 37 at front. Turn around changes chest pictures at F14, 17, 22 and 27, with the last profile deferred until 157.5°. Head changes at F10, 14, 19 and 23. The feet keep independent yaw. The crossing stance eases in and out and the knees follow it.
- Flinch eases the rear ankle back from F16 to F26 to x = −106 instead of about −87. It holds through F54 and rejoins by F68. The knee follows the foot. Planted soles sit flat. Airborne pitch blends toward the ankle path over two frames either side, limited by the ankle range. I kept a forward-facing foot when the shin retreats and kept ladder pitch on the rung. Those choices miss the literal direction test. Painted feet can slide even when the skeleton reports zero.
- **One built-in generation out of twelve**, first attempt, [four palm views](../../../art/anim/source/f4-palms.png). Open, fist, stick and rung. [Prompt and choice](../../../art/anim/source/SOURCES.md) recorded with the source. All other changes use existing art cut by script or the four code stand-ins. No paid or keyed service, installation or new frame art.

### What the checks establish

- The view test uses 3 px shoulder, 4 px hip and 2 px neck tolerances. The joint check also requires both layers under a 6 px radius around the painted pivot. The hand test compares pose and depth with the picture's palm/back tag. These checks cannot decide whether an artist drew a convincing palm. Hair and boot tests check the known contamination zones at both limits plus boot registration. They cannot identify every foreign pixel on an arbitrary drawing.
- Feet use the painted shin end above 0.5 px travel, a 25° cone in flight and 3° from level when planted. Balance uses opaque pixel centre and the lowest two pixels of the soles, or an airborne step toward the fall. A ladder is supported by rungs. The jump test includes parent-relative motion above 6 px, rotation above 20°, and overlapping changes of image or order outside the declared swaps. Some of these are deliberate exchanges. I kept them in the counts.
- **Carry passed** for 21,720 stowed draws. Each of the five weapons had 4,344 placements across the five headings (3,972 / 136 / 164 / 20 / 52), both coats. Worst anchor error 0.000018 px, maximum sway 6°, no depth errors. The picture test for the painted stick also found no daylight over 4 px. At Draw F21 the carry mark is within 0.00001 px. Stow F35 is within 1.753 px and F36 is stowed. A correct mount can still disappear behind the body.
- **[Reassembly](../../../art/anim/sheets/fix4/reassembly.png) passed** at 3,154 / 29,791 differing pixels (10.59%, limit 12%), 26,637 common pixels, mean RGB difference 28.91. Mesh errors 0 across 3,583 coats, 3,583 returns, 695,102 edges and 222,146 shared edges. 2,822 held samples and 508 / 508 ladder holds. Maximum head versus chest 45°, zero reversals.
- **Original joint probe failed.** In 820 of 110,312 probes the two pictures had no common ink within 25 px of the original mannequin mark. Look behind contributes 488, starting at F32 ankle and F33 knee. Other first misses include Swing F45 wrist, Draw F21 and Stow F34 stick, Turn around F14 knee and F24 wrist, Sequence F452 ankle, F453 knee, F592 grip, F801 wrist and F1679 elbow. The relocated painted pivots are checked separately. These counts do not mean 820 visible holes.
- Height ranges at 360 px including crouches are Idle 347–362, Walk 330–357, Run 305–329, Climb 305–350, Swing 271–358, Flinch 325–367, Look behind 345–365, Draw and Stow 343–358, Turn around 342–360 and Sequence 271–365. The older height band flags 2,576 short and zero tall. Maximum shade hue change approximately 0.01°.
- **A1 passed** at 240 samples/s. 176,232 joint limit checks, zero failures. No measured planted slide. 18,616 weapon checks (6,163 held, 12,453 slung), 2,098 paired frames and 58,744 points unchanged by clothes. 306 joins, 5,454 samples, peak speed ratio 1.446, 100 interrupts and ten flinches with one-frame latency. The original offline 28 switch pairs passed.
- **Offline bench** across six groups. 2,992 switch pairs, 748 changes, 1,452 focus combinations and 1,320 menu combinations including play and pause. Each group also exercised 220 seeded clicks and 22 arrows. Whole-figure camera 352 cases. No browser warnings, errors or external requests. [Small](../../../art/anim/sheets/fix4/all-12-on.png) and [60 px](../../../art/anim/sheets/fix4/all-60-off.png) previews cover 88 keys. At 12 px Idle changes 20 / 40 mask pixels with the coat and 16 / 33 without.

### Standing motion rules

P means pass, F means a miss on the painted result. A dash means there is no shared turn (3), strike (4), or move boundary (8) in the isolated clip. Rules 5 and 6 score timing and continuity of state. Rule 10 is a visual judgment. At 12 px I cannot reliably distinguish reaching for the stick from putting it back on an isolated frame.

| Rule | Idle | Walk | Run | Climb | Swing | Flinch | Head | Draw | Stow | Around | Seq |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 Weary | P | P | P | P | P | P | P | P | P | P | P |
| 2 Balance | P | F | F | P | F | F | F | F | F | F | F |
| 3 Shared turn | – | – | – | – | – | – | P | – | – | F | F |
| 4 Counterweight | – | – | – | – | P | – | – | – | – | – | P |
| 5 Hold and snap | P | P | P | P | P | P | P | P | P | P | P |
| 6 Prop continuity | P | P | P | P | P | P | P | P | P | P | P |
| 7 Loose layers | P | P | P | P | P | P | P | P | P | P | P |
| 8 Joins | – | – | – | – | – | – | – | – | – | – | F |
| 9 Model | P | P | P | P | P | P | F | P | P | F | F |
| 10 Small | P | P | P | P | P | P | F | F | F | P | F |

The head stays within the angular rule. I marked the full-body turn down for the visible simultaneous swaps. Small Look behind is particularly hard to distinguish from the other turn. The Sequence mark includes the changes at the ladder and the return to profile.

### Reproduce

From `art/anim/` run `node drawn.mjs base`, `node tally.mjs fix4 base`, `node drawn.mjs`, `node tally.mjs fix4`, `node inspect.mjs` and `node strips.mjs`. Run `node review.mjs` separately with `carry`, `audit`, `controls`, `whole` and `fix4`. I ran `node measure.mjs --browser` with identical bench and A1 scripts in a scratch directory so the old sheets stay intact. The audit exits with a failure on the mannequin probes. Read the actual per-rule counts even when a script exits successfully. Logs are local under `artifacts/fix4/`.

The implementation diff from the merge is confined to `art/anim/` and this note. The required planner merge also brought ART.C1 documents. No `src/` changes. `npm run docs:check` and staged whitespace and path checks passed.

## ART.A2 FIX-5 · flip and painted joins

**No.** The turn now finishes facing the right way and the hands curl before contact. Look behind still changes face abruptly. The return arc of the running boot, some cuffs and the stick crossing the face still give him away at 3×. These are builder findings for the director to judge.

### Motion rules on the painted result

Each cell reads FIX-4 → FIX-5. P means I judge the rule met, F means a miss and – means the move has no such event. Head means Look behind, Around means Turn around, Seq means Sequence. All frames start at zero.

| Rule | Idle | Walk | Run | Climb | Swing | Flinch | Head | Draw | Stow | Around | Seq |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 Weary | P→P | P→P | P→P | P→P | P→P | P→P | P→P | P→P | P→P | P→P | P→P |
| 2 Balance | P→P | F→F | F→F | P→P | F→F | F→P | F→F | F→F | F→F | F→P | F→F |
| 3 Shared turn | – | – | – | – | – | – | P→P | – | – | F→P | F→P |
| 4 Counterweight | – | – | – | – | P→P | – | – | – | – | – | P→P |
| 5 Hold and snap | P→P | P→P | P→P | P→P | P→P | P→P | P→P | P→P | P→P | P→P | P→P |
| 6 Prop continuity | P→P | P→P | P→P | P→P | P→P | P→P | P→P | P→P | P→P | P→P | P→P |
| 7 Loose layers | P→P | P→P | P→P | P→P | P→P | P→P | P→P | P→P | P→P | P→P | P→P |
| 8 Joins | – | – | – | – | – | – | – | – | – | – | F→F |
| 9 Model | P→P | P→P | P→P | P→P | P→P | P→P | F→F | P→P | P→P | F→P | F→F |
| 10 Small | P→P | P→P | P→P | P→P | P→P | P→P | F→F | F→F | F→F | P→P | F→F |

The head leads the turn. The face still pops on the drawn look. The ladder entry and exit and the change of hand shape over the hair keep the Sequence from reading cleanly. At 12 px I still need the direction of playback to tell Draw from Stow.

### Drawing rules and planner rules

A cell counts failing frame variants in `763ad40` → FIX-5 for a single test. Each coat state counts separately, as do armed and unarmed versions where available. Sequence has its own state. Counts overlap. [Ranges by move, coat and carry](../../../art/anim/sheets/fix5/ranges.md) give the exact frames. P5 remains withdrawn. The new checks were run against the original FIX-4 bench before changing the drawing.

| Rule | Idle | Walk | Run | Climb | Swing | Flinch | Head | Draw | Stow | Around | Seq | Total |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Frame variants | 960→960 | 384→384 | 176→176 | 360→360 | 312→312 | 384→384 | 576→576 | 108→108 | 120→120 | 160→96 | 3626→3594 | 7166→7070 |
| 1 Body views | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| 1/5 Turn sockets | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| 1 Feet | 0→0 | 112→120 | 136→104 | 278→278 | 108→108 | 72→72 | 0→0 | 0→0 | 0→0 | 68→0 | 1312→1260 | 2086→1942 |
| 1 Push-off | 0→0 | 172→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 348→0 | 520→0 |
| 2 Size | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 172→232 | 0→0 | 0→0 | 48→24 | 110→128 | 330→384 |
| 3 Layers | 0→0 | 0→0 | 0→0 | 12→12 | 0→0 | 0→0 | 0→0 | 2→2 | 2→2 | 4→0 | 22→18 | 42→34 |
| 3 Arm and boots | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| 3 Waistcoat | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| Boot overlap¹ | 960→960 | 12→12 | 0→0 | 14→14 | 70→70 | 212→212 | 308→308 | 108→108 | 120→120 | 96→96 | 1306→1306 | 3206→3206 |
| 4 Insertion | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| 4 Cuff | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| 5 Joints | 0→0 | 0→16 | 0→0 | 0→0 | 0→0 | 0→0 | 0→4 | 0→0 | 0→0 | 0→6 | 2→36 | 2→62 |
| 5 Grip and wrap | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| 5 Wrist | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| 6 Vest under coat | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 10→10 | 0→0 | 0→0 | 2→0 | 6→5 | 18→15 |
| 7 Carry order | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| 7 Back mount | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| 7 Handle | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 72→0 | 0→0 | 0→0 | 10→0 | 82→0 | 164→0 |
| 7 Weight | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| 8 Integrity | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→116 | 0→0 | 0→0 | 0→36 | 0→76 | 0→228 |
| 8 Hair | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| 8 Boot | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| 8 Seat | 302→0 | 157→0 | 88→0 | 180→0 | 159→0 | 146→0 | 351→0 | 46→0 | 52→0 | 94→0 | 1496→0 | 3071→0 |
| 8 Shin | 12→0 | 144→0 | 84→0 | 146→0 | 38→0 | 204→0 | 48→0 | 22→0 | 24→0 | 76→0 | 1018→0 | 1816→0 |
| 8 Fringe | 370→0 | 192→0 | 88→0 | 110→0 | 0→0 | 192→0 | 360→0 | 42→0 | 48→0 | 126→0 | 2322→0 | 3850→0 |
| 9 Exported rows² | 480→480 | 192→192 | 88→88 | 360→360 | 312→312 | 192→192 | 288→288 | 108→108 | 120→120 | 80→48 | 3626→3594 | 5846→5782 |
| 10 Details | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→56 | 0→0 | 0→0 | 0→0 | 0→28 | 0→84 |
| 11 Collar | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| 11 Panels | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| 12 Jumps | 2→10 | 24→8 | 90→82 | 48→46 | 22→22 | 16→12 | 32→32 | 34→34 | 30→32 | 56→8 | 436→326 | 790→612 |
| 12 Bare change | 4→0 | 0→0 | 0→0 | 24→0 | 4→0 | 0→0 | 32→0 | 2→0 | 2→0 | 44→0 | 80→0 | 192→0 |
| 12 Curl | 0→0 | 0→0 | 0→0 | 159→0 | 0→0 | 0→0 | 0→0 | 2→0 | 2→0 | 0→0 | 266→0 | 429→0 |
| 12 Arrival | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| 12 Turn order | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 2→0 | 2→0 |
| 13 Palm or back | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| 14 Balance | 0→0 | 55→65 | 20→20 | 0→0 | 12→13 | 23→0 | 2→2 | 5→5 | 6→6 | 39→0 | 247→227 | 409→338 |
| P1 Garment | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| P2 Hollow | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| P3 Hue | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| P4 Contact | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| P6 Skin | 960→0 | 384→0 | 176→0 | 360→0 | 312→0 | 384→0 | 432→0 | 108→0 | 120→0 | 140→0 | 3544→0 | 6920→0 |
| Any rule³ | 960→10 | 384→140 | 176→142 | 360→278 | 312→119 | 384→76 | 576→248 | 108→37 | 120→35 | 160→36 | 3626→1614 | 7166→2735 |

¹ Boot silhouettes can overlap with correct depth. This row records the overlap separately from rule 3.

² Rule 9 counts exported rows with five native crops each. The full-size read was partial. See the exact list below.

³ The union counts each variant once across all failing tests except silhouette overlap. The stricter tests also apply to the old version. The old arrival diagnostic is retained for reference. Curl and the timing of each picture decide the new test.

### Review strips

Open [bench.html](../../../art/anim/bench.html) directly, choose **Parts**, keep physics on, pause and use the arrows. Use Turn to compare the default flip and the retained 40-frame drawing. Each strip has four rows in order, FIX-4 on, FIX-4 off, FIX-5 on, FIX-5 off. Inspect at original resolution.

- [A · Picture changes](../../../art/anim/sheets/fix5/notes/01.webp) covers the lead, mirror, the old F26–27 via Sequence F1679–1680 and Look behind F44–45. Sequence columns compare clock times. The move is shorter now.
- [B · Closing](../../../art/anim/sheets/fix5/notes/02.webp) shows the last reach, overhang, wrap and reverse release.
- [C · Skin](../../../art/anim/sheets/fix5/notes/03.webp) shows both palms in shade and the swing counterweight.
- [D · Cuts](../../../art/anim/sheets/fix5/notes/04.webp) shows the waist, rear shin and fingertips.
- [E · Feet](../../../art/anim/sheets/fix5/notes/05.webp) shows both pushes, the return arc and the flinch.
- [F · Shoulder](../../../art/anim/sheets/fix5/notes/06.webp) uses the drawn comparison for the last two columns so that both rows actually show the front mount.

Across the default painted moves, 2,735 of 7,070 variants still trip at least one test. The broader jump count fell from 790 to 612. Walk regressed in balance (55 to 65) and foot direction (112 to 120). Thin joint overlaps increased from 2 to 62, including the near ankle in Walk F68–71 and wrists in Head F79–80 and Around F3–4. The new squeeze accounts for 228 scale flags and 84 belt flags. No blanket exception was added.

### Where to look

- **Turn around.** I prefer 24 frames at 60 fps. F2–5 briefly shows the next head view. The body narrows to 88% at F3–4, mirrors on F4, and recovers width by F9. The remaining time lets the lean, hair, coat and slung stick settle without the extra wait of a 40-frame turn. The mirror remains visible. Look at the cuff and hair on F3–6. The drawn comparison retains its own keys.
- **Sequence.** Turn starts at F1653 and mirrors at F1657. Check F1676–1677, F1693 and F1700. The bridge now keeps his new direction. The turn and the bridge originally both applied the mirror in my first export. I fixed it and tested the final canvas transform through the last walk. The Sequence lasts 1,797 frames, down from 1,813.
- **Look behind.** The pose holds, but I still see the substitution at F44–45 and F80–81. A four-frame squeeze (97.2%, 92.5%, 92.5%, 97.2%, taking the narrower value where changes meet) satisfies the new projection check. It does little to soften the nose and hair changing together. Rules 2 and 8 flag the scaling and 10 flags belt displacement during the squeeze. The vest still shows poorly at F44 and F81–84.
- **Carry.** Confirmed the wrong shoulder by eye at old Turn around F20 and Look behind F64. Only the front attachment moves, from (0.66, 0.153) at −48° to (0.18, 0.153) at +48°. A literal reflection at 0.34 put the knob against his lip. It now clears the chin, though the shaft still passes close behind the jaw.
- **Idle and Swing.** Check the fingers at Idle F118–122 and F177–181, the opposite palm at Swing F45–53, then F85–89. The waistcoat hides part of the curl at F45–46. The seat edge has rounded away at F34–70. The end of the exposed mauve trim still looks cut short at F53. Watch the support change at F57 and F98–102.
- **Climb.** Compare F37–41 and Sequence F1426–1431. The fingertips bend over the bar before the grip closes. The palm stays behind it. At 3× the near fingers at F41 have a thin horizontal line beneath them. The jump from reaching to curling at F37–38 still feels fast. The far hand already approaches with bent fingers at Sequence F1395 and F1411. It looks held too long before F1427.
- **Draw and Stow.** Draw F16–20 and Stow F36–41 show the middle drawing. The closed hand starts at Draw F21 and lasts through Stow F35. The fist still looks more deeply lined than the middle hand, and the wrist and weapon make a conspicuous jump over the hair at both exchanges. The missing face under the forearm is most obvious here. Check the rounded seat at Draw F11–16 with the coat off.
- **Walk.** F0–24 and F49–66 are the two pushes detected from heel versus toe height. Compare F10, F24, F55 and F66. The raised heel rolls on the opaque sole. The other planted boot stays level. F25 and F67 are abrupt, the ankle overlap is thin at F68–71 and the balance test still flags the passing step.
- **Run.** F18–21 and F39–42 no longer have the square top of the shin. The boot still tucks sharply against the calf. The 25° travel test misses F1–7, F14–15, F18–21, F23–29, F36–37 and F40–43. The ankle can move backwards relative to the body. I bounded the painting at about 69° either way to keep a forward-facing foot. **Run misses the cone.** Look behind has zero cone misses.
- **Flinch.** The painted pelvis, chest and arms transfer forward together, by 5 drawing units at F16 and 40 at F55, falling to 34 at F59 and 6 at F65. Neither foot is translated by that correction. Balance misses fall from 23 to zero. The rear shin still meets the boot at a shallow angle on F55, and the return at F60 is quick.

### Rule 9 · extent of the eye check

I reviewed the six strips at reduced size and these detail windows at native 3× with both coat states. Each entry is a detail inside the corresponding crop. **Unread at full size** are every frame and part combination outside this list and the margins outside those windows. I did not read any complete five-column page edge to edge at 3×. The 368 pages cover 5,782 rows or 28,910 part crops. Automated coverage and reduced previews do not fill in those missing eye checks.

| Move and detail | Zero-based frames for both coats |
|---|---|
| idle · near hand | 118, 119, 120, 121 |
| climb · near hand | 37, 38, 40, 41 |
| turn · head | 32, 44, 45, 64, 81 |
| draw · near hand | 15, 16, 20, 21 |
| stow · near hand | 35, 36, 41, 42 |
| swing · far hand | 45, 46, 48, 53 |
| swing · hip | 34, 38, 53, 70 |
| draw · hip | 11, 14, 16 |
| pivot · head | 1, 2, 3, 4, 5, 6 |
| run · hip | 18, 21, 31, 39, 42 |
| run · feet | 18, 21, 39, 42 |
| flinch · hip | 16, 55, 59, 63 |
| sequence · head | 1656, 1657, 1676, 1677, 1693, 1700 |
| walk · near hand | 5, 12, 32, 58 |
| sequence · far hand | 1395, 1400, 1411, 1426, 1427, 1429, 1430, 1431 |
| idle · head | 0, 40, 105 |
| climb · far hand | 17, 18, 63, 84, 161 |
| flinch · feet | 16, 55, 63 |
| walk · feet | 10, 24, 55, 66 |
| pivot · hip | 0, 3, 4, 23 |
| sequence · hip | 1395, 1430, 1677, 1700 |
| turn · hip | 32, 45, 81 |

### Evidence and limits

- **Before repairs.** The original HTML came from `git show 763ad40:art/anim/bench.html`. The baseline assertions caught the swaps at Sequence F1430, Draw F21, Stow F36 and Around F14 and F27. Curl failed at those three hand changes and at Climb F18, 41, 48, 63, 68, 84, 97, 116, 123, 139, 144 and 161. The marked hips, both runs of shin frames, open fringe, both pushes and the front shoulder all registered. The tests measure the drawn image, with limitations. For example, the seat test finds exposed nearly straight 32-pixel chords, the shin test finds exposed upper cap pixels and the fringe test samples opaque hand pixels at a common scale. They cannot certify every edge.
- **Hand timing.** The timeline checks both hands, both boots, vest and head, counts the first frame of a change and requires two frames of each drawing. A half shape or two narrowed frames on each side of a view change must carry the change, with a mirror exempt. The grip test separately checks approach, release, and flat overlap. Stow F36 is the first frame of release. Three frames of bent fingers help on the ladder, though they still look like a held pose up close.
- **P6.** At 96 px palm breadth the bounds are 12 RGB units for mean skin distance and 0.90–1.10 for the ratio of local line contrast. Open, fist, stick and rung gave 16.71 / 1.147, 9.48 / 1.108, 29.99 / 1.001 and 18.06 / 0.990 in FIX-4. They now give 4.86 / 1.004, 9.40 / 1.007, 7.62 / 1.013 and 5.26 / 0.999. Half, approaching hook and catch give 4.18 / 1.009, 7.86 / 1.004 and 2.94 / 0.992. All seven pairs pass. The open back went from 1,280 flagged colour samples to zero.
- **Three of six generations.** [Original sheets and prompts](../../../art/anim/source/SOURCES.md) record all three built-in attempts. The first supplied palm faces, the second supplied intermediate hand shapes, and the third put the bent fingers visibly over the bar before contact. All three contributed. Cuts, colour matching, line adjustment and overlap were scripted.
- **Carry and physics.** Stick, sword, staff, bow and shield each passed 4,280 mount checks. Maximum offset below 0.000018 px, peak deviation 6°, zero depth errors. These are placement and keeper checks. The shoulder check in the table measures the stick. The other weapons retain placeholder pictures. All seven loose parts passed their response checks.
- **Reassembly failed.** The legacy test searches within 25 px of the mannequin joints. It missed 458 of 108,840 samples in 7,070 poses. First misses were Run F31, Swing F45, Flinch F52, Head F32, Draw F21, Stow F34 and Sequence F275, F452, F592 and F801. Most were turned shin to boot (402). The painted six-pixel socket check in rule 5 is separate. [Neutral reassembly](../../../art/anim/sheets/fix5/reassembly.png) differed by 4,090 / 30,081 silhouette pixels (13.60%, limit 12%), mean RGB error 29.55. The 360 px height range was 271–367 with 2,582 short poses and zero tall ones, including crouches. Head to chest peaked at 45°, no reversed turn, 2,790 held samples. All 508 measured ladder holds passed. The 3,535 coats and returns had zero mapping errors over 5,876,898 rows and 2,063,045,936 texels.
- **Standing solver.** The original motion suite uses the retained 40-frame turn. At 240 samples/s it passed 176,232 joint limits with zero failures and zero planted slide. Clothing changed none of 58,744 points over 2,098 paired frames. Weapon checks numbered 18,616 (6,163 held and 12,453 slung). The 306 joins covered 5,454 samples with peak speed ratio 1.445629. There were 100 interrupts and ten flinches at one-frame latency. Separately, 672 painted facing checks passed over the 24-frame flip and the Sequence through the end of the walk, both directions and both coats. The drawn switch restored 40 frames.
- **Offline Chrome.** The original 28 pairs passed. The expanded bench passed 2,992 pairs, 748 art changes, 1,452 focus combinations, 1,320 menu combinations and 352 whole-camera cases. Six groups also ran 220 seeded presses and 22 arrows each, with no console warnings, errors or external requests. The matrix exercised the controls before final fabric and sole registration. I repeated the facing, previews and pixel checks on the affected renders. [12 px](../../../art/anim/sheets/fix5/all-12-on.png) and [60 px](../../../art/anim/sheets/fix5/all-60-off.png) previews cover 88 keys. Idle changes 20 / 40 pixels with the coat and 15 / 32 without.
- **Reproduction.** From `art/anim/`, run `node drawn.mjs base`, `node tally.mjs fix5 base`, `node drawn.mjs`, `node tally.mjs fix5`, `node inspect.mjs` and `node strips.mjs`. Run `node review.mjs` separately with `fix5`, `flip`, `carry`, `controls`, `whole` and `audit`. The audit returns a failure for the misses above. I used an isolated copy of the bench and the A1 scripts for `node measure.mjs --browser` to protect earlier sheets. Local logs are in `artifacts/fix5/`.

`npm run docs:check` passed. The implementation after the required planner merge changes only `art/anim/` and this note. The merge also carried planner documents for ART.C1. No changes to `src/`.

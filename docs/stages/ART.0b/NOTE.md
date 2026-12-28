# ART.0b: a frame for figures, and the painterly low-resolution look (a trial, not a game stage)

Question: can one construction frame turn generated figures into jointed characters that come out right every time, with no number tuned per character? And does the look Gilad asked for, pixel art in the manner of Sword & Sworcery, hold up when generated? His words and what went wrong in the first trial are at the end of [ART.0](../ART.0/NOTE.md); the research and the proposed frame are in the [research note](../../reference/RESEARCH-2026-12-28-art-directions.md) under "Figures built from parts" and "D". The planner's sketch of D is `renderHaze` in [scene.js](../../reference/mocks/art-directions/scene.js). No direction is chosen.

Scope, part 1, the frame (inked figures, direction A):
- One skeleton for people, written once as data: bone lengths, joint positions, the order parts are drawn in, and the shape used to cut at each joint. Code draws a plain mannequin from it.
- Generate each figure whole, in one picture, side view, limbs held clear of the body, using the mannequin as the reference image to draw over. Do not generate parts separately.
- Code cuts the picture at the skeleton's joints, leaving a round overlap at each joint. The far arm and leg may reuse the near ones, darkened.
- An automatic check: put the parts back in the start pose and compare with the picture; reject and regenerate above a stated difference. Report the number for each figure.
- The outline is drawn round the assembled figure each frame, not round each part.
- Put three different people through it with nothing tuned per character: Mara, the goblin guard, and one new armoured guard. They share one walk and one idle.

Scope, part 2, direction D:
- One generated room painting, reduced by code to a coarse grid (about 384 by 208) and one small muted palette. No outlines. Light as soft steps round the lamp and a cold shaft from the grate.
- Figures about 30 pixels tall and thin. Limbs are drawn by code from the same kind of skeleton; only head, body and carried gear are small generated pictures. The same three people, plus the slime.
- Show it at whole multiples only (5, 3 and 1 times), to see what a stepped camera would look like.

Deliver `art/trial2/` with sources, processed files, `SOURCES.md` as before, one processing command, and `room.html` with both parts side by side, the Lit and Unlit switch, all three people walking and idling, and the reassembly check's numbers on the page.

Out of scope: any change under `src/`; choosing a direction; hand-editing any image; third-party rigging tools or new services; fights, gear changes, climbing; engine lighting.

Depends on decisions: none taken. Assumed by the planner: a person is about a quarter of the room's height in part 1; the cut shapes and the difference threshold are the builder's to set and report.

Limits on content ([AGENTS](../../../AGENTS.md)): genre only, nothing specific to any one book, no hero fighting in underwear. Do not name any existing game, studio or artist in a prompt; describe the look in plain words.

Checks: `npm run docs:check`. Processing reproduces from a clean checkout. The page opens with zero console errors. Screenshots of both parts, lit and unlit, and a close view of each assembled person go in this folder and are read by eye for the faults named in ART.0: relative sizes, joints, layering, lines across joints.

Report, plainly: did all three people pass through the frame with no per-character number; attempts and rejections per figure; what the frame cannot handle; whether D reads at each multiple; and the builder's verdict on each part.

---
Built 2026-12-28 on `stage/art.0b-frame` from `d123d76`. Trial only. Awaiting Gilad’s review.

Open [The cistern](../../../art/trial2/room.html) locally. Watch the two seconds of idle and four seconds of walking each way. Pause and drag across 3–4 seconds, then compare the three close views with **Show start pose**. Switch the lamp off. Try D at 3× and 5× at browser zoom 100%. The larger views scroll horizontally on narrow screens.

## Part 1 · One frame

**All three passed without a per-character number.** One whole picture apiece, each generated over [the same guide](../../../art/trial2/built/mannequin.png). No separate part generations, manual paint, special pivots, colour overrides or individual scaling. All three walk in step so differences are visible. The return mirrors the entire figure, including the equipment.

| Figure and close view | Attempts | Rejected | Changed / union | Difference |
|---|---:|---:|---:|---:|
| [Mara](mara.png) | 1 | 0 | 87 / 48,599 | 0.179% |
| [Goblin guard](goblin.png) | 1 | 0 | 86 / 45,435 | 0.189% |
| [Armoured guard](knight.png) | 1 | 0 | 84 / 48,467 | 0.173% |

[Start pose](bind.png) · [Crossing stride](stride.png) · [Lit](a-lit.png) · [Unlit](a-unlit.png)

The [frame](../../../art/trial2/frame.js) fixes the lengths by endpoints, pivots, layer order, finite capsule widths and circular overlaps. The [cut](../../../art/trial2/cut.js) assigns the visible regions, duplicates joint caps of radius 16–23 on a 512 square and extends hidden sleeve, thigh and grip material from nearby pixels. The torso covers the upper ends of the arms and legs. The fist covers the shaft. The page inks the combined silhouette once per pose.

The processor puts the actual atlas back at the original joints before outlining. A pixel counts once if any RGBA channel differs from the whole keyed, edge-cleaned 512-square source. Divide by the pixels opaque in either image. **Reject above 2%** and regenerate the whole figure. I set that allowance before generation to tolerate small contour losses while catching a missing substantial piece. A deliberately shifted head failed for each figure. Three first tries establish feasibility for this pose only.

**What I saw.** Head, legs and pack stay in proportion. There are no separate black rings around elbows or knees. The first cut passed yet showed paper fringes, wedges at the hips and daylight at the grip. I changed the common edge treatment, overlap, hidden material and stride, and padded the moving silhouette. The table reports the final cut. Up close a triangular scrap of clothing can move with a thigh, the plated shoulder has a diagonal seam and the ankles can kink or merge when the feet cross. The free hand can vanish behind the hip or pack. The gait looks like a synchronized patrol. The pole lifts and travels with the wrist. It does not plant under load.

**Verdict.** A is substantially better than ART.0 for relative size and joint lines, usable here at room scale. I would keep the frame for this narrow family. It cannot recover the real material behind a bag, understand which side of a cut owns a garment or catch a wrong layer that happens to line up at rest. A different build, hunched stance, long coat, crossed limbs or another grip falls outside the evidence. I would not promise consistent close-up animation from an arbitrary generation.

## Part 2 · Painted haze

The same generated hall backs both panels. D reduces it to 384 × 208 with a 36-colour palette, warm stepped lamp light and a diagonal cold shaft from the grille. Code draws thin limbs from the shared motion. The small heads, torsos and gear come from the same whole sources. The slime has its own image. One attempt each for hall and slime, zero rejections. No outlines in D.

| Scale | Lit | Unlit | My read |
|---|---|---|---|
| 5× | [Lamp](d-lit-5.png) | [Grate](d-unlit-5.png) | Clear silhouettes, stride and room depth. The helmet crest and hammer stand out. Large pixels expose the lost facial detail, one-pixel limbs and abrupt lamp bands. Needs 1920 pixels across. |
| 3× | [Lamp](d-lit-3.png) | [Grate](d-unlit-3.png) | Best balance. I can track the orange coat, green face, steel and slime against the arches. The dark guard loses some contrast with the lamp out. |
| 1× | [Lamp](d-lit-1.png) | [Grate](d-unlit-1.png) | The light, route, moving figures and low mound survive. I cannot reliably read weapon type, expression or small gear. The spear shaft fades into the cool background. |

**Verdict.** D carries the quiet painted room and tiny moving people well at 3×. I would use 1× for an overview only. Enlarging the same grid to 5× adds no information. The similar heights and upright weapons limit enemy recognition. The slime stays still and can overlap a passing figure. The bottom of the painting leaves a deep, empty strip.

## Verification and limits

- [Sources, prompts and build instructions](../../../art/trial2/SOURCES.md). After `npm ci`, run `node art/trial2/process.mjs`. In a clean clone of `356eb04` with the entire built directory moved aside, all 11 rebuilt files matched byte for byte. Windows, Node 24.22.1 and Chrome 159.0.8154.113. Other versions unverified.
- PowerShell `$env:SHOT_SUITE='art0b'; npm run shot` opened the local file, compared two idle samples and seven walk samples per person in both views, checked light restoration, pause and resume, exact grid sizes and page width at 390. Zero console errors, warnings or failed requests. All 13 linked PNGs matched the clean clone. Inspected both light states, each scale, start pose, crossing legs and return by eye.
- `npm run docs:check` passed. No changes under `src/`. No fights, gear swapping, climbing, game camera, engine lighting, performance claim, game publication or direction choice. Gilad’s judgment on construction in motion and the look at each scale is still open.

### Planner's review (2026-12-28)

Read by eye: the three people agree in size and build, and no lines cross the joints; the fault Gilad named in ART.0 is gone for people of similar build. The reassembly number shows that cutting loses nothing. It does not show that a figure fits the frame, so a wrongly proportioned picture would still pass; a second check against the mannequin is owed before the number is trusted. D's generated room is the strongest single picture of either trial; its three people are hard to tell apart at the drawn size. The space rework's zoom range (a figure from about 12 pixels tall to a third of the screen) is put to Gilad as the deciding point between A and D. No direction is chosen.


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
Built: not yet
Results:
Known wrong:
Verdict: not seen yet

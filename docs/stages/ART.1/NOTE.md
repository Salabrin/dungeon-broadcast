# ART.1: one real asset set in the running game

**Released 2026-12-28.** Gilad on the proving floor: "Seems OK for now, we can keep going and I'll give further notes on this when we fold the other fixes in as well". For a NEW builder conversation, cut from main once main holds both this brief with `art/trial2/` and the proving floor (`src/view/proving.ts`). If either is missing from main, stop and say so.

Fun question: with Mara, one enemy and one area in the chosen look, lit, does the game stop looking like a prototype, both with a whole chamber on screen and up close?

His words and pick: "a face lift so we're not using code drawn sprites and flat shading and lighting"; all art "purely with generative tools and code"; his pick "A. Inked, frame-built figures" ([DECISIONS](../../DECISIONS.md)). The plan this stage proves is in the [research note](../../reference/RESEARCH-2026-12-28-art-directions.md) under "Lighting for the inked look" and "How assets get made and kept". The frame and its code are in `art/trial2/` ([ART.0b](../ART.0b/NOTE.md)).

Scope:
- Move the frame out of the trial into the project properly: the people skeleton as data, the cutting and palette script as a tool, sources and built files in one art folder with `SOURCES.md`. Add the second check ART.0b lacked: a generated picture must fit the mannequin, or it is rejected.
- On the proving floor only: Mara and one enemy kind (the goblin guard) drawn as frame-built figures, walking and standing with the places the rules give them; the outline drawn round the assembled figure.
- One area dressed: a wall texture, a floor edge, a door, a ladder, a crate and a hanging lamp, in the muted palette.
- The light layer: dark laid over the world with soft-stepped pools round lamps and a warm glow on a lit lamp. A switch in the watch tool turns the layer off.
- Everything else on the floor keeps today's looks. Nothing in `src/sim` changes.

Where it is drawn (from the P1.19 review): the proving floor is not drawn by the Phaser scene. It is a plain 2D canvas painter, `src/view/proving.ts`, opened from `src/dev/proving.ts`. Bodies are boxes in steps with feet at the bottom centre, sized in `src/sim/provingFloor.ts` (Mara 0.85 by 1.95, the guard 0.85 by 1.6); close zoom is 30.75 px a step; places come from `sample()` in `src/sim/proving.ts` on every frame. Keep to `src/view/proving.ts` and assets. The light layer is therefore a canvas layer here, a second canvas laid over with a multiply blend; whether it later moves to the Phaser scene is a question for when the proving floor does.

Sharing the painter with P1.20 (agreed with the space thread, 2026-12-28): P1.20, what Mara sees, is built at the same time and also changes `src/view/proving.ts`, where fog and her lit cone are drawn. So this stage adds new functions and assets for how a figure, a surface and the dressed area are drawn, and the light layer as one function called from one line at the end of the frame. It does not reorder the frame's drawing and draws no fog, cone or memory. Merge main before reporting; if P1.20 is on main by then, the light layer goes under its fog, and say in the results how the two look together. The Proving floor button is in the test strip that backquote opens; the proving window's header and footer styles are its own in `src/dev/workbench.css`.

Out of scope: sight and fog (the layer must leave room for seen, remembered and unseen, but this stage lights by lamps only); other enemy kinds, bosses, other body types; fights, gear shown on the figure; the old floor; the player's screen; sound.

Depends on decisions: the pick above. Assumed by the planner: figure size comes from the rules' body sizes on the proving floor; the palette starts from ART.0b's.

Checks: `npm test` unchanged in count and result; `npm run shot` with pictures of the dressed area lit and with the layer off, at the far zoom (a figure about 12 pixels tall) and close (a figure a third of the screen), read by eye for outline, joints and whether Mara and the enemy can be told apart at both; zero console errors; frame time with the layer on and off, at desktop and phone size, written into the note; assets rebuild from a clean checkout.

---
## Built for review

Build `d7a41da (2026-12-28 19:48 UTC)`, from main `b2f62c4`. Merging the refreshed main returned already up to date. P1.20 was absent, so the lamp pass has not been seen with its fog. No simulation, old scene or player screen edits.

Open the proving floor from the backquote strip. Let the patrol move for two game seconds, press Home, then click the middle level of the first barracks room just right of the ladder. Follow Mara, zoom in with the wheel and press **Lights**. Try walking back across the lamp pool. For publication include the eight PNGs in `dist/assets/` alongside the existing JS, CSS and HTML.

### Art and checks

The [source ledger](../../../art/proving/SOURCES.md) records the built-in image tool, full prompts, unchanged sources and shared thresholds. After `npm ci`, run `node tools/art/rebuild.mjs`. With the built folder moved aside in a clean detached checkout, all 11 outputs matched byte for byte on Windows, Node 24.22.3 and Chrome 159.0.8154.113.

| Figure | Attempts | Rejected | Mask intersection / union | Missing cores | Reassembled RGBA differences |
|---|---:|---:|---:|---:|---:|
| Mara | 1 | 0 | 85.84% | 0 | 157 / 48,364 (0.325%) |
| Goblin guard (armour) | 1 | 0 | 77.24% | 0 | 78 / 47,984 (0.163%) |

Both passed the shared 65% silhouette and local coverage checks and the trial's 2% reconstruction limit. Each failed the deliberately missing knee and displaced head controls as intended. One barracks sheet, one attempt, no rejections. No hand edits or per-character adjustments. The shared tool bakes standing and walking from the same frame, inks the assembled silhouette and makes a smaller colour-weighted strip for the overview. The painter follows the sampled feet, facing and body sizes. Lamp pools multiply the world once, then a small warm glow sits over each lamp.

### Running game

`npm run build` passed. Baseline and stage `npm test` each ran 588 tests in 42 files. Both had 587 passes and the same 5 s timeout at `tests/workbench.test.ts:28` (5.904 s and 5.932 s). Both focused `npm test -- tests/workbench.test.ts` reruns passed 10/10 with no timeout change.

PowerShell `$env:SHOT_SUITE='p119-proving,art1'; npm run shot` passed both suites with zero console errors, warnings or readback diagnostics. Both game clocks read 1.00×. The existing trace checked all 38 body positions across 6,768 intervals at 1× and 1,691 at 4×, including stairs, ladders and doors. All 16 moving bodies moved. [Patrol crossing](../../../art/proving/review/patrol.png). The art suite clicked through the actual controls and walked to (20.4, −3.3). Switching the layer back on restored the paused canvas within one channel value out of 255. Exact PNG comparison picked up that rounding on the far and close views. Desktop and phone size restored exactly.

| Same paused scene | Lights on | Lights off |
|---|---|---|
| Whole floor, 12.1 px Mara box | [Far](../../../art/proving/review/far-lit.png) | [Far](../../../art/proving/review/far-off.png) |
| Maximum zoom, 95.9 px of 277 px canvas | [Close](../../../art/proving/review/close-lit.png) | [Close](../../../art/proving/review/close-off.png) |
| Desktop, 1440 × 900 | [Desktop](../../../art/proving/review/desktop-lit.png) | [Desktop](../../../art/proving/review/desktop-off.png) |
| Phone size, 390 × 844 | [Phone](../../../art/proving/review/phone-lit.png) | [Phone](../../../art/proving/review/phone-off.png) |

### Frame time

Headless desktop Chrome, RTX 3080 via ANGLE D3D11, 1×, 30.75 px per step. The two viewport sizes used the same machine. For each row, lights on, off, off, on with 20 warm-up frames discarded per block, 150 measured per block, 300 per state. Still camera reuses the light canvas. A/D panning rebuilds it. All values in ms. The callback includes simulation, canvas draw submission and HUD work. It excludes deferred GPU work.

| View and camera | Mean frame interval on / off | Mean callback on / off | p95 callback on / off |
|---|---:|---:|---:|
| Desktop still | 5.715 / 5.715 | 0.407 / 0.377 | 0.5 / 0.5 |
| Desktop pan | 5.715 / 5.716 | 0.524 / 0.380 | 0.7 / 0.5 |
| Phone size still | 5.715 / 5.715 | 0.410 / 0.399 | 0.6 / 0.5 |
| Phone size pan | 5.716 / 5.715 | 0.431 / 0.321 | 0.6 / 0.4 |

The 95th percentile interval was 5.8 ms throughout. The extra callback cost was clearest during panning. This run measures browser cadence, without a physical phone or GPU profile. Raw samples are in `artifacts/shots/art1-2026-12-28T19-50-00-422Z/frames.json` locally.

### Visual read and known limits

At close range Mara's orange coat, pack and amber staff read against the guards' green profiles, teal jackets and steel tips. The contour stays outside the elbows and knees. The guards lose contrast in shadow, the rear hand blends into the bag, and crossing boots can merge. The poles travel with the wrist. Ladder travel reuses the walk. At far zoom I can pick out the taller orange figure and the shorter cool figures, especially with the light off. Fine outlines, joints and weapon tips are unreliable there. The repeating arches and remaining stand-ins still give away the prototype outside the dressed comparison.

The switch affects the whole proving world. Only the barracks have lamps and new surfaces. Other actors and the crossing into the warrens retain their old art. No fighting, equipment swaps, other body types, sight or sound. No publication.

**Verdict pending.** Gilad to judge the look in motion and whether both scales are strong enough to extend beyond this room set.

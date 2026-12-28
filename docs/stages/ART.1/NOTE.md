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
Built: not yet
Results:
Known wrong:
Verdict: not played yet

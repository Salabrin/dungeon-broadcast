# ART.1: one real asset set in the running game

**Held.** This stage draws on the proving floor of [P1.19](../P1.19/NOTE.md) and starts only when that stage is built, so the two do not change the same scene at once. For a NEW builder conversation when released.

Fun question: with Mara, one enemy and one area in the chosen look, lit, does the game stop looking like a prototype, both with a whole chamber on screen and up close?

His words and pick: "a face lift so we're not using code drawn sprites and flat shading and lighting"; all art "purely with generative tools and code"; his pick "A. Inked, frame-built figures" ([DECISIONS](../../DECISIONS.md)). The plan this stage proves is in the [research note](../../reference/RESEARCH-2026-12-28-art-directions.md) under "Lighting for the inked look" and "How assets get made and kept". The frame and its code are in `art/trial2/` ([ART.0b](../ART.0b/NOTE.md)).

Scope:
- Move the frame out of the trial into the project properly: the people skeleton as data, the cutting and palette script as a tool, sources and built files in one art folder with `SOURCES.md`. Add the second check ART.0b lacked: a generated picture must fit the mannequin, or it is rejected.
- On the proving floor only: Mara and one enemy kind (the goblin guard) drawn as frame-built figures, walking and standing with the places the rules give them; the outline drawn round the assembled figure.
- One area dressed: a wall texture, a floor edge, a door, a ladder, a crate and a hanging lamp, in the muted palette.
- The light layer: dark laid over the world with soft-stepped pools round lamps and a warm glow on a lit lamp. A switch in the watch tool turns the layer off.
- Everything else on the floor keeps today's looks. Nothing in `src/sim` changes.

Out of scope: sight and fog (the layer must leave room for seen, remembered and unseen, but this stage lights by lamps only); other enemy kinds, bosses, other body types; fights, gear shown on the figure; the old floor; the player's screen; sound.

Depends on decisions: the pick above. Assumed by the planner: figure size comes from the rules' body sizes on the proving floor; the palette starts from ART.0b's.

Checks: `npm test` unchanged in count and result; `npm run shot` with pictures of the dressed area lit and with the layer off, at the far zoom (a figure about 12 pixels tall) and close (a figure a third of the screen), read by eye for outline, joints and whether Mara and the enemy can be told apart at both; zero console errors; frame time with the layer on and off, at desktop and phone size, written into the note; assets rebuild from a clean checkout.

---
Built: not yet
Results:
Known wrong:
Verdict: not played yet

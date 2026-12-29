# ART.0: can generated art carry the look (a trial, not a game stage)

Question: can direction A (inked storybook) and direction B (lit pixel art) be made to a high standard with generative tools and code alone, with no hand-drawing? Gilad, 2026-12-28: "let's make sure what ever you suggest can actually be done to a high quality level purely with generative tools and code", and "Can we use Codex to generate?". The directions, references and sketches are in the [research note](../../reference/RESEARCH-2026-12-28-art-directions.md); the sketch page's source is in [mocks/art-directions](../../reference/mocks/art-directions/). No direction is chosen yet. This trial is the evidence for that choice.

Scope:
- Generate the same six things twice, once per direction, with the builder's built-in image generation: Mara (a scavenger in a coat with a pack and a staff, fully clothed, side view facing right), a slime, a goblin guard with a spear, a wooden door, a crate, and one wall texture that tiles.
- Direction A. Ask for flat colour, transparent background, even neutral light, no cast shadow, and no reliance on the generator's own outline. Mara is made as separate parts (head, torso, upper arm, forearm with hand, thigh, shin with boot, pack, staff) so code can move her. Then a script processes every image the same way: trim, scale to one figure height, harden the edge, snap to one shared palette, and draw the outer line from the sprite's edge at one fixed weight (heavier on figures than on furniture).
- Direction B. Ask for small pixel sprites. The script reduces each to one coarse grid (a figure about 40 pixels tall), snaps to the same palette and adds a one-pixel outer line. Mara needs a four-frame walk and a two-frame idle.
- A page, `art/trial/room.html`, that shows the processed assets in the room laid out as in `scene.js`: wall tiled, door at the left, crate, slime, goblin, Mara, with the same Lit and Unlit switch and the same kind of light layer the sketches use. In A, Mara idles and walks across the room moved by code as jointed parts. In B she walks by frames. A far-out strip at a fifth of the size.
- `art/trial/SOURCES.md`: for every image the tool and model, the date, the full prompt, how many attempts it took, and the one kept. Keep rejected attempts out of the repository; count them.

Out of scope: any change under `src/`; choosing the direction; more than these six things; hand-editing an image in a paint program (if an asset cannot be made without it, say so; that is a result); real engine lighting; sound.

Depends on decisions: none taken. Assumed by the planner: a figure is about a quarter of the room's height; the shared palette starts from `PAL` in `scene.js`; processed images may be committed under `art/trial/` (they are ours; record the source of each).

Limits on content ([AGENTS](../../../AGENTS.md)): genre only, nothing specific to any one book, no hero fighting in underwear. Do not name any existing game, studio or artist in a prompt.

Checks: `npm run docs:check`. The processing script runs from a clean checkout with one command and gives the same files. The page opens with zero console errors; screenshots of both directions, lit and unlit, and of the far-out strip go in this folder (small PNGs) and are read by eye. A new dependency only if nothing already installed can read and write PNGs.

Report, plainly: for each direction, do the six assets look like one set; does Mara's movement hold up; what the generator could not do; attempts and time per asset; and the builder's own verdict on "high standard, no hand-drawing".

---
## Built for review · 2026-12-28

Open [the trial room](../../../art/trial/room.html) from the checkout. The reviewed room and processor are at `c549b61` on `stage/art.0-trial`, based on `086dfa5`. The game and its published link are unchanged. No direction has been approved.

On a desktop, compare both rooms together and at **Actual size**. Pause and drag through 2.0–2.8 seconds to see one stride. Turn the lamp off and look for Mara and the guard in the small strip before looking back at the full rooms. The judgment for Gilad is whether the character and movement read well enough at both scales to justify taking either style further.

| Camera | Lit | Unlit |
| --- | --- | --- |
| A · Ink | [Full room](a-lit.png) | [Full room](a-unlit.png) |
| B · Pixel | [Full room](b-lit.png) | [Full room](b-unlit.png) |
| Both at 1/5 | [Strip](far-lit.png) | [Strip](far-unlit.png) |

## Results

**A · Inked storybook.** The six read as one set. The quiet masonry lets the faces carry the scene. Even the door and crate share a convincing wood treatment. The slime is cleaner and simpler than the figures. Mara's ponytail, pack and staff stay identifiable throughout the walk. Her hands and feet took more work than her face. The generator supplied all eight pieces in one sheet, with a pale translucent matte, extra shading and no common scale or pivots. Code handles the matte, palette, line, proportions, joint locations and stride. Pivoting the boot at the ankle stopped the worst floor penetration. The result reads as a walking cutout, with a stiff upper body and some sliding at the staff tip.

**B · Lit pixel art.** The palette, scale and outline hold the six together. The wall has a more obvious repeat and Mara is busier than the other sprites. The guard's eye and the slime silhouette survive well. The generator returned enlarged, uneven pixel clusters and nearly identical first and third contacts. A targeted second attempt changed the stride but moved the arm. The processor reuses the first head on the passing poses and the first upper body and shaft on the new third step. That stopped the eye disappearing on alternate steps and the grip jumping. The four-step sequence reads, but the pack and coat still flicker, the staff meets the boot and the two-frame idle changes details as well as height. Fractional display sizes soften the grid.

### Attempts and elapsed generation time

| Asset | A | B |
| --- | --- | --- |
| Mara | 1 × 27 s | 2 calls, 33 + 32 s |
| Slime | 1, ~7 s share | 1, 10 s share |
| Goblin with spear | 1, ~7 s share | 1, 10 s share |
| Door | 1, ~7 s share | 1, 10 s share |
| Crate | 1, ~7 s share | 1, 10 s share |
| Wall | 1 × 17 s | 1 × 20 s |

The four objects shared one 29 s sheet in A and one 40 s sheet in B. Their individual shares are equal allocations. Seven built-in calls took about 198 s total. These times exclude scripting, rigging and inspection, which were shared across assets. [SOURCES](../../../art/trial/SOURCES.md) records each input and prompt. The tool did not disclose a model ID. No hand-drawing or paint edits.

### Checks

- In a clean local clone with the locked packages installed, `node art/trial/process.mjs` rebuilt 24 sprites and two derived eye masks. All 26 PNG hashes matched. Verified with Node 24.22.1 and Chrome 159.0.8154.113 on Windows. Other browser versions are untested.
- `SHOT_SUITE=art0 npm run shot` (PowerShell, `$env:SHOT_SUITE='art0'; npm run shot`) opened the local file, clicked both light states, checked restoration, playback and actual size, compared seven poses in each room, and checked widths of 1440 and 390. Zero console errors, warnings or failed requests. Inspected the rooms, movement samples and strips by eye. Phone width is a browser viewport only.
- `npm run docs:check` passed. No files under `src/` changed.

### Known wrong and verdict

Both lose Mara against the back wall with the lamp out, especially at one fifth. The door gets very dark. The guard's ear touches the ladder. Mara walks in front of the slime and crate, temporarily hiding them. This trial has no collision rules. The lighting uses the mock's pools and bands with a small warm glow in A. The reused room dressing is sketch art. No engine integration, moving camera, sound, production performance test or director acceptance.

**My verdict.** A reaches a high standard for the lit room and character design without hand-drawing. The puppet needs more convincing weight and both scales need a dark-room readability pass before I would call the whole result finished. B is coherent as a still at integer scale. I would not call its animation or distant view high-standard yet. I would take A forward for a further test. The choice stays with Gilad.

### The director and the planner (2026-12-28)

Gilad, on seeing both rooms: "I can live with the pixel art if it's more like Sword and Sorcery than what we see in the mocks which is more vanilla pixel art. Also note that all of these modularly built models like the player character have construction issues (layering relative sizes, attachment point, etc.). This is a recurring issue with generative building so if we want to go this route we need to figure out a framework that works for this consistently."

Planner's review, by eye: objects and creatures hold together as one set in both directions. Mara in A shows the fault he names: the eight parts were drawn separately, so the head is too large for the legs, the pack is as large as the torso, each part carries its own outline so lines cross the joints, and every joint in `mara.js` is a hand-tuned number. No direction is chosen. The follow-up is [ART.0b](../ART.0b/NOTE.md).


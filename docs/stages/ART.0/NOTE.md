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
Built: not yet
Results:
Known wrong:
Verdict: not seen yet

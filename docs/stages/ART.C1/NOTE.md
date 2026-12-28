# ART.C1: concept round, rough options (no game changes)

Concept work, not a build stage. Nothing here goes into the game and nothing under `src/` changes. The output is pictures for Gilad to pick from.

Why: ART.1 was not accepted ([his verdict](../ART.1/REVIEW.md)). The figures were "very bland" and "physically wrong", the room "generic", and he asked for concept work before any more production. The process is in the Claude Doc "Finding the art style: a concept process" (https://claude.ai/artifact/9g7wUqtAxbrEwFgcMiQcGL). This round is its step 3, wide exploration.

Question this round answers: which rough direction for Mara, and which for a place, is worth developing?

## His taste (planner's reading of his marks, 2026-12-28; treat as the brief)

- Dark and funny at once: a grim, dangerous place with cartoon people in it. The comedy is in proportions and props.
- Light is the main event: real darkness, dramatic light, soft edges, bold colour against the dark.
- Rich, layered places that feel whole. Detail gathered at points of interest, with calm areas between.
- Nothing flat: no flat paper shapes, no even lighting, no washed-out palette.
- Every character designed on purpose: a silhouette nobody else has, exaggerated proportions, props that say who they are.
- It should not look like a default of its genre.
- Drawn or painted, with a confident line and soft light. Not pixel art.

Fixed facts: a side-on cutaway dungeon; a figure is drawn from 12 pixels tall up to a third of the screen, and Mara must be findable at both; gear shows on characters, so identity must live in body shape, head and one signature feature, not in clothes alone; all art from generative tools and code.

## What to make

Use the built-in image generation tool for every picture. No hand editing. Never name a game, studio, film, book or artist in a prompt; describe the look in plain words. Follow the limits on content in AGENTS.md. Keep every prompt in `SOURCES.md`.

Everything is rough on purpose. Do not polish, and do not make the options resemble each other: the round fails if the options are variations on one idea.

### Sheet A: who is Mara (six different people)

Mara is a stand-in name with no design. Each option is a different answer to who she is. For each of the six below, generate (1) one sheet of six black silhouettes of that person, full body, side-on or three-quarter, in different stances, and (2) one rough colour sketch of the best reading silhouette, full body, on a plain mid-grey ground.

1. The lift mechanic: stocky, boilersuit, an oversized headlamp that is the brightest thing on her, a wrench too big for her.
2. The courier: small body under a pack bigger than she is, with things tied to it.
3. The lantern bearer: a long coat too big for her, a lantern on a tall pole, most of her in shadow.
4. The grandmother: very short, round, an enormous handbag and an umbrella, entirely unimpressed.
5. The runner: very long legs, short body, a tuft of hair that stands up like a flag.
6. The cook: broad shoulders, apron, a pan or cleaver, heavy boots.

You may replace one of the six with a better idea of your own and say why. Push proportions well past realistic in every one. None is a warrior in armour, and none fights in underwear.

### Sheet B: one place, eight ways

The same place each time: a guard barracks inside a dungeon, seen side-on with the front wall removed, two storeys, a ladder, bunks, a table, weapon racks, one or two hanging lamps, and one small figure for scale. Eight rough mood sketches that differ in how the picture is made and lit, for example: heavy ink with black shadows and one warm light; soft painted depth with glowing colour; cartoon line with crooked, leaning architecture; chunky simple shapes with rich texture; a cold place with one hot light; a single-colour mood with strong silhouettes. The other two are yours to choose. Each must have real darkness and a clear place the eye goes first.

### The pick sheets (code)

Write a small script that builds two pictures for the director from the generated files, with no manual steps:

- `pick-mara.png`: the six people in a grid. For each: its number and name, the silhouette sheet, the colour sketch, and the colour sketch reduced to 12 pixels tall, shown at true size and again enlarged four times with no smoothing, standing on a dark stone-coloured strip. All six small versions also side by side on one strip at the bottom, so it is plain which of them can be told apart.
- `pick-place.png`: the eight sketches in a grid, numbered, each with a reduced copy at a quarter size beside it.

## Where it goes

Branch `stage/art.c1-concept`. Everything under `art/concept/round1/`: `source/` (untouched generator output), `SOURCES.md` (tool, full prompts, attempts and what was rejected and why), the script, and the two pick sheets. Append results to this note under the line below. No changes to `src/`, to the shared documents, or to `tools/shot.mjs`. No pull request.

## Checks

The script rebuilds both pick sheets from `source/`. Look at both pick sheets yourself before reporting and say plainly which options you think fail and why (for example two that look alike, or one that is not readable at 12 pixels). `npm run docs:check` passes.

---
Built: 2026-12-28, concept sheets ready for Gilad to choose from. No direction accepted.

## Results

- [A · Who is Mara?](../../../art/concept/round1/pick-mara.png) Six people, six black poses each and one colour study per person. Open at 100% and look at the bottom strip first. Which one can you find again without the props? The 4× views repeat the same pixels.
- [B · One barracks, eight ways](../../../art/concept/round1/pick-place.png) Compare the small copies first, then the guard and the source of light in the large ones. Which room would you want to explore?
- [Sources and full prompts](../../../art/concept/round1/SOURCES.md) cover 29 built-in generations, including nine superseded attempts. [The script](../../../art/concept/round1/pick.mjs) assembles the sheets from untouched files. No hand edits.

### My picks

**A4, grandmother.** The pale spiral above the round body still reads on the strip. She looks offended that the dungeon exists. The stance sells that even in black. Her umbrella disappears at 12 px. **A5** is my second choice. The red flag of hair and the huge gap between the legs survive. I would want to see her standing still before relying on that stride.

**B8, the mushrooms.** The glow under the caps, bent lamp and guard with a hatchet tell one joke. The ribs carry the light upstairs and the dark middle gives the eye a rest. The left rack nearly vanishes. **B6** has the clearest guard against light at quarter size. It shares the upstairs bedding scene with B4, but the backlight does much more for the figure.

### Where they fail

- **A3 and A6** fail for me at 12 px. The lantern looks detached from a dark wedge. The cook becomes a pale patch of apron with no readable pan or head. Up close A3's raised hand seems to start at the collar. A1's wrench loses its fork and A2 reads mostly as luggage. Changing equipment could erase both identities.
- **B4** feels too safe for a dangerous dungeon. **B7** directs the eye to the gate so strongly that I lose the fleeing guard in the small view. B3 has the funniest structure but the chains and restless floor compete with the figure. B1 leaves the loft nearly empty, B2 splits attention between water and lamp, and B5 loses the frozen-sock joke at a distance.

### Checks and limits

I inspected both assembled PNGs. A clean copy of just the script and source folder rebuilt both byte-for-byte with Node 24 and Chrome. I checked all 29 originals against the generator files and all 29 prompts against the submitted text. Pixel checks confirmed six 12-row figures, identical bottom copies, solid 4×4 repeats and eight 648 × 432 rooms paired with 162 × 108 views. `npm run docs:check` passed.

Each reduction fits the whole painted outline including hair and equipment. The shared grey key can lose grey brush marks. These are static comparisons on one ground. Motion, gear changes, game lighting, fog and recognition in a crowd remain untested. No game changes. The next decision is Gilad's pick of a person and a place, or which to discard.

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
Built: not yet
Results:

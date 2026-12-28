# ART.C1 round 2: a lead for the cast, and one look across biomes

Concept work again. Nothing under `src/` changes. Same builder conversation and the same branch, `stage/art.c1-concept`.

## What Gilad said about round 1 (his words, 2026-12-28)

People. He loved how they are drawn and proportioned, and none of them is the lead:

- A1 mechanic: "Love the proportions, the look, the style, less of a fan of the coloring, doesnt feel main character"
- A2 courier: "Love the coloring, the proportions, the expression, not main character material though"
- A4 grandmother: "Love the proportions, the art style, the coloring, not good for a main chracter but great as a character study"
- A3 lantern bearer: no. "could be good for a villain or a witchdoctor character"
- A5 runner: no. "Don't like the proportions and coloring on this one"
- A6 cook: fine.

Places:

- B5 frozen, red stove: "Really love the character and mood"
- B6 backlit fan: "Love the style and mood, too monochromatic though"
- B7 red and black: "Love the style, the palette is a bit extreme though, could be in a lava zone or something"
- B2: "Love the lighting, overall feels too soft though"
- B3: "I love the style but it feels a little too sunday morning cartoon, almost every line is squiggly"
- B8: "Love the lighting, character is only fine, coloring is too monochromatic, love that there's a lot of character to the walls"
- B1: "Love the style, but too dark". B4: "Very cute, a bit too cute".

## The planner's reading (the brief for this round)

- **The way people are drawn is found.** Keep the manner of A1, A2 and A4: stocky and compact, big heads, hands and props, strong attitude in the stance, loose painted colour over a confident drawing. Colour like A2 and A4: several bold hues with one opposing accent. Not A1's all-orange earth tones, not A5's flat poster colours, not A5's stretched limbs.
- **Mara is not found.** A lead is someone you would follow for a hundred hours and want to see win. The round-1 people were each one joke. They stay as cast: a villager, a merchant, a witch doctor.
- **The way places are drawn is nearly found.** B5 is the anchor: a dry, chalky, hatched texture with crisp shapes, a cold dark world, one hot light, and a small funny moment with a character in it. Corrections from his notes: never one colour only (a dominant mood colour plus at least one opposing accent); not airbrushed soft; lines firm, not wobbly; not cute; dark, but with the middle tones readable; walls with character of their own.
- Each biome gets its own palette. He already placed B7 as "a lava zone".

Fixed facts as before: a side-on cutaway; a figure is drawn from 12 pixels tall to a third of the screen; gear shows on characters, so the lead's identity must live in body shape, head and one signature feature that no outfit hides.

## What to make

Built-in image generation only, no hand edits, no game, studio, film, book or artist named in a prompt, prompts kept in `SOURCES.md`, AGENTS.md content limits. If your image tool accepts reference images, give it `source/a1.png`, `a2.png` and `a4.png` as references for how people are drawn and `source/b5.png` for how places are drawn. If it does not, describe those pictures in words and say so in the report.

### Sheet C: six leads

Six different candidates for Mara, all drawn in the manner of A1, A2 and A4, all a person you would root for. For each: (1) one rough colour sketch, full body, on plain mid-grey; (2) one sheet of six black silhouettes: three stances, then the same person in three changes of gear (heavy mismatched armour; something absurd such as a bathrobe and a colander helmet; a huge pack), to show whether she is still herself.

1. The scrapper: compact, big fists and boots, bandaged knuckles, a cocky grin, a shock of pale hair.
2. The tired professional: has done dangerous work before; a loose slouch, hands in pockets, half-closed eyes, a long bright scarf.
3. The ordinary person out of her depth: cardigan and office lanyard, gripping a fire axe with both hands, wide eyes, already more determined than scared.
4. The young mechanic: A1's build made lighter and younger, goggles pushed up into her hair, a bright jacket, a lamp at her belt, a wrench that is merely large.
5. The natural on camera: knows she is being watched and plays to it; a battered jacket with one flashy touch, big hair, a showman's stance.
6. The quiet one: small, hooded, a pale simple face in a dark hood, oversized gloves, carries a light.

You may replace one with a better idea and say why. None is a warrior in armour by default, and none fights in underwear.

### Sheet D: one look, four biomes

Four guard rooms in B5's manner with the corrections above, each side-on with the front wall removed, two storeys, a ladder, and one small funny moment with a character:

1. Frozen barracks: B5 again, kept, with the walls given more character.
2. Lava forge: B7's energy with the palette brought under control: dark and hot, with one cool accent.
3. Fungus cellar: B8's light and its characterful walls, with a second colour.
4. Plain old stone hall: warm lamps, cool shadows, the everyday dungeon.

The four must look like one game.

### Sheet E: the cast in the place

Two pictures of the frozen barracks with the grandmother (A4), the mechanic (A1) and the courier (A2) living in it, about a quarter of the picture's height each, doing something. First picture: the people drawn in the room's own chalky manner and light. Second: the people brighter and cleaner than the room, so they stand out from it. This is the test of whether the people and the place belong to one picture.

### Pick sheets (the script, extended)

`pick-lead.png` (as `pick-mara.png` was, with the gear silhouettes labelled, each lead at 12 pixels, and all six on one dark strip), `pick-biomes.png` (four rooms with quarter-size copies) and `pick-cast.png` (the two pictures side by side).

## Where it goes

`art/concept/round2/` on `stage/art.c1-concept`. Append results to this file under the line below. No changes to `src/`, the shared documents or `tools/shot.mjs`. No pull request. `npm run docs:check` passes. Look at all three pick sheets before reporting and say plainly which fail.

---
Built: not yet
Results:

# ART.C1 round 5: the veteran without his scarf, rooms over a fixed layout

Concept work. Nothing under `src/` changes. Same builder conversation, same branch `stage/art.c1-concept`.

## What Gilad said about round 4 (his words, 2026-12-29)

- Actions, expressions and all four kit pictures: love.
- Who is the lead: "F3, the veteran". "They're both really good but I'm leaning F3, what I'm missing here is how does he look without the oversized scarf? this game has removable/switchable equipment so it's not going to stay on him always, let's see the same mocks but without the scarf in every single one"
- M3 stone hall: love. M1 lava forge: "The texturing and coloring is better but the physical layout and proportions seem all over the place now". M2 fungus cellar and M4 market hall: "Same issue".
- Both leads in the stone hall: love.

## The planner's reading (the brief for this round)

- **The lead is F3, as a leaning, not yet final.** F1 stays as cast.
- **The scarf is equipment.** It comes off. So he must be himself with a bare neck: the long face, the nose, the grey streak, the stubble, the stoop and the lanky build have to carry him. The planner said last round that the scarf must never be covered. That was wrong for this game and is withdrawn.
- **Far away is open again.** At 12 pixels only the scarf's colour survived. Without it, this round must show honestly what is left, and try a few marks that belong to his body, not his gear.
- **Texture and colour are right; layout is not.** The image tool invents a new scale in every picture: huge ladders, hatch lids as big as tables, figures of different sizes. The fix is the usual one in concept work: block the room out first as plain boxes at true scale, then paint over the block-out.

## What to make

Built-in image generation only, no hand edits, no game, studio, film, book or artist named in a prompt, prompts and rejected attempts in `SOURCES.md`, AGENTS.md content limits (nobody in underwear).

### Sheet P: the same mocks, no scarf

Redo F3's four pictures from round 4 with the scarf removed and nothing else changed: six actions (reference `round4/source/j2-v2.png`), six expressions (`k2.png`), kits one to four (`l3-v2.png`), kits five to eight (`l4-v3.png`). Bare neck or the collar of whatever he wears. No replacement neckwear, no hood, no hat unless the kit had one. Same face, hair, build, clothes, poses and scale.

### Sheet R: what marks him when the scarf is off (planner's addition)

One picture, four full-body figures of F3 in starting clothes, no scarf, same scale: (a) exactly as in sheet P; (b) the grey streak grown into a broad white shock through dark hair; (c) taller, wilder hair with a more extreme stoop, so the outline alone is his; (d) your own best idea for a mark that is part of his body and not something he wears. The face stays his in all four.

### Sheet S: rooms over a block-out

1. Write `art/concept/round5/blockout.mjs`. It draws one plain picture per room, 1536 by 1024, flat greys only: walls and floors as solid slabs, the open rooms as lighter boxes, each ladder and hatch as a box, one figure-sized box standing on each storey, and a box for each big prop. Take the scale from the game, not from earlier pictures: read `src/sim/provingFloor.ts` (`level`, `wall`, `pitch`, `sizes.mara`, `sizes.armour`) and say in the report which numbers you used. A ladder is about one body wide. A hatch is as wide as its ladder and as thick as a floor. Two storeys, strict side-on cutaway.
2. Lay out four rooms this way: stone hall, lava forge, fungus cellar, market hall. Keep each room's idea, props and joke from round 4. A room may be wider or taller than the smallest game room when its idea needs it, as long as the figure, ladder, hatch and floor thickness stay at the one scale.
3. Generate each room over its block-out, with the block-out as a reference image and `round4/source/m3-v3.png` as the reference for surfaces, colour and line. Then have the script overlay the block-out's edges on the result as a check picture. Reject a result whose floors, ladder, hatch or figure drift from the boxes.

The stone hall is redone too, because the one he loved is not at the game's scale either. Its round 4 version goes beside the new one on the pick sheet.

### Sheet T: him in place, no scarf

1. F3 without the scarf in the new stone hall with one guard, in the room's light, crisp dark outline.
2. A far view like `round3/source/i3-v5.png`: three storeys of the stone look drawn small, F3 without the scarf at about one twentieth of the picture's height, under an ordinary lamp and not a spotlight, guards elsewhere. Say honestly whether he is the first figure found, and what found him.

### Pick sheets (the script, extended)

`pick-noscarf.png` (the four sheet P pictures, each beside its round 4 original, every kit figure also at 12 pixels), `pick-mark.png` (sheet R, each figure also at 12 pixels, plus the round 4 scarf version at 12 pixels for comparison), `pick-rooms3.png` (each room with its block-out small beside it and a quarter-size copy; the round 4 stone hall for comparison), `pick-place2.png` (sheet T).

## Where it goes

`art/concept/round5/` on `stage/art.c1-concept`. Append results to this file under the line below. No changes to `src/`, the shared documents or `tools/shot.mjs`. No pull request. `npm run docs:check` passes. Look at every pick sheet before reporting.

---
Built: not yet
Results:

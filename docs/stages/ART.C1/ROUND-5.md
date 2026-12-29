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
Built: 2026-12-29 on `stage/art.c1-concept`. Awaiting director review.

## Results

Start with [T, the far view](../../../art/concept/round5/pick-place2.png) for a first look before reading where he is. View [P](../../../art/concept/round5/pick-noscarf.png) and [R](../../../art/concept/round5/pick-mark.png) at 100% for the 12 px tests.

### P and R · What carries the veteran

**He is still himself up close.** Removing the scarf exposes the angle from his stooped shoulders to his chin. The heavy lids, long nose, grey streak and rough jaw carry all six faces. All six actions and eight kits keep the same staging. The generator redrew small details around the hair, collar and lapels. The bare neck looks especially thin in plate.

At 12 px I lose the face in every kit. The yellow chicken survives, the flask gives the alchemist away and the sneak almost vanishes. The old cyan scarf connected the kits at a glance.

I would try **R-B, the broad white shock**. It leaves a light patch above the shoulder at 12 px. A is the starting look from P, redrawn in the lineup. C stretches his neck too far and the tall curls disappear when small. D puts turquoise in the hair behind his ear. That patch gets much darker in reduction. None carries as much colour as the scarf. T uses the original thin streak so the mark remains an open choice.

### [S · Four rooms and the old stone hall](../../../art/concept/round5/pick-rooms3.png)

[blockout.mjs](../../../art/concept/round5/blockout.mjs) reads [provingFloor.ts](../../../src/sim/provingFloor.ts) directly. I used 120 px per step on a 1536 × 1024 canvas. Clear width is 11.6 steps with walking lines at y = 476 and 872. The hatch centres for S1 through S4 are x = 456, 576, 430 and 966.

| Measure | Steps | Pixels |
| --- | --- | --- |
| Clear storey, `level` | 2.7 | 324 |
| Wall and floor, `wall` | 0.6 | 72 |
| Floor spacing, `pitch` | 3.3 | 396 |
| Upper person, `sizes.mara` | 0.85 × 1.95 | 102 × 234 |
| Lower guard, `sizes.armour` | 0.85 × 1.6 | 102 × 192 |
| Ladder, using the gap between solids | 1.1 × 2.7 | 132 × 324 |
| Open hatch through the slab | 1.1 × 0.6 | 132 × 72 |

I compared all 31 room attempts against fixed guides. Cyan shows masonry, pink the shaft, yellow the bodies and dashed white the big props. I judged stance by feet, torso and head, allowing for hair, weapons and the jokes on the helmets. The four selected rooms have clear openings over the ladders. These are visual estimates from the overlays.

- [S1 stone hall](../../../art/concept/round5/checks/check-s1-v7.png) has the largest remaining floor offset. The guard’s boots and lower walking surface sit about 7 px low. The clerk’s hair crosses the top line. The new ladder is much narrower than M3’s. The old rail and its sense of depth are gone.
- [S2 lava forge](../../../art/concept/round5/checks/check-s2-v8.png) holds the floors and both bodies closely. The ingots moved onto the bench. The glowing seam reaches the guard’s shoes and reads more like firelight than a flow of lava.
- [S3 fungus cellar](../../../art/concept/round5/checks/check-s3-v10.png) clears the barrel and puts both guard boots inside the guide. The ladder rails flare a few pixels wide. The reader’s bun rises above the box. The lamp and giant fungus drift right, and the gills compete with the lamp.
- [S4 market hall](../../../art/concept/round5/checks/check-s4-v6.png) leaves the landing clear. The lantern shifted left, the coloured lights spread apart, the spice counter grew and the rolled carpet sits above the baskets. The frog and the cellar’s helmet mushroom are easy to miss at quarter size.

### T · Finding him

**I found him first among the figures** in T2, about 51 px tall in 1024. The gap in the upper-right railing and the warm floor under an ordinary hanging lamp drew my eye. His forward lean and mauve coat separated him from the guards. I could not see his grey streak. The seated guard at the middle table competes. I knew the composition, so a fresh viewer should judge this too.

In T1 he stands beside the table in the lamp’s spill with a dark edge against the wall. He is about 230 px tall. His soles sit a few pixels below the guard’s.

### Checks and limits

[SOURCES.md](../../../art/concept/round5/SOURCES.md) records all 46 built-in image generations, ordered references, full prompts and reasons for 35 rejections. All 46 source files match the original outputs byte for byte. I inspected all four pick sheets. Running [pick.mjs](../../../art/concept/round5/pick.mjs) again reproduced the four sheets, eight guides and 31 overlays byte for byte here. All 21 small samples measure 12 px high and their 4× copies repeat those pixels exactly.

Concept review only. Walking clearance and recognition in motion remain untested. The lead and any permanent mark are still the director’s call.

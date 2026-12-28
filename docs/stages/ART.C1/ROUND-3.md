# ART.C1 round 3: narrowing the lead, calmer and more colourful rooms, the lead in place

Concept work. Nothing under `src/` changes. Same builder conversation, same branch `stage/art.c1-concept`.

## What Gilad said about round 2 (his words, 2026-12-29)

Leads:

- C2 tired professional: love. "Really like this one"
- C3 out of her depth: love. "Love the coloring lines and proportions"
- C1 scrapper: fine. "I like the character design overall but the facial expression and fit look very single track warrior"
- C4 young mechanic: fine. "Really like the style, the character is a bit too happy go lucky"
- C6 quiet one: fine. "Face is a bit too creatury and not human, otherwise cool"
- C5 natural on camera: no. "Not a fan of the hair, something about this one isn't working for me"
- "let's do another round here and show a couple more options, I'd also like to see some dudes and when it's narrow enough also how the base character would look vs how it'd look with different gear, builds, etc."

Rooms:

- D1 frozen: love. "really like the style, coloring, the contrast of the fire"
- D2 lava forge: "Feels overly textured, like everything is made of metal, feels too noisy. I do like the character and props, and the room type is cool."
- D3 fungus: "Love the room, the mushroom, the props, I'm missing some pop and variety on the colors ... The guard's face is a little too realistic"
- D4 stone hall: "too much texture on everything that doesn't necessarily feels like it belongs"
- All four: "My main issues are over texturing in rooms that don't call for that (the ice room does for instance, but in all the other ones it just makes them feel over noisy), and that I'm missing a bit more splashes of colors, the palette feels a bit muted"

Cast in the place:

- E1: fine. "I'd love a crisper outline on the characters so they pop more against the background"
- E2: no. "the characters don't feel like they're in the same world as the room"

## The planner's reading (the brief for this round)

- **The lead has a temperament now.** He loved the two with a mixed attitude: weary but capable (C2), frightened but determined (C3). He turned down the single-note ones: all swagger (C1), all cheer (C4), all show (C5). So the lead is dry, a little worn, quietly competent, and funny because of how she or he reacts, never because of mugging. A human face.
- **Men too**, and more than one build. Round 2's six shared one stocky body, and at 12 pixels they shrank to the same brownish mark. This round varies the build and gives every candidate one saturated signature placed high on the body (a scarf, a cardigan, a hat) that is still that colour at 12 pixels.
- **Rooms: texture follows the material.** Ice may be rough. Stone, plaster, wood and metal get broad calm planes with texture only at edges, cracks and wear. No even grain over the whole picture. More splashes of saturated colour from things in the room (banners, bottles, cloth, painted doors, a second light of another hue). Guards have cartoon faces like the cast, not realistic ones.
- **People in a room** take the room's light, as in E1, and get a crisp dark outline so they separate from the background.

## What to make

Built-in image generation only, no hand edits, no game, studio, film, book or artist named in a prompt, prompts in `SOURCES.md`, AGENTS.md content limits. Use reference images as in round 2: `round2/source/c2.png` and `c3.png` for how leads are drawn, `round1/source/b5.png` and `round2/source/d1.png` for rooms.

### Sheet F: six leads, narrowed

All in the drawing manner of C2 and C3, all with the temperament above, each with a clear signature colour high on the body. For each: one colour sketch, full body, on plain mid-grey, and one sheet of six black silhouettes (three stances, three changes of gear as in round 2).

1. C2 again, refined, not redesigned: keep her face, hair streak, scarf and slouch.
2. C3 again, refined, not redesigned: keep her hair, glasses, cardigan, lanyard and axe.
3. A man: the washed-up veteran. Tall and rangy without being stretched, long rumpled coat, stubble, a bright scarf or tie, hands in pockets, has seen worse.
4. A man: out of his depth. A night-shift office worker in shirt sleeves and a loosened tie, holding a crowbar like a clipboard, deadpan.
5. A man: the big careful one. Very large and soft-spoken, small reading glasses, reluctant, carries something breakable carefully.
6. A woman of a different build from C2 and C3: lean and wiry, a wide hat brim, dry half-smile, hands in pockets.

### Sheet G: base and gear, in colour, for C2 and C3

For each of the two: one picture with four full-body colour figures side by side at the same scale, same face and head: (a) the base character in starting clothes; (b) a heavy fighter build in mismatched plate; (c) a caster build in robes with a staff or book; (d) something absurd found in a crate, such as a bathrobe and a colander helmet. She must be recognisably the same person in all four.

### Sheet H: rooms, corrected

Redo D2 lava forge, D3 fungus cellar and D4 stone hall with the room rules above, and add one new room that is naturally colourful: a dungeon market stall hall with hanging cloth, lanterns of different colours and bottles. Keep D1 unchanged for comparison on the pick sheet. Same side-on cutaway, two storeys, a ladder, one small funny moment each.

### Sheet I: the leads in place, close and far

1. The frozen barracks with C2 and C3 in it, about a quarter of the picture's height each, in the room's light, with a crisp dark outline.
2. The same in the corrected stone hall.
3. A far view: a cutaway of six to eight connected rooms on three storeys in the stone look, drawn small, with C2 somewhere in it at about one twentieth of the picture's height and a few guards elsewhere. She must be the first figure the eye finds. Say honestly in the report whether she is.

### Pick sheets (the script, extended)

`pick-lead2.png` (six leads, as before, with all six at 12 pixels on one strip), `pick-gear.png` (the two gear line-ups), `pick-rooms.png` (D1 and the four new rooms with quarter-size copies), `pick-place.png` (the three pictures of sheet I).

## Where it goes

`art/concept/round3/` on `stage/art.c1-concept`. Append results to this file under the line below. No changes to `src/`, the shared documents or `tools/shot.mjs`. No pull request. `npm run docs:check` passes. Look at all four pick sheets before reporting and say plainly which fail.

---
Built: 2026-12-29 on `stage/art.c1-concept`. Concept sheets ready for Gilad's review. No lead or room selected by the director yet.

### [I · The leads in place](../../../art/concept/round3/pick-place.png)

Start with the top picture at 100% before scrolling to the pair below. Which figure do you find first?

**I3** — I saw C2 before any of the four guards. In seven rooms over three storeys she measures about 52 px from hair to sole out of 1024. Her red scarf stands out, but the beam of light and the dimmed lamps help a lot. I knew the location from an earlier attempt. When the generator moved her I still saw her first, though she was larger in that version. This needs a fresh pair of eyes.

**I1** works best up close. The stove lights their faces and the ice throws blue back into the shadows. In **I2** the outlines hold against the lamp and C3 seems ready to take the axe to the dripping socks. The neat oval foot shadows make them feel less grounded. C3 looks angrier in both scenes than on F. The figures stand roughly 24–27% of the picture height.

### [F · Six leads](../../../art/concept/round3/pick-lead2.png)

I would take **F1** forward. She looks like she knows what is coming and has already decided it is worth the walk. **F2** is the other strong choice. Her raised brows and planted feet pull in opposite directions. Of the men, **F4** gets my vote for trying to take notes on a crowbar.

At 100%, compare the bottom strip. The first pass lost F3's coat and F6's body against the dark ground, and F4's lime shirt shrank to almost the same yellow as F2. A lighter coat, pale shirt and greener sleeves helped. **F3** still borrows too much from F1 in the streak, scarf and stoop. **F5** keeps his size and pink shoulders but loses the cup that explains his caution. **F6** has the clearest brim and the weakest identity when the armour or colander replaces it. F4's pencil disappears too. Some black gear studies rely on white seams.

### [G · Starting clothes and three builds](../../../art/concept/round3/pick-gear.png)

Both keep their faces. **G1** keeps the red scarf through mismatched plate, caster robes and the duck bathrobe. The heavy boots change her stride. **G2** keeps the curls, glasses and work pass, even over the carrot bathrobe. Her yellow shoulders vanish with the cardigan, so I trust her silhouette more than her colour across builds. Each row is one generated picture at a common scale. The feet and eyes vary slightly in height.

### [H · Rooms and quarter-size comparisons](../../../art/concept/round3/pick-rooms.png)

**H1** comes closest to D1's light contrast. The pots read as clay, the wheel as wood, and the fire picks out the guard. **H2** has the best colour change. The yellow-green gills survive reduction but the helmet mushroom and H1's marshmallow are easy to miss. **H3** gives the figures space at the cost of a nearly empty upper walk. **H4** has its own shape after the first market repeated the stone hall. At a quarter size the lanterns and cloth compete with the guard and I lose the frog.

### Checks and limits

I inspected all four assembled sheets. The built-in generator used C2 and C3 as character references and B5 and D1 for the rooms. [Sources](../../../art/concept/round3/SOURCES.md) include the full prompts, ordered references and reasons for keeping 21 and rejecting 14 attempts. All 35 files matched the generator originals byte for byte. D1 matched round 2. No hand edits.

The [script](../../../art/concept/round3/pick.mjs) rebuilt all four PNGs identically from a clean copy of the script and sources. Pixel checks covered all six 12 px heights, strip copies and 4× enlargements, all five quarter-size comparisons and the far view at 1:1. `npm run docs:check` passed. The 12 px test covers starting clothes on one dark ground. Motion, changing light and gear at play scale remain untested.

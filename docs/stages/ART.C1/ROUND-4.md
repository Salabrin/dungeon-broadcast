# ART.C1 round 4: two leads in depth, rooms with their texture back

Concept work. Nothing under `src/` changes. Same builder conversation, same branch `stage/art.c1-concept`.

## What Gilad said about round 3 (his words, 2026-12-29)

- All six leads: love. "Let's do one more round with F1 and F3, each of them in different poses and facial expressions, and different gear types and archtypes"
- Both gear line-ups: love.
- H1 lava forge: "Feels like we overcorrected on some of the textures here, things like the apron, the bellows, the wooden wheel do need the appropriate textures, just no the overly noisy texture over everything we had before"
- H2 fungus cellar: no. "The color pops look good, but the background is overly flat and smooth now"
- H3 stone hall: "Same issue, overly smooth and flat now, I like having a bit more color"
- H4 market hall: "Same issue with the textures, good color pop, I like seeing a more populated room that feels a bit more organic, do note the physical space issues here though"
- The far view and both rooms with the leads in them: love. What he saw first in the far view: "The light and the character lit by it"

## The planner's reading (the brief for this round)

- **F1 and F3 go deep.** The others stay as cast. The question now is whether each holds up as a person across moods, actions and classes, and what never changes about them.
- **Rooms sit between round 2 and round 3.** Round 2 put one noisy grain over everything. Round 3 removed texture altogether. Wanted: every material drawn as that material (wood has grain, cloth has weave and folds, leather is worn, iron is pitted, stone has chips and brush marks), with broad quiet areas between, as in the frozen barracks `d1`. Keep round 3's colour.
- **Rooms are places a body can walk.** In H4 the upper platform, the ladder and the stalls do not agree about where the floor is. Every room is a strict side-on cutaway: flat floors that run wall to wall, a ladder that passes through a visible hatch, every person and prop standing on a floor, one consistent scale, enough headroom for a figure on each storey.
- **Rooms are lived in.** He liked the fuller, more organic market. Each room gets more things, placed as if people use them, without filling the middle tones with clutter.
- **Light leads the eye.** He found the lead by the light on her. Keep one clear pool of light per picture, and put the thing that matters in it.

## What to make

Built-in image generation only, no hand edits, no game, studio, film, book or artist named in a prompt, prompts and rejected attempts in `SOURCES.md`, AGENTS.md content limits (in particular nobody in underwear). Reference images: `round3/source/f1.png` and `g1-v2.png` for F1, `round3/source/f3-v2.png` for F3, `round2/source/d1.png` for room texture, `round3/source/h1.png`, `h3.png`, `h4-v2.png` for room colour.

F1 keeps her face, grey hair streak, earring, red scarf and slouch in every picture. F3 keeps his long face, grey streak, stubble, blue scarf and stoop. Same drawing manner, proportions and line as round 3. Plain mid-grey backgrounds for sheets J, K and L.

### Sheet J: poses, one picture per lead

Six full-body figures at the same scale, in starting clothes: standing idle; walking; climbing a ladder; swinging a weapon mid-blow; flinching from a hit; sitting down for a rest with a drink.

### Sheet K: faces, one picture per lead

Six head-and-shoulders studies: dry amusement; alarm; anger; exhaustion; concentration; real delight. The same person in all six. No expression may turn them into a mugging cartoon.

### Sheet L: kits, two pictures per lead, four figures each

Same face and head in every figure, same scale, full body.

- First picture: starting clothes; heavy fighter in mismatched plate; caster in robes with a staff or book; something absurd from a crate. For F1 reuse `g1-v2.png` unchanged. Make F3's.
- Second picture, for both: a sneak in dark light leathers with two knives; an archer with a bow, quiver and cloak; an alchemist with an apron, satchels and bottles; a tinkerer with a tool belt, goggles pushed up and a strange device.

Each kit must read as its class from the outline alone, and the person must read as themselves from the head and scarf alone.

### Sheet M: rooms, with the rules above

Redo the lava forge, fungus cellar, stone hall and market hall. Keep each room's idea, palette and joke from round 3. Change the surfaces, the fullness and the physical sense as the reading says. Guards: cartoon faces, but not cuter than the leads; they are a threat who happens to be funny.

### Sheet N: both leads in place

One picture: F1 and F3 standing in the new stone hall, about a quarter of the picture's height, in the room's light, crisp dark outline, one of them in the lamp's pool of light and one at its edge.

### Pick sheets (the script, extended)

`pick-poses.png` (both pose pictures), `pick-faces.png` (both face pictures), `pick-kits.png` (all four kit pictures, with each of the sixteen figures also at 12 pixels on a dark strip under its picture), `pick-rooms2.png` (the frozen barracks `d1` and the four new rooms, each with a quarter-size copy), `pick-pair.png` (sheet N).

## Where it goes

`art/concept/round4/` on `stage/art.c1-concept`. Append results to this file under the line below. No changes to `src/`, the shared documents or `tools/shot.mjs`. No pull request. `npm run docs:check` passes. Look at every pick sheet before reporting. Say plainly which kits lose the person, which rooms still fail the walking test, and whether any face stopped looking like the same person.

---
Built: not yet
Results:

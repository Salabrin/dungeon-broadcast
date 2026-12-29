# ART.C1 round 8: the approved look, kept full, with the machine signs taken out

Concept work. Nothing under `src/` changes. Same builder conversation, same branch `stage/art.c1-concept`.

## What Gilad said about round 7 (his words, 2026-12-29)

- Y-C, built from layers: fine. "This is better, I especially like the scale, but still missing a lot of the details"
- Y-A, rules only: no. "This is very barebones and missing nay sort of character"
- Y-B, value plan first: no. "Same issue, we lost almost all the details, also the styling is way off from the apporved concept direction"
- Y-D, simplified repaint: no. "Completly off from the concepts and missing all of the details"
- Most hand-made: "None of them". How full: "Too empty and dark; bring back architecture, depth and things".
- Gatekeepers: Doorman, Toll collector and Retired champion all love. "Keep several; a different gatekeeper on different floors". No gatekeeper work this round.

## The planner's reading

Round 7 failed, and the brief caused it. It set a minimum for quiet area and no maximum, told the builder to paint quiet areas flat, and replaced the approved colours with a new grey-violet palette. The result was empty, dark and in a different style: 59 to 79 percent of each picture is near black, against 12 percent in the round 4 stone hall he loved.

So this round changes one thing only. **The approved look stays, with all its detail. Only the specific machine signs come out.**

- **The approved look** is what he has already marked: the round 4 stone hall (`round4/source/m3-v3.png`, love), both prop sheets (`round6/source/w1.png`, `w2-v3.png`, love), and the round 6 rooms for their architecture and depth (fine). Painted stone, arches, depth, things that attach properly, lived-in.
- **The machine signs to remove**, and nothing else:
  1. The same lamp, bracket, capital or statue repeated. Every repeated kind of thing differs from its neighbours, and some are missing or mended.
  2. A glow in every arch and a shine on every edge. Three planned lights only, listed below. What they do not reach is dimmer and simpler, but still painted stone, never empty black.
  3. Mirror symmetry and even spacing.
  4. Ornament by habit: carved faces, gilding and scrollwork that belong to nobody. Each thing has a use and an owner.
  5. Equal sharpness everywhere. The far end of the hall recedes: lower contrast and larger shapes, still drawn.
- **Scale** (the planner's guess at what he liked in Y-C): small people in a large hall, placed by the script at the game's true sizes.

## What to make

### Step 0: the measuring script

Extend `art/concept/round7/measure.mjs` as `art/concept/round8/measure.mjs` with one more figure: **black**, the share of pixels of the 600-pixel reduction whose brightness is under 30 of 255. The planner's figures for it: `m3-v3` 12.1%, `x2-v4` 16.7%, `w1` 2.5%, `yc` 66.3%. If yours differ by more than three points, report yours and carry on with them. Do not stop.

**The target window for every room picture this round** (a range this time, not a floor):

| Figure | Window | For comparison |
| --- | --- | --- |
| Quiet | 10% to 35% | stone hall 10%, props sheet 34%, Y-C 72% |
| Busy | 40% to 65% | stone hall 54%, props sheet 47%, round 6 hall 82%, Y-C 6% |
| Black | at most 25% | stone hall 12%, round 6 hall 17%, Y-C 66% |
| Mirror | at most 0.6 | |

A picture outside the window is shown with its figures and a line saying which way it missed. Do not chase the numbers with a filter.

### Sheet AA: the west end of the clan hall, three ways, all in the approved look

All three use `round6/layout/plan-x2.png`, the round 6 cast, and the same three lights: cold daylight from the window upper left, a warm lamp over the camp on the middle landing, a warm lamp by the bottom-left door. Colours are the approved ones: blue-grey stone, dark oak, warm lamp light, clan red as the one accent.

- **AA1, layers, fully dressed** (the main bet; Y-C's method). The script assembles it at 1920 by 960 at the game's true sizes, as in round 7.
  - The back wall is one painted layer in the stone hall's manner: arches, piers, depth, a far end that recedes. Style references `m3-v3.png` and `x2-v4.png`.
  - Landings, bridge, stairs, ladders, door and window are separately generated parts in the prop sheets' manner, each showing what holds it up.
  - At least twelve furnishings from the prop sheets' vocabulary (bunk, table and bench, banner, crates, barrel, chest, shelf, hanging lamp, cooking pot), placed unevenly, each attached to something. Cut them from `w1.png` and `w2-v3.png` where the angle fits; generate to match where it does not.
  - No part is used twice unchanged. The three lights are painted falloff, soft at the edge, not hard cones.
- **AA2, the round 6 hall with the signs removed.** Edit `round6/source/x2-v4.png`, keeping its rendering and every piece of architecture. Remove the five signs above and nothing else. Two edit passes at most.
- **AA3, a fresh painting in the stone hall's manner.** One new painting on the plan with `m3-v3.png` as the style reference and `round7/layout/values-x2.png` for where light and dark fall. Full detail where the three lights land, simpler drawn stone elsewhere. Three attempts at most.

For each, name in one line the two places the eye should land, and list what you removed or varied.

### Pick sheet

`art/concept/round8/pick-rooms.png`, built by the script: each candidate at full size with its quarter size, the plan check overlay and its four figures; beside them, small, the round 4 stone hall, the round 6 hall and Y-C for comparison.

## Where it goes

`art/concept/round8/` with `source/`, `checks/`, `SOURCES.md` (every prompt, every attempt, the figures), the scripts and the pick sheet. Commit and push to `stage/art.c1-concept`. No pull request.

## Out of scope

Anything under `src/`. Shared documents. New enemies or gatekeepers. Other rooms. Any blur, noise or filter used to hit a number.

## Assumed by the planner (say if any is wrong)

1. "The approved concept direction" means the round 4 stone hall, the prop sheets and the round 6 rooms' rendering.
2. What he liked in Y-C's scale is small people in a large hall at the game's true sizes.
3. The window's numbers. They come from pictures he loved, not from him.
4. Whether a room reads as hand-made is still open: he chose "None of them". This round tests whether removing the named signs is enough when the detail stays.

## Results

(the builder appends: figures, what was removed or varied, which candidate it would pick and what still looks wrong)

### Builder's comparison

[Full pick sheet](../../../art/concept/round8/pick-rooms.png) · [Half-size preview](../../../art/concept/round8/checks/preview.png) · [All figures, prompts and attempts](../../../art/concept/round8/SOURCES.md)

**I would pick AA1.** In the quarter view I can find the little kitchen, follow both climbs and still see a much deeper hall beyond them. The repairs and the household things feel specific to the people who live here. The upper window competes for my first glance. AA2 has a better exchange between the cooks. I do not think the three pictures settle whether removing the five signs is enough.

I took the middle landing to mean the supper walk at the head of the stair, as in X2 and the light study. The black figures for the four controls reproduced the planner's values exactly. The window applies to the source art at native size. Each row below is a complete room attempt. The sheet also shows the six alternatives in a strip below the three picks.

| Picture | Quiet | Busy | Black | Mirror | Window |
| --- | ---: | ---: | ---: | ---: | --- |
| AA1 first wall | 0.0% | 76.0% | 1.2% | -0.032 | quiet low, busy high |
| AA1 second wall | 6.0% | 54.3% | 0.4% | 0.063 | quiet low |
| AA1 third wall | 13.3% | 57.0% | 2.1% | -0.168 | in range |
| **AA1 final assembly** | 13.3% | 57.0% | 2.0% | -0.155 | in range |
| AA2 first edit | 10.3% | 56.3% | 12.2% | -0.128 | in range |
| **AA2 second edit** | 3.3% | 55.7% | 18.6% | -0.126 | quiet low |
| **AA3 first painting** | 3.0% | 59.0% | 1.8% | 0.044 | quiet low |
| AA3 second painting | 0.7% | 59.7% | 2.2% | 0.028 | quiet low |
| AA3 third painting | 8.0% | 52.7% | 11.5% | 0.057 | quiet low |

### Where to look and what still feels generated

- **AA1** — the cooks under the bell lamp, then the patched window. I varied the supports, ladder woods and repairs, changed one lamp to a wall lantern and used an off-centre wheel with replacement panes. Fifteen furnishing groups include the clothesline, loaded shelf and a pot on a brazier on stone. Soft local light falls on the stone and floor. The far gallery loses contrast. The bridge bands still repeat, the kitchen shelf carries a conspicuous patch of wall, and the light pools look smoother than the brushwork. The stair endpoints fit better than the individual treads.
- **AA2** — the pot between the squatters, then the wheel window. I removed the extra glows, statues, carved heads, gilding and animal panels. A missing rail section has a rope repair and the upper ladder has two lashed rungs. The second edit puts the lamp over supper and stops it shining straight through the deck. I preferred those changes despite losing quiet area. Some gallery openings disappeared. Similar capitals, the repeated arch rhythm and the precise radial window still look mechanical. The window can win over the cooks.
- **AA3** — the bread table, then the bunk in the daylight. The loaded loft, uneven stores, worn banner and side gallery carry the detail without gilding. I chose the first painting for its continuous route. The second shifted the kitchen down and filled the distance with diners. The third lost the stair connection altogether. The first still has three similar socks and similar ladders, a sagging bridge, oversized people and a low landing with little visible support.

### Checks

AA1 uses the same 1920 × 960 plan, 72.1875 pixels per step and two 47 × 83 pixel squatters. It took 12 generations and four script assemblies. AA2 used its two edits and AA3 its three fresh paintings. I inspected the board, quarter views and plan overlays. The 17 generated PNGs match their originals and the full rebuild left all 26 PNG hashes unchanged. The palette, scale interpretation and measurement ranges are working assumptions for this test. These are concept pictures awaiting the director's verdict.

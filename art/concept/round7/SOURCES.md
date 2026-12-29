# Round 7 / West hall and gatekeepers

I used the built-in image generator (`image_gen.imagegen`, opaque PNG, `transparent_background: false`). Each entry below gives the complete submitted text and all reference images, in order. Paths start here. Each generated file in `source/` is an unchanged copy. Compositions, overlays, reductions and measurements are scripted. There are no manual paint changes or external assets.

## How to reproduce the comparison

Use Node 24, the repository's installed dependencies and local Chrome. Set `CHROME` if necessary. From the repository root run these in order.

```sh
node art/concept/round7/measure.mjs
node art/concept/round7/values.mjs
node art/concept/round7/layers.mjs
node art/concept/round7/pick.mjs
```

The first command checks the five controls in the [brief](../../../docs/stages/ART.C1/ROUND-7.md). Give it paths to measure arbitrary pictures. The last command measures the source images, guards the room picks at full precision, makes the overlays and both boards, then measures those outputs separately. The first row on the room sheet contains the old hall and the study for context. The four candidates are below. All five hall views use the same 1200 × 600 frame, 300 × 150 inset and 600 × 300 overlay. Full checks are in `checks/`.

## Cost and decisions

- A took two fresh generations from the plan. B took three fresh generations from one scripted study, plus one request refused before generation. None of these used a prior painting as the next input. D took exactly one repaint of the old hall.
- C took nine single-object generations and two scripted assemblies. The first assembly, [yc-first](checks/yc-first.png), passed the gate but sparse sampling made bright flecks in the tiny figures. I rejected it. The kept script reduces large cutouts in stages, seats the stairs farther under the beam, moves the east pier clear of the stair foot and adjusts the three hard light shapes. Neither assembly involved a repaint.
- The wall, braced landing, ladder, stair, bridge, pier, door, window and the extra pot with brazier and slab come from this round. The hanging lamps come from W1. The crate, table and hanging cloth come from W2. Shears and the spoon thief come from V1. The light uses hard-edged shapes on the rear plane, contact shadows and one multiply layer opened in three places.
- Z took one generation for all three jobs. The sheet uses the original Key breaker and the approved veteran's profile from V4 and U1. Like round 6, the script fits the occupied bounds including gear to 5 × 6 and 0.85 × 1.95 steps. At 12 pixels per veteran a gatekeeper is 31 × 37 pixels. The strips also show the same pixels enlarged four times.
- Total 16 generated PNGs and one validation failure. The log includes that request. Trailing spaces on prompt lines have been trimmed.

## Measurements

The gate applies to the four full room candidates. The other numbers document the comparisons, parts and checks. The last column is the correlation with the four-grey study on a 64 × 32 grid. Mirror always compares a picture with its own reflection.

| Picture | Use | Quiet | Busy | Mirror | With study |
| --- | --- | ---: | ---: | ---: | ---: |
| [../round6/source/x2-v4.png](../round6/source/x2-v4.png) | Control | 0.3% | 81.7% | -0.025 |  |
| [../round6/layout/plan-x2.png](../round6/layout/plan-x2.png) | Reference | 71.7% | 4.0% | 0.909 |  |
| [layout/values-x2.png](layout/values-x2.png) | Four greys | 71.0% | 2.7% | 0.046 |  |
| [checks/yc-first.png](checks/yc-first.png) | Rejected C assembly | 75.3% | 6.3% | -0.233 |  |
| [../round6/source/w2-v3.png](../round6/source/w2-v3.png) | Reference | 26.8% | 58.8% | 0.227 |  |
| [../round6/source/v1.png](../round6/source/v1.png) | Reference | 29.6% | 60.0% | 0.209 |  |
| [../round6/source/u1-v4.png](../round6/source/u1-v4.png) | Reference | 49.6% | 40.4% | 0.268 |  |
| [../round6/source/v4.png](../round6/source/v4.png) | Reference | 9.0% | 86.5% | -0.038 |  |
| [source/bridge.png](source/bridge.png) | C part | 58.0% | 13.5% | 0.790 |  |
| [source/door.png](source/door.png) | C part | 55.8% | 3.4% | 0.849 |  |
| [source/ladder.png](source/ladder.png) | C part | 63.4% | 4.3% | 0.965 |  |
| [source/landing.png](source/landing.png) | C part | 81.0% | 17.0% | 0.889 |  |
| [source/pillar.png](source/pillar.png) | C part | 86.8% | 1.3% | 0.962 |  |
| [source/pot.png](source/pot.png) | C part | 58.9% | 12.2% | 0.882 |  |
| [source/stair.png](source/stair.png) | C part | 72.7% | 10.2% | 0.270 |  |
| [source/wall.png](source/wall.png) | C part | 70.7% | 0.0% | 0.074 |  |
| [source/window.png](source/window.png) | C part | 67.0% | 3.8% | 0.809 |  |
| [source/ya.png](source/ya.png) | Rejected A1 | 56.3% | 24.3% | -0.146 |  |
| [source/ya2.png](source/ya2.png) | Pick A | 62.3% | 16.7% | -0.162 |  |
| [source/yb.png](source/yb.png) | Rejected B1 | 62.7% | 8.0% | -0.138 | 0.827 |
| [source/yb2.png](source/yb2.png) | Rejected B2 | 53.0% | 26.0% | 0.011 | 0.867 |
| [source/yb3.png](source/yb3.png) | Pick B | 54.0% | 18.0% | -0.025 | 0.866 |
| [source/yc.png](source/yc.png) | Pick C | 72.0% | 6.0% | -0.259 |  |
| [source/yd.png](source/yd.png) | Pick D | 43.7% | 14.0% | -0.067 |  |
| [source/z.png](source/z.png) | Z1 to Z3 | 11.5% | 84.0% | 0.263 |  |
| [checks/check-x2.png](checks/check-x2.png) | Overlay | 0.3% | 79.0% | 0.014 |  |
| [checks/check-ya.png](checks/check-ya.png) | Overlay | 60.3% | 19.0% | -0.145 |  |
| [checks/check-yb.png](checks/check-yb.png) | Overlay | 54.7% | 28.7% | -0.014 |  |
| [checks/check-yc.png](checks/check-yc.png) | Overlay | 59.7% | 11.7% | -0.248 |  |
| [checks/check-yd.png](checks/check-yd.png) | Overlay | 43.3% | 26.7% | -0.052 |  |
| [pick-handmade.png](pick-handmade.png) | Board | 20.5% | 54.1% | 0.535 |  |
| [pick-gatekeeper.png](pick-gatekeeper.png) | Board | 8.9% | 63.1% | 0.886 |  |

## Generation log

### ya.png

Rejected even though it passes the gate. The diners sit on the ground and the lower landing disappears over their heads. The unsupported stair treads and bright strip all the way down the bridge also give it away.

Reference order — `../round6/layout/plan-x2.png`, `../round6/source/w1.png`, `../round6/source/w2-v3.png`, `../round4/source/m3-v3.png`.

```text
Paint a fresh picture of the west end of an underground clan hall. Strict flat side elevation, full bleed landscape exactly 2:1. Copy reference 1's black WALK LINES exactly, not its grey margin. Ground 91% down, one door cut at the extreme left. Long LOWER landing at 70% down runs from left to 64% width then descends by one shallow stair to the right reaching ground at 87%. Middle deck halfway down from left to 49%. Top bridge at 30% down from 42% across to off right. TWO separate, short, staggered rung ladders near centre, lower one at 42% across starts on the supper deck and climbs through an actual notch in the middle deck, next one at 45.5% starts there up through another notch in the bridge. None goes to ground. Keep an open walk. Wood borne on solid knees pinned to piers, chain ends and feet attached, objects bearing weight in the right order.
Use the first prop sheet for painted material shorthand (split oak, blunt chipped stone, dark iron), second prop sheet for the lively taper of ink contours and patched red cloth, last hall scene for depth and calm behind the walkable plane. Do not copy their composition, decoration, polish or density.
An intimate, lopsided hand-painted cut-paper gouache illustration. A small clan has moved into a gigantic space. The eye FIRST catches their supper on the LOWER landing left of centre: two small angular ragged squatters in work clothes, patched red hanging cloth tied to the beam, cups, one black pot cooking on an enclosed iron brazier standing on a thick visible stone slab on the deck. No visible flame or light from it. Spend your strokes here: stray dry brush edges, one crooked repair, a few delicious chips. SECOND the tall narrow off-centre cold window high on the left, cut boldly out of shadow. Exactly THREE sources: this one window is the main light, one warm shaded pendant on a short chain fastened under the middle deck over supper, one small lamp fixed beside the ground door at extreme bottom left. Nothing else shines. Light pools are solid angular cut shapes, absolutely no glow effect. Grey-violet stone, dark oak, almost-black purple ink, cold pale light, one warm apricot lamp colour, clan red the only accent. No gold.
Leave two thirds untouched, plain solid flat paint. Vaults overhead, wall under landings, bare floor and the entire distant right hall are quiet. Suggest a single enormous receding arch by overlapping two near-black violet silhouettes, lose edges in them. Do NOT draw individual blocks, pattern, grain, noise, scratches, diffuse texture, mist, airbrush, gradients, soft focus or glossy highlights. Only a few rough, thick to thin, slightly wandering knife cuts in the shapes. No repeats except rungs and treads. Nothing symmetrical, no fancy ornament, faces in stone, statues, borders, text, symbols or extra openings.
```

### ya2.png

Fresh painting from the same four references. Kept for A. The cooks are on a continuous deck, the slab reads and the steps have a solid base. The upper bridge seems to rest on the ladder.

Reference order — `../round6/layout/plan-x2.png`, `../round6/source/w1.png`, `../round6/source/w2-v3.png`, `../round4/source/m3-v3.png`.

```text
A cutaway mural of a clandestine kitchen wedged between two shelves high above a dark cellar in a giant underground clan hall. The bottom storey (below the stair head) MUST be EMPTY DARK AIR behind supporting posts except the door with its lamp. NO people or cooking there. Camp is small, standing ON TOP OF the unbroken long plank at the HEAD of the stairs, between the two parallel decks LEFT of the ladder feet, between 54 and 70 percent down the page. A squat person stands only one tenth of image height. Plant a solid triangular masonry mass under the stair treads. Lose the long right span in deep shadow, no line of light along it.
Strict flat side elevation, full bleed landscape exactly 2:1. Copy reference 1's black WALK LINES exactly, not its grey margin. Ground 91% down, one door cut at the extreme left. Long LOWER landing at 70% down runs from left to 64% width then descends by one shallow stair to the right reaching ground at 87%. Middle deck halfway down from left to 49%. Top bridge at 30% down from 42% across to off right. TWO separate, short, staggered rung ladders near centre, lower one at 42% across starts on the supper deck and climbs through an actual notch in the middle deck, next one at 45.5% starts there up through another notch in the bridge. None goes to ground. Keep an open walk. Wood borne on solid knees pinned to piers, chain ends and feet attached, objects bearing weight in the right order.
Use the first prop sheet for painted material shorthand (split oak, blunt chipped stone, dark iron), second prop sheet for the lively taper of ink contours and patched red cloth, last hall scene for depth and calm behind the walkable plane. Do not copy their composition, decoration, polish or density.
An intimate, lopsided hand-painted cut-paper gouache illustration. A small clan has moved into a gigantic space. The eye FIRST catches their supper on the LOWER landing left of centre: two small angular ragged squatters in work clothes, patched red hanging cloth tied to the beam, cups, one black pot cooking on an enclosed iron brazier standing on a thick visible stone slab on the deck. No visible flame or light from it. Spend your strokes here: stray dry brush edges, one crooked repair, a few delicious chips. SECOND the tall narrow off-centre cold window high on the left, cut boldly out of shadow. Exactly THREE sources: this one window is the main light, one warm shaded pendant on a short chain fastened under the middle deck over supper, one small lamp fixed beside the ground door at extreme bottom left. Nothing else shines. Light pools are solid angular cut shapes, absolutely no glow effect. Grey-violet stone, dark oak, almost-black purple ink, cold pale light, one warm apricot lamp colour, clan red the only accent. No gold.
Leave two thirds untouched, plain solid flat paint. Vaults overhead, wall under landings, bare floor and the entire distant right hall are quiet. Suggest a single enormous receding arch by overlapping two near-black violet silhouettes, lose edges in them. Do NOT draw individual blocks, pattern, grain, noise, scratches, diffuse texture, mist, airbrush, gradients, soft focus or glossy highlights. Only a few rough, thick to thin, slightly wandering knife cuts in the shapes. No repeats except rungs and treads. Nothing symmetrical, no fancy ornament, faces in stone, statues, borders, text, symbols or extra openings.
The bottom storey (below the stair head) MUST be EMPTY DARK AIR behind supporting posts except the door with its lamp. NO people or cooking there. Camp is small, standing ON TOP OF the unbroken long plank at the HEAD of the stairs, between the two parallel decks LEFT of the ladder feet, between 54 and 70 percent down the page. A squat person stands only one tenth of image height. Plant a solid triangular masonry mass under the stair treads. Lose the long right span in deep shadow, no line of light along it.
```

### yb.png

Rejected. Very close to the large shapes but the bridge stops unsupported in the air and the cooks repeat the same raised mug pose from A. Door too far right.

Reference order — `layout/values-x2.png`, `../round6/layout/plan-x2.png`, `../round6/source/w1.png`, `../round6/source/w2-v3.png`, `../round4/source/m3-v3.png`.

```text
Paint IN the first image, a four-value underpainting of the west clan hall. Trace and preserve its silhouette shapes, negative space and relative brightness almost exactly. Follow the open notch and deck positions in reference 2, the black line plan. Keep the pitched white shaft upper left, precisely bounded diagonal wedge, dark vault, black underside and black floor, dark grey distant arch on right and tiny pool bottom left. The white triangular patch is the hanging lamp's light behind the little people and their camp, not a tent. Preserve the big shapes as flat unbroken areas of opaque paint, with purposeful angular edges. Avoid treating the shapes as outlines, letters, windows in the distance, or objects. Strict flat side elevation, full bleed landscape exactly 2:1. Copy reference 2's black WALK LINES exactly, not its grey margin. Ground 91% down, one door cut at the extreme left. Long LOWER landing at 70% down runs from left to 64% width then descends by one shallow stair to the right reaching ground at 87%. Middle deck halfway down from left to 49%. Top bridge at 30% down from 42% across to off right. TWO separate, short, staggered rung ladders near centre, lower one at 42% across starts on the supper deck and climbs through an actual notch in the middle deck, next one at 45.5% starts there up through another notch in the bridge. None goes to ground. Keep an open walk. Wood borne on solid knees pinned to piers, chain ends and feet attached, objects bearing weight in the right order.
Use the first prop sheet for painted material shorthand (split oak, blunt chipped stone, dark iron), second prop sheet for the lively taper of ink contours and patched red cloth, last hall scene for depth and calm behind the walkable plane. Do not copy their composition, decoration, polish or density.
An intimate, lopsided hand-painted cut-paper gouache illustration. A small clan has moved into a gigantic space. The eye FIRST catches their supper on the LOWER landing left of centre: two small angular ragged squatters in work clothes, patched red hanging cloth tied to the beam, cups, one black pot cooking on an enclosed iron brazier standing on a thick visible stone slab on the deck. No visible flame or light from it. Spend your strokes here: stray dry brush edges, one crooked repair, a few delicious chips. SECOND the tall narrow off-centre cold window high on the left, cut boldly out of shadow. Exactly THREE sources: this one window is the main light, one warm shaded pendant on a short chain fastened under the middle deck over supper, one small lamp fixed beside the ground door at extreme bottom left. Nothing else shines. Light pools are solid angular cut shapes, absolutely no glow effect. Grey-violet stone, dark oak, almost-black purple ink, cold pale light, one warm apricot lamp colour, clan red the only accent. No gold.
Leave two thirds untouched, plain solid flat paint. Vaults overhead, wall under landings, bare floor and the entire distant right hall are quiet. Suggest a single enormous receding arch by overlapping two near-black violet silhouettes, lose edges in them. Do NOT draw individual blocks, pattern, grain, noise, scratches, diffuse texture, mist, airbrush, gradients, soft focus or glossy highlights. Only a few rough, thick to thin, slightly wandering knife cuts in the shapes. No repeats except rungs and treads. Nothing symmetrical, no fancy ornament, faces in stone, statues, borders, text, symbols or extra openings.
The bottom storey (below the stair head) MUST be EMPTY DARK AIR behind supporting posts except the door with its lamp. NO people or cooking there. Camp is small, standing ON TOP OF the unbroken long plank at the HEAD of the stairs, between the two parallel decks LEFT of the ladder feet, between 54 and 70 percent down the page. A squat person stands only one tenth of image height. Plant a solid triangular masonry mass under the stair treads. Lose the long right span in deep shadow, no line of light along it.
```

### wall.png

Kept as the full rear plane. The conventionally brushed patches are still visible at left.

Reference order — `../round6/source/w1.png`, `../round6/source/w2-v3.png`, `../round4/source/m3-v3.png`.

```text
Paint one isolated component, to be cut out for a layered side-view painting. A single wide, quiet FAR WALL panel. A huge ancient pierced arcade receding in silhouette into a deeper vault. This is the backmost slice of architecture BEHIND an underground clan hall. Landscape ratio 2:1. Fill nearly all the picture with one rectangular painted backdrop, twice as wide as it is tall, square corners, isolated on a very narrow plain mid-grey margin. Within it, edge to edge architecture, NO walkable ground, no signs of habitation, no texture. An enormous free span starting off the top left in grey violet stone, a single thick broken arch return near the centre, two very different arch silhouettes diminishing to the right, trailing into solid deep dull purple. NO openings to the outdoors. Use three dull tones of violet, middle value at left sliding by abrupt solid shapes to dark right. As simple as a shadow puppet. NO window, lights, foreground objects or setting beyond the panel.
Use the first prop sheet for painted material shorthand (split oak, blunt chipped stone, dark iron), second prop sheet for the lively taper of ink contours and patched red cloth, last hall scene for depth and calm behind the walkable plane. Do not copy their composition, decoration, polish or density.
A few big deliberate broken brush cuts and a weighty uneven almost-black ink contour. Keep most shapes flat and still, very limited dark oak and purple slate shadows, violet black iron. Quiet unlit colour, matte, no grain, blur, reflected glow, rim highlights, gold, carvings, statues, symmetry of decoration or scrollwork. No labels, other assets, cast shadow or horizon. Show the entire object on absolutely uniform plain mid-grey #808080 with a little breathing room, no border.
```

### landing.png

Kept. The iron bolts give two clear fixing points per span.

Reference order — `../round6/source/w1.png`, `../round6/source/w2-v3.png`, `../round4/source/m3-v3.png`.

```text
Paint one isolated component, to be cut out for a layered side-view painting. A very long single horizontal dark oak landing in strict SIDE ELEVATION, as thin as a shelf. Width to total height about 6:1. The deck is a thin beam with modest thickness, absolutely horizontal all the way. Two unevenly spaced triangular knee braces UNDER the deck, pegged to short vertical mounting blocks and bolted underneath, nothing else. Square ends. No rail, legs, floor line, or wall. Landscape 3:1.
Use the first prop sheet for painted material shorthand (split oak, blunt chipped stone, dark iron), second prop sheet for the lively taper of ink contours and patched red cloth, last hall scene for depth and calm behind the walkable plane. Do not copy their composition, decoration, polish or density.
A few big deliberate broken brush cuts and a weighty uneven almost-black ink contour. Keep most shapes flat and still, very limited dark oak and purple slate shadows, violet black iron. Quiet unlit colour, matte, no grain, blur, reflected glow, rim highlights, gold, carvings, statues, symmetry of decoration or scrollwork. No labels, other assets, cast shadow or horizon. Show the entire object on absolutely uniform plain mid-grey #808080 with a little breathing room, no border.
```

### ladder.png

Kept. Eight rungs, open grey between them and hooks facing out.

Reference order — `../round6/source/w1.png`, `../round6/source/w2-v3.png`, `../round4/source/m3-v3.png`.

```text
Paint one isolated component, to be cut out for a layered side-view painting. A single short dark oak ladder seen dead straight on. Parallel upright stiles, eight simple rungs, two little iron crook hooks gripping thin air at top and two steel foot caps on one level. Full object, about 3 times taller than wide. Empty grey in the gaps. No crossbeam or floor. Portrait 1:2.
Use the first prop sheet for painted material shorthand (split oak, blunt chipped stone, dark iron), second prop sheet for the lively taper of ink contours and patched red cloth, last hall scene for depth and calm behind the walkable plane. Do not copy their composition, decoration, polish or density.
A few big deliberate broken brush cuts and a weighty uneven almost-black ink contour. Keep most shapes flat and still, very limited dark oak and purple slate shadows, violet black iron. Quiet unlit colour, matte, no grain, blur, reflected glow, rim highlights, gold, carvings, statues, symmetry of decoration or scrollwork. No labels, other assets, cast shadow or horizon. Show the entire object on absolutely uniform plain mid-grey #808080 with a little breathing room, no border.
```

### stair.png

Kept. A continuous stone web carries the treads, with a single patch. The number of rises differs from the guide.

Reference order — `../round6/source/w1.png`, `../round6/source/w2-v3.png`, `../round4/source/m3-v3.png`.

```text
Paint one isolated component, to be cut out for a layered side-view painting. One long shallow flight of THIRTEEN equal stone stair steps seen exactly in side elevation. Solid triangular mass with vertical left end and horizontal baseline. Descending from upper LEFT to bottom RIGHT, proportions 2.22 times wider than high, no overhang, rail, perspective or posts. Whole side a flat very dark grey violet shadow. The treads are worn slabs with one repair. Wide landscape.
Use the first prop sheet for painted material shorthand (split oak, blunt chipped stone, dark iron), second prop sheet for the lively taper of ink contours and patched red cloth, last hall scene for depth and calm behind the walkable plane. Do not copy their composition, decoration, polish or density.
A few big deliberate broken brush cuts and a weighty uneven almost-black ink contour. Keep most shapes flat and still, very limited dark oak and purple slate shadows, violet black iron. Quiet unlit colour, matte, no grain, blur, reflected glow, rim highlights, gold, carvings, statues, symmetry of decoration or scrollwork. No labels, other assets, cast shadow or horizon. Show the entire object on absolutely uniform plain mid-grey #808080 with a little breathing room, no border.
```

### bridge.png

Kept. The chain and plate give a visible load path. The unintended red scrap is in the shadow of the vault.

Reference order — `../round6/source/w1.png`, `../round6/source/w2-v3.png`, `../round4/source/m3-v3.png`.

```text
Paint one isolated component, to be cut out for a layered side-view painting. One single very long straight skinny horizontal dark timber footbridge in strict side elevation. Simple massive beam held by one wrought iron suspension strap curving up to a hook and taut vertical hanging chain at ONE end only, big chain links ending in a vertical anchor plate overhead. End to end flat narrow walkable timber top edge, heavy marks of repair at one end. Air under it. No posts, rails, stairs or walls. Landscape 3:1.
Use the first prop sheet for painted material shorthand (split oak, blunt chipped stone, dark iron), second prop sheet for the lively taper of ink contours and patched red cloth, last hall scene for depth and calm behind the walkable plane. Do not copy their composition, decoration, polish or density.
A few big deliberate broken brush cuts and a weighty uneven almost-black ink contour. Keep most shapes flat and still, very limited dark oak and purple slate shadows, violet black iron. Quiet unlit colour, matte, no grain, blur, reflected glow, rim highlights, gold, carvings, statues, symmetry of decoration or scrollwork. No labels, other assets, cast shadow or horizon. Show the entire object on absolutely uniform plain mid-grey #808080 with a little breathing room, no border.
```

### pillar.png

Kept. Broad foot, plain shaft and distinct top bearing.

Reference order — `../round6/source/w1.png`, `../round6/source/w2-v3.png`, `../round4/source/m3-v3.png`.

```text
Paint one isolated component, to be cut out for a layered side-view painting. One single very tall grey violet square stone load bearing pier seen in flat elevation, ancient and husky, straight plain shaft blank in shadow. Narrow flat cap and broadened worn square foot. Sober silhouette about 7 times taller than wide. Just two irregular chipped joints near the base. Portrait 1:3.
Use the first prop sheet for painted material shorthand (split oak, blunt chipped stone, dark iron), second prop sheet for the lively taper of ink contours and patched red cloth, last hall scene for depth and calm behind the walkable plane. Do not copy their composition, decoration, polish or density.
A few big deliberate broken brush cuts and a weighty uneven almost-black ink contour. Keep most shapes flat and still, very limited dark oak and purple slate shadows, violet black iron. Quiet unlit colour, matte, no grain, blur, reflected glow, rim highlights, gold, carvings, statues, symmetry of decoration or scrollwork. No labels, other assets, cast shadow or horizon. Show the entire object on absolutely uniform plain mid-grey #808080 with a little breathing room, no border.
```

### door.png

Kept. Both strap hinges and threshold are visible.

Reference order — `../round6/source/w1.png`, `../round6/source/w2-v3.png`, `../round4/source/m3-v3.png`.

```text
Paint one isolated component, to be cut out for a layered side-view painting. One small shut plain narrow oak door with black iron ring handle hung on two robust iron straps inside a thin, battered grey-violet stone surround. Just the complete arched doorway including frame down to flat threshold, seen exactly front on, twice as tall as wide. No adjacent wall or light. Portrait 2:3.
Use the first prop sheet for painted material shorthand (split oak, blunt chipped stone, dark iron), second prop sheet for the lively taper of ink contours and patched red cloth, last hall scene for depth and calm behind the walkable plane. Do not copy their composition, decoration, polish or density.
A few big deliberate broken brush cuts and a weighty uneven almost-black ink contour. Keep most shapes flat and still, very limited dark oak and purple slate shadows, violet black iron. Quiet unlit colour, matte, no grain, blur, reflected glow, rim highlights, gold, carvings, statues, symmetry of decoration or scrollwork. No labels, other assets, cast shadow or horizon. Show the entire object on absolutely uniform plain mid-grey #808080 with a little breathing room, no border.
```

### window.png

Kept. The bent iron divider is useful against the flat daylight.

Reference order — `../round6/source/w1.png`, `../round6/source/w2-v3.png`, `../round4/source/m3-v3.png`.

```text
Paint one isolated component, to be cut out for a layered side-view painting. One very tall narrow gothic lancet window in a roughly hewn asymmetrical grey violet stone reveal, complete simple surround, chunky sill and dark splayed interior edge. No wall. Inside a solid flat patch of pale cold light with one crooked black vertical iron bar. No other light, rays, panes, tracery or ornament. Front elevation, about twice as tall as wide. Portrait.
Use the first prop sheet for painted material shorthand (split oak, blunt chipped stone, dark iron), second prop sheet for the lively taper of ink contours and patched red cloth, last hall scene for depth and calm behind the walkable plane. Do not copy their composition, decoration, polish or density.
A few big deliberate broken brush cuts and a weighty uneven almost-black ink contour. Keep most shapes flat and still, very limited dark oak and purple slate shadows, violet black iron. Quiet unlit colour, matte, no grain, blur, reflected glow, rim highlights, gold, carvings, statues, symmetry of decoration or scrollwork. No labels, other assets, cast shadow or horizon. Show the entire object on absolutely uniform plain mid-grey #808080 with a little breathing room, no border.
```

### pot.png

Kept. The slab, pot and unlit brazier read as one stack. This extra part avoids drawing in a fire on timber.

Reference order — `../round6/source/w1.png`, `../round6/source/w2-v3.png`, `../round4/source/m3-v3.png`.

```text
Paint one isolated component, to be cut out for a layered side-view painting. A single clan kitchen assembly in elevation. A little lidded black soup pot, seated firmly on a squat iron coal brazier on short sturdy legs standing on a thick pale flat stone slab. All three touching in correct order and seen as one object. One bent metal spoon hanging by the lid, no flame, no glow, no light, no steam, no ground. Give this particular small prop a little more detail as it is at the focal point. Square.
Use the first prop sheet for painted material shorthand (split oak, blunt chipped stone, dark iron), second prop sheet for the lively taper of ink contours and patched red cloth, last hall scene for depth and calm behind the walkable plane. Do not copy their composition, decoration, polish or density.
A few big deliberate broken brush cuts and a weighty uneven almost-black ink contour. Keep most shapes flat and still, very limited dark oak and purple slate shadows, violet black iron. Quiet unlit colour, matte, no grain, blur, reflected glow, rim highlights, gold, carvings, statues, symmetry of decoration or scrollwork. No labels, other assets, cast shadow or horizon. Show the entire object on absolutely uniform plain mid-grey #808080 with a little breathing room, no border.
```

### yb-referror (no file)

Tool validation refused six reference paths before generation. No picture to measure. The second submission uses the value study itself for the floor lines.

Reference order — `layout/values-x2.png`, `../round6/layout/plan-x2.png`, `../round6/source/v1.png`, `../round6/source/w1.png`, `../round6/source/w2-v3.png`, `../round4/source/m3-v3.png`.

```text
A finished hand-drawn underground clan hall in very broad flat shapes, warm and intimate on one small patch of it. Ink with a worn-out brush on coloured paper, angular shadows. Wide 2:1. Paint directly into image 1, the four-value study. Keep its big dark shapes, measured arrangement, colours of light by value, points of contact and ample EMPTY spaces exactly. Image 2 is the precise plan of the walkways. Image 3 gives the TWO tiny bickering clan cooks with the shears and stolen spoons, one bent double tasting from a ladle, the other impatiently holding out a cup. Use the first prop sheet for painted material shorthand (split oak, blunt chipped stone, dark iron), second prop sheet for the lively taper of ink contours and patched red cloth, last hall scene for depth and calm behind the walkable plane. Do not copy their composition, decoration, polish or density.
The eye goes straight to that little story in the light triangle on the LOWER platform (26% across, 70% down). A patched clan red dishcloth, a bowl, the squat lidded pot on a closed black iron brazier standing on a thick grey stone slab, NO glow or fire. Ground under the kitchen completely dark and empty. Detail only here, and a few decisive chisel strokes on the tall narrow window reveal high at left. Three sources only. Cold pale main window light at upper left. One peach pendant hanging on a chain anchored to the middle beam over the cooks. One small peach lamp beside the door at the very bottom left. No more. A limited palette of grey-violet stone, violet-black shadows, dark oak, these two colours of light, clan red as sole accent. NO gold.
Make it physically strong. From the unlit vault TWO weighty iron chains descend at unequal angles and bolt to the top-right footbridge to HOLD IT UP. Bridge continues off right edge. Support middle deck and lower deck on distinct big mortised timbers, one splinted with iron at the foot. TWO staggered short upright ladders near centre as diagrammed climbing from the supper shelf to the middle deck and on to the bridge, hooked through real gaps. Stair descends to the right from the supper shelf. Walk lines clear. Asymmetric overlapping masses disappearing into the quiet far hall. At least half the area featureless flat dark shapes, crisp rough silhouettes, uneven wandering lines. No soft edges, bevels, haze, speckles, glossy finish, polished edges, tiling or surface grain. No decorative faces, statues, scrolls, patterns, even rhythm, mirroring, text or border.
```

### yb2.png

Rejected. The chain suspension is clearer but the cooks are far too tall and break through the landing onto a floating shelf. The door has a bright square in it.

Reference order — `layout/values-x2.png`, `../round6/source/v1.png`, `../round6/source/w1.png`, `../round6/source/w2-v3.png`, `../round4/source/m3-v3.png`.

```text
A finished hand-drawn underground clan hall in very broad flat shapes, warm and intimate on one small patch of it. Ink with a worn-out brush on coloured paper, angular shadows. Wide 2:1. Paint directly into image 1, the four-value study. Keep its big dark shapes, measured arrangement, colours of light by value, points of contact and ample EMPTY spaces exactly. Its mid-grey lines are the precise plan of the walkways. Image 2 gives the TWO tiny bickering clan cooks with the shears and stolen spoons, one bent double tasting from a ladle, the other impatiently holding out a cup. Use the first prop sheet for painted material shorthand (split oak, blunt chipped stone, dark iron), second prop sheet for the lively taper of ink contours and patched red cloth, last hall scene for depth and calm behind the walkable plane. Do not copy their composition, decoration, polish or density.
The eye goes straight to that little story in the light triangle on the LOWER platform (26% across, 70% down). A patched clan red dishcloth, a bowl, the squat lidded pot on a closed black iron brazier standing on a thick grey stone slab, NO glow or fire. Ground under the kitchen completely dark and empty. Detail only here, and a few decisive chisel strokes on the tall narrow window reveal high at left. Three sources only. Cold pale main window light at upper left. One peach pendant hanging on a chain anchored to the middle beam over the cooks. One small peach lamp beside the door at the very bottom left. No more. A limited palette of grey-violet stone, violet-black shadows, dark oak, these two colours of light, clan red as sole accent. NO gold.
Make it physically strong. From the unlit vault TWO weighty iron chains descend at unequal angles and bolt to the top-right footbridge to HOLD IT UP. Bridge continues off right edge. Support middle deck and lower deck on distinct big mortised timbers, one splinted with iron at the foot. TWO staggered short upright ladders near centre as diagrammed climbing from the supper shelf to the middle deck and on to the bridge, hooked through real gaps. Stair descends to the right from the supper shelf. Walk lines clear. Asymmetric overlapping masses disappearing into the quiet far hall. At least half the area featureless flat dark shapes, crisp rough silhouettes, uneven wandering lines. No soft edges, bevels, haze, speckles, glossy finish, polished edges, tiling or surface grain. No decorative faces, statues, scrolls, patterns, even rhythm, mirroring, text or border.
```

### yb3.png

Fresh third painting over the same study. Kept for B. A specific cook and the spilled cup carry a little story between two fields of shadow. Warm window, short stair treads with no clear bearer, high bridge and a long unsupported reach under the middle landing remain.

Reference order — `layout/values-x2.png`, `../round6/layout/plan-x2.png`, `../round6/source/w1.png`, `../round6/source/w2-v3.png`, `../round4/source/m3-v3.png`.

```text
Reproduce reference 1 as an ink and gouache scene, preserving all shapes and values faithfully. It is an underpainting with three lights and a scaffold in a dark subterranean hall. Follow its horizontal lines across the WHOLE design. Reference 2 shows the same lines more clearly. Do not change their heights or interrupt the LOWER deck under any circumstances. A true 2:1 elevation. Use the first prop sheet for painted material shorthand (split oak, blunt chipped stone, dark iron), second prop sheet for the lively taper of ink contours and patched red cloth, last hall scene for depth and calm behind the walkable plane. Do not copy their composition, decoration, polish or density.
Light and space: cut the cold pale window shape out of grey violet stone up left. Keep the long diagonal light wedge and make a few chisel cuts in the reveal. Keep that darker grey silhouette of a lone unlit distant arch. The pale triangle near centre-left is warm apricot light from one pendant fixed to the underside of the middle shelf. The tiniest lit patch below is the third and last light, one lamp beside the ground door on the very left edge. All other light is forbidden. Keep massive fields of plain flat violet-black. No texture overlay. No haze. No shiny material, patterns, gold, ornament, faces on walls, statues, arch lights, symmetry, words or borders. Boldly uneven ink marks, deliberate angular rough cut edges broken in shadow like a few scrapes with a dry flat brush. No uniform strokes or glow on edges.
Structure: attach the top bridge to the vault with two big dark chain hangers bolted to the beam, not evenly spaced. Two different-sized square posts under each of the two landings hold them up from below. Leave narrow holes where the short wooden ladders arrive, fastened both ends. One triangular block of stairs down right as drawn. Keep everything under the lowest landing in solid shadow except that one door lamp.
Story: focus the detail budget on a tiny makeshift kitchen inside the bright triangle. A single tiny squat old woman in a huge patched red head wrap and apron, with one elbow cocked out testing the soup, just the height of one of the upright grey blocks in that triangle. An overturned cup and one scuffed crate. One black iron brazier with pot on a very distinct stone slab standing ON TOP of the lower dark oak platform, no glow. Clan red is the only accent. A bit of rough paint and some broken sweeping linework here then stop. Keep her feet exactly 70 percent down the frame, only 9 percent of the frame tall, with one solid plank right across under her feet, unbroken to the stair head.
```

### yd.png

The single permitted repaint of X2. Kept as an experiment. The gesturing cooks survive the reduction. Broken joints, the arch ending in air and the missing separation between brazier and slab make me rule this one out.

Reference order — `../round6/source/x2-v4.png`, `../round6/layout/plan-x2.png`, `../round6/source/w1.png`, `../round6/source/w2-v3.png`, `../round4/source/m3-v3.png`.

```text
A radical reduction of the first picture in rough hand-cut shapes, like a very spare two-colour woodcut with a few spots of paint. Repaint from scratch using image 1 ONLY as a tracing for positions, 2:1. Do not use its finish, detail, colours or lights. Leave every floor, ladder, stair, chain, doorway, brace, bridge, window location and cook exactly there. Reference 2 is the same structure stripped to its walk lines. Use the first prop sheet for painted material shorthand (split oak, blunt chipped stone, dark iron), second prop sheet for the lively taper of ink contours and patched red cloth, last hall scene for depth and calm behind the walkable plane. Do not copy their composition, decoration, polish or density.
Take out 95 percent of the marks! This is a dark, still composition built of NEGATIVE SPACE. More than two thirds literally plain flat ink. Broad quiet violet-black shape across the overhead vault, same unbroken ink across the wall beneath the landings, bare shadowed floor, entire distant RIGHT THREE SEVENTHS almost solid black with one monumental receding grey violet arch silhouette just barely picked out. No studs or tiles or stones drawn one by one. No speckling, no brush grain overlay. Never blur, soften or use haze. Crisp slightly torn edges, a few decisive irregular scrapes, hand-cut broken contours thinning to nothing in the shadows. No gold, no patterns, no statues, carved heads, gilding, mirror symmetry or ornament whatsoever.
The only detailed moment in all this emptiness is two small cooks arguing over a little closed iron brazier holding a cooking pot on a clear slab of stone at their feet on the lower landing. Keep their feet 70% down the picture on the same continuous deck as the head of the stairs. One patched scrap of clan red. Retain the two separate ladder holes and hooks. One solid dark triangle under the staircase. Make the eye go to the camp first, high window second.
Exactly THREE lights. Replace the round stained glass with one tall plain pale COLD slit window in the same place high on the left, casting a single angular pale shape. One very small warm apricot lamp hanging by chain from under the middle deck pooling on the cooks. One dim lamp beside the bottom left door. No other marks of light at all. No glowing pot or fire, edge lighting, reflective glints, border, typography or framing. Palette confined to grey-violet stone, near-black violet shadows, dark oak, cold pale light, one apricot lamp colour and dark clan red.
```

### z.png

Kept the first lineup. The doorman's glove survives the reduction best. The collector's lock and the retired champion's bit of string vanish. All three inherited much the same boots and trailing chain.

Reference order — `../round6/source/v4.png`, `../round6/source/v1.png`, `../round6/source/u1-v4.png`.

```text
Paint three NEW gigantic chained gatekeepers on one very wide 3:1 horizontal lineup. Each should read first as a distinct somebody at work. Profession, a single savage joke, and genuine danger. Reference 1 establishes the scale, simple neutral ground, full body, colour rendering and the WEIGHT of the iron ankle chain only. Do not copy the characters. Reference 2 is the character design target: the pushed expressive ugly faces, sharp asymmetrical proportions, strong tapering outlines, painterly broken facets, warm rim, clear readable silhouettes and storytelling gestures of these scrappy workers. Reference 3 is for clothing folds, anatomy shorthand, hands and boots only. No hero in the painting.
Strict staging: three equal square cells with NO lines between. Each full figure a little taller than wide, same scale, occupies only its own third with generous visible plain grey gaps, no clipping. All three tower over an unseen visitor. One enormous visible iron shackle on each giant's ankle with a short length of heavy linked chain dragging between their boots. Include ALL feet, chain links and props within each silhouette's space. Blank flat medium neutral grey #808080 everywhere else. No cast shadows, scenery, captions or readable letters. Never cute or realistic.
LEFT. An immense stiff upright greenish ogre DOORMAN straining out of a comically tiny scarlet bellhop jacket and pillbox hat, seams splitting over enormous shoulders, dark trousers. Pinched sneer, pencil moustache. He consults a long unrolling paper guest list in one hand while his other huge white gloved palm blocks us like a wall.
MIDDLE. A massive squat elderly woman TOLL COLLECTOR with a severe silver bun and little spectacles down her hooked nose, astonishing thick bare forearms, teal work dress and heavy boots. An entire scarred iron cash strongbox strapped square to her chest, with a coin slot and heavy padlock. She leans forward extending one enormous bare palm UP, impatiently demanding payment. Opposite fist cocked.
RIGHT. A one-eyed retired ARENA CHAMPION with broken nose, receding ginger hair and long drooping whiskers. He has gone gloriously to seed. Immense sagging belly in a stretched striped sleeveless jersey over full patched wrestling trousers. The old championship belt is now too short, cinched with a pathetic bit of string around his enormous waist, trophy buckle facing us. Brilliant purple boxing gloves the size of boulders, one raised under his chin, other drawn back to deliver a knockout, knees bent. Three different outline shapes, poses, faces, colours and careers.
```

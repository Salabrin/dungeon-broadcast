# Round 8 / The west hall

The built-in image generator (`image_gen.imagegen`) produced the opaque PNGs listed in the log. Each is an unmodified copy. The only other inputs were the project's own pictures, floor dimensions and scripts. Paths are relative to this folder. Each reference list is in submission order. No hand retouching, blur, noise or adjustment filters.

## Rebuild

Use Node 24, the installed repo dependencies and Chrome. The `CHROME` environment variable overrides the executable path. From the repo root run these commands in order.

```sh
node art/concept/round8/measure.mjs
node art/concept/round8/layers.mjs
node art/concept/round8/pick.mjs
```

The first command checks the four references in [the brief](../../../docs/stages/ART.C1/ROUND-8.md). It also accepts paths. It counts brightness strictly below 30 after the same exact area reduction to 600 pixels wide as round 7. This fraction includes the last rows of pixels. Quiet and busy use only whole 24 × 24 squares as before. The last command prints measurements, rebuilds the [board](pick-rooms.png), its [half-size copy](checks/preview.png) and the three overlays. The large room images are at native size. The cyan lines show walks and the pink ones show the door and climbs. Overlays are rendered in the 1920 × 960 coordinate system of the round 6 cut.

## Attempts and selection

The generator produced **17 images**. AA1 took 12 of them, including three separate wall paintings. AA2 used two edit passes. AA3 used three fresh paintings. Each picture in the log has a separate prompt. The four layered rooms are script outputs. Only the last assembly is rebuilt by the current script. The previous versions are retained on disk for comparison.

- **AA1** should read as the cooks under the bell lamp, then the patched daylight window. The left room in [the original plan](../round6/layout/plan-x2.png) has supper on the walk at the head of the stair, just as in X2 and the light study. The [round 7 plan code](../round7/values.mjs) reads the walks. At 72.1875 pixels per step, the two 0.65 × 1.15 step squatters from V1 each occupy 47 × 83 pixels with gear. The script takes different objects from the original sheets and their grey-ground companions, including the two differently built ladders. No furnishing is placed twice.
  - W1 supplies the hanging lamp and shelf. W2 supplies the bunk, table with bench, hanging cloth, crate, cask, chest and rack. The six new groups are the wall lantern, cooking assembly, bedding, washing line, kettle with cup and roped load. These are 15 separate furnishing placements. The slab below the pot is part of its painting.
  - First assembly rejected for busy rear joints and hard reflections. Second rejected for the extra stair in the distance and apparent fourth light. Both had small remnants of neighbouring objects in the shelf and table cutouts. In the third I tightened those cuts, kept small neutral patches inside the painted objects and used the third wall. That version passed the numbers, but the foot of the painted wall came too far forward.
  - Final assembly registers the wall and paving at the foot of the near pier, gives the bridge return a separate support and adjusts surface shadows and reflected light. All falloff comes from coloured pools drawn on the receiving surfaces. Contact shadows sit under objects. The chains, braces and repairs differ. The far gallery has less contrast. The shelf still carries its little patch of wall and the bridge straps still look regular.
- **AA2** should read as the pot between the squatters, then the cold wheel window. I kept the second edit for the clearer repairs, changed rail, different ladders and improved lantern placement despite its low quiet share. Both edits retain the long vista, remove sculpture and gilding and extinguish the distant lights. Some gallery openings were lost. The great window can take first place.
- **AA3** should read as the bread table, then the bunk in the window light. I kept the first painting. It has the strongest walk continuity of the three fresh attempts. Its timber loft, solid stair, uneven stores, cloth mends and side arcade take the place of rows of decoration. Three similar socks, big characters and the low landing still weaken it.

## Measurements

These are the figures for every source, comparison, room attempt, overlay and sheet. Only the complete room paintings are judged against the range. The direction of any miss is recorded beside the room.

| Picture | Quiet | Busy | Black | Mirror | Room check |
| --- | ---: | ---: | ---: | ---: | --- |
| [../round4/source/m3-v3.png](../round4/source/m3-v3.png) | 10.0% | 54.0% | 12.1% | 0.299 | in range |
| [../round6/source/x2-v4.png](../round6/source/x2-v4.png) | 0.3% | 81.7% | 16.7% | -0.025 | quiet low, busy high |
| [../round7/source/yc.png](../round7/source/yc.png) | 72.0% | 6.0% | 66.3% | -0.259 | quiet high, busy low, black high |
| [../round6/source/w1.png](../round6/source/w1.png) | 33.8% | 47.3% | 2.5% | 0.337 | — |
| [../round6/source/w2-v3.png](../round6/source/w2-v3.png) | 26.8% | 58.8% | 2.1% | 0.227 | — |
| [../round6/source/v1.png](../round6/source/v1.png) | 29.6% | 60.0% | 2.6% | 0.209 | — |
| [../round6/layout/plan-x2.png](../round6/layout/plan-x2.png) | 71.7% | 4.0% | 0.0% | 0.909 | — |
| [../round7/layout/values-x2.png](../round7/layout/values-x2.png) | 71.0% | 2.7% | 61.6% | 0.046 | — |
| [source/aa1-first.png](source/aa1-first.png) | 0.0% | 76.0% | 1.2% | -0.032 | quiet low, busy high |
| [source/aa1-second.png](source/aa1-second.png) | 6.0% | 54.3% | 0.4% | 0.063 | quiet low |
| [source/aa1-third.png](source/aa1-third.png) | 13.3% | 57.0% | 2.1% | -0.168 | in range |
| [source/aa1.png](source/aa1.png) | 13.3% | 57.0% | 2.0% | -0.155 | in range |
| [source/aa2.png](source/aa2.png) | 10.3% | 56.3% | 12.2% | -0.128 | in range |
| [source/aa2b.png](source/aa2b.png) | 3.3% | 55.7% | 18.6% | -0.126 | quiet low |
| [source/aa3.png](source/aa3.png) | 3.0% | 59.0% | 1.8% | 0.044 | quiet low |
| [source/aa3b.png](source/aa3b.png) | 0.7% | 59.7% | 2.2% | 0.028 | quiet low |
| [source/aa3c.png](source/aa3c.png) | 8.0% | 52.7% | 11.5% | 0.057 | quiet low |
| [source/back.png](source/back.png) | 0.0% | 58.7% | 1.1% | 0.077 | — |
| [source/back2.png](source/back2.png) | 25.0% | 22.3% | 0.3% | -0.106 | — |
| [source/back3.png](source/back3.png) | 27.0% | 27.7% | 1.9% | -0.025 | — |
| [source/kitchen.png](source/kitchen.png) | 67.0% | 31.5% | 0.9% | 0.772 | — |
| [source/lightwell.png](source/lightwell.png) | 23.0% | 56.6% | 1.2% | 0.623 | — |
| [source/loft.png](source/loft.png) | 67.0% | 19.0% | 1.4% | 0.628 | — |
| [source/return8.png](source/return8.png) | 47.0% | 20.5% | 2.2% | 0.928 | — |
| [source/rungs.png](source/rungs.png) | 43.0% | 44.4% | 2.5% | 0.165 | — |
| [source/span.png](source/span.png) | 55.5% | 28.5% | 1.2% | 0.512 | — |
| [source/stairs.png](source/stairs.png) | 41.1% | 51.6% | 3.4% | 0.148 | — |
| [source/tenants.png](source/tenants.png) | 34.5% | 49.5% | 1.1% | 0.238 | — |
| [source/threshold.png](source/threshold.png) | 15.5% | 31.7% | 8.0% | 0.769 | — |
| [checks/check-aa1.png](checks/check-aa1.png) | 13.0% | 59.3% | 1.9% | -0.117 | — |
| [checks/check-aa2.png](checks/check-aa2.png) | 4.3% | 58.0% | 18.0% | -0.100 | — |
| [checks/check-aa3.png](checks/check-aa3.png) | 3.3% | 63.0% | 1.7% | 0.061 | — |
| [pick-rooms.png](pick-rooms.png) | 4.7% | 76.4% | 5.3% | 0.604 | — |
| [checks/preview.png](checks/preview.png) | 4.9% | 74.8% | 5.4% | 0.604 | — |

## Full prompts and attempts

### back.png

First architectural layer. The repaired pier and depth work. Hard repeated highlights and mortar joints fight the furnishings, even in the distance.

Input order — `../round4/source/m3-v3.png`, `../round6/source/x2-v4.png`, `../round6/layout/plan-x2.png`.

```text
Paint the full architectural BACK PLANE alone, a wide 2:1 cutaway of a vast lived-in underground assembly hall before the timber floors and props go in. Use the first stone hall picture as a strict painting and colour reference: rich slate blue-grey with cool blue shadows and lighter planes, chipped masonry edges, faceted angular blocks of opaque paint, strong hand-inked local contours. Use the second picture for the enormous architecture and the breathtaking depth of the RIGHT side, perspective going back through nested tall open round arches. Use the third image for framing only. All the lines are future separate foreground layers, omit them.
Full bleed edge to edge painting. Left 52 percent is the INSIDE face of a thick high ancient masonry wall facing us square on. Give it two unequal deep blind arched recesses with stone infill, a repaired pier between them, enormous offset wedge stones, visible worn mortar, ancient water stains, ledges where the arch springs. Some stones patched, others barely indicated in the paint. Leave a broad uninterrupted space for a future round window centred 17 percent from left, 21 percent down. Nothing mounted there yet. From the central stout pier open the right half into receding bays through a grand vaulted nave at an oblique angle with a high side gallery, one collapsed spring, piers of unequal widths, one iron repair collar. Strong depth with several layers of architecture all the way back to a dim blue distant arcade. Lower the contrast gradually in distant stone, use larger painted shapes and fewer joints but keep it clearly drawn. All piers meet a cool flagstone floor on the same line nine tenths down the frame. A little reflected light on that worn floor.
Luminous medium values, blue-grey stone even in the dim parts. No black voids. The only light here is soft ambient cold daylight reflected from the left, no visible light sources. Keep all the sense of stone and chisel work, no even shine, no matching decorative capitals, faces, sculpture, scrollwork, gold, symmetry, repetitive spacing, lit arches, mist or blur. Absolutely no wood, people, props, openings to daylight, stairs, doors, bridges, platforms, ladders, signs, text or diagram lines. A finished painting of just the architecture, no outer frame.
```

### kitchen.png

Kept. A stone pier with a repair band and timber on a stone foot take different ends of the long supper walk.

Input order — `../round6/source/w1.png`, `../round6/source/w2-v3.png`, `../round4/source/m3-v3.png`.

```text
Paint a single structural cutout on grey. One exceptionally LONG low platform for a side elevation, a horizontal dark oak walk deck supported by two stout and DIFFERENT structural supports beneath, going all the way down to the ground. The deck is SIX times as long as the whole thing is high, a single uninterrupted straight thin flat plank course along its very top, visible end grain and an iron splice on the fascia. Put one knee-braced timber upright in a low blue-grey stone shoe a quarter of the way from the left end. Place a stout square blue stone pier with a rough stone corbel and one dark iron repair band near the far right, 84 percent along. Both feet flat on the same baseline. Wide clear grey gap between them. No back, wall, door, fence, rope, furnishings or feet showing above the deck. True SIDE VIEW all the way from left edge to right edge. Extra wide 3:1 landscape canvas.
Use the first reference for the blue-grey stone, dark oak and weathered metal materials, the second reference for warm expressive outline and the tiny human details of wear and mending, the third for the hand painted finish and values. Fully rendered, bold dark tapering contours, chunky strokes following the material, broken planes of reflected colour. Specific dents and marks of use. Keep the detail of these examples. Broad cool ambient light from upper left, with no shine drawn on every edge. No gold trim, carved heads, statues, fancy ornaments, logos, words or extra objects. Clean isolation against perfectly uniform plain neutral mid-grey #808080 including the gaps. No floor, shadow on the grey, horizon, room, cast or backdrop. Leave a slim grey margin on every side and include every extremity.
```

### loft.png

Kept. Three unequal wall brackets and a bolted patch identify the sleeping platform.

Input order — `../round6/source/w1.png`, `../round6/source/w2-v3.png`, `../round4/source/m3-v3.png`.

```text
Paint a single structural cutout on grey. An exceptionally long single oak sleeping loft, seen straight on, very thin deck with three iron and oak wall brackets BENEATH. Make the deck eight times wider than the total height including brackets. A clean straight horizontal walkable top, thick front beam in old dark oak with one short section replaced by a pale plank bolted in place. Brackets at unequal distances: a triangular jointed wooden brace on the far left, a small forged curled iron elbow two thirds along, a mended diagonal board near the right end. Attach each under the beam and to its own small upright back plate for wall fixing. Strict SIDE VIEW, bare shelf, no wall, no posts down to ground, no railing or other parts. Very wide 3:1 landscape canvas.
Use the first reference for the blue-grey stone, dark oak and weathered metal materials, the second reference for warm expressive outline and the tiny human details of wear and mending, the third for the hand painted finish and values. Fully rendered, bold dark tapering contours, chunky strokes following the material, broken planes of reflected colour. Specific dents and marks of use. Keep the detail of these examples. Broad cool ambient light from upper left, with no shine drawn on every edge. No gold trim, carved heads, statues, fancy ornaments, logos, words or extra objects. Clean isolation against perfectly uniform plain neutral mid-grey #808080 including the gaps. No floor, shadow on the grey, horizon, room, cast or backdrop. Leave a slim grey margin on every side and include every extremity.
```

### span.png

Kept. Two chain angles, partial rope rail and splice. Some binding plates still repeat.

Input order — `../round6/source/w1.png`, `../round6/source/w2-v3.png`, `../round4/source/m3-v3.png`.

```text
Paint a single structural cutout on grey. A single suspended bridge span for an underground clan hall. Strict SIDE VIEW, dead level horizontal, extra wide 3:1 image. Four times wider than the total height including chains. Flat thin dark oak walking deck seen edge on all the way across, dark iron binding plates wrapping over beam, small split near one end mended with a single iron fishplate. Two sturdy iron suspension chains each reaching an individual ceiling anchor plate above. One taut short diagonal chain near left and one almost straight up two thirds across, distinct fastening designs. One low length of weathered rope safety rail tied between two short posts at the rear across only the right-hand third. Bare grey gaps. No fence elsewhere, no arch, no wall or piers, no other props, no decoration. Flat uninterrupted bridge top at least an arm's distance below both ceiling anchors.
Use the first reference for the blue-grey stone, dark oak and weathered metal materials, the second reference for warm expressive outline and the tiny human details of wear and mending, the third for the hand painted finish and values. Fully rendered, bold dark tapering contours, chunky strokes following the material, broken planes of reflected colour. Specific dents and marks of use. Keep the detail of these examples. Broad cool ambient light from upper left, with no shine drawn on every edge. No gold trim, carved heads, statues, fancy ornaments, logos, words or extra objects. Clean isolation against perfectly uniform plain neutral mid-grey #808080 including the gaps. No floor, shadow on the grey, horizon, room, cast or backdrop. Leave a slim grey margin on every side and include every extremity.
```

### stairs.png

Kept. A pinned masonry crack and a store under the treads. The generated stair has more step edges than the plan.

Input order — `../round6/source/w1.png`, `../round6/source/w2-v3.png`, `../round4/source/m3-v3.png`.

```text
Paint one isolated cutout on grey. A triangular side elevation of a single old stone flight of stairs. Wide 2.22:1 triangle within wide landscape canvas. THIRTEEN low even risers with a broad tread on each. Highest on LEFT descending to RIGHT. Strictly side on, NO perspective. Solid triangular undercroft built of irregular courses of beautiful dressed blue-grey stone with a single small recessed arched storage niche behind a simple iron lattice, two cracked stones pinned together at the top with a metal staple. A little wear on a few step noses, a slow change in hue from cold shadow to reflected warm brown at the left edge. Flat horizontal underside all the way along, entire stair from top to bottom. No railing or other structures.
Use the first reference for the blue-grey stone, dark oak and weathered metal materials, the second reference for warm expressive outline and the tiny human details of wear and mending, the third for the hand painted finish and values. Fully rendered, bold dark tapering contours, chunky strokes following the material, broken planes of reflected colour. Specific dents and marks of use. Keep the detail of these examples. Broad cool ambient light from upper left, with no shine drawn on every edge. No gold trim, carved heads, statues, fancy ornaments, logos, words or extra objects. Clean isolation against perfectly uniform plain neutral mid-grey #808080 including the gaps. No floor, shadow on the grey, horizon, room, cast or backdrop. Leave a slim grey margin on every side and include every extremity.
```

### rungs.png

Kept both. The repaired lower ladder has a red binding and odd rung. The upper one has lashings and different hooks.

Input order — `../round6/source/w1.png`, `../round6/source/w2-v3.png`, `../round4/source/m3-v3.png`.

```text
Paint an isolated set of cutouts on grey. A carefully separated pair of two quite different usable upright ladders. Wide grey gap between them. Both straight-on, parallel rungs, 3 times as high as wide, both EXACTLY EIGHT rungs, both same height and level feet. Show the whole objects on portrait 4:5 grey canvas. LEFT an old dark oak ladder with two iron hooks pointing out sideways to grip a notch in the platform, an odd pale replacement rung, a binding of worn red cloth at one split and proper foot plates. RIGHT a lighter, more recent ladder of round ash poles with dark steel hoop hooks curving up over a lip at top, square peg heads, rope lashings and stout iron cap feet. Only the two ladders, no wall, ground, crossbar, steps or other props. Open neutral grey between rungs.
Use the first reference for the blue-grey stone, dark oak and weathered metal materials, the second reference for warm expressive outline and the tiny human details of wear and mending, the third for the hand painted finish and values. Fully rendered, bold dark tapering contours, chunky strokes following the material, broken planes of reflected colour. Specific dents and marks of use. Keep the detail of these examples. Broad cool ambient light from upper left, with no shine drawn on every edge. No gold trim, carved heads, statues, fancy ornaments, logos, words or extra objects. Clean isolation against perfectly uniform plain neutral mid-grey #808080 including the gaps. No floor, shadow on the grey, horizon, room, cast or backdrop. Leave a slim grey margin on every side and include every extremity.
```

### lightwell.png

Kept. A displaced hub and two mends take the place of perfect radial repetition.

Input order — `../round6/source/w1.png`, `../round6/source/w2-v3.png`, `../round4/source/m3-v3.png`.

```text
Paint one isolated cutout on grey. An extraordinary round window from the great west hall, front elevation. A clearly circular opening admitting pale cold daylight set in a thick irregular annulus of large wedge stones in slate blue-grey with a shaped sill and deep chamfered inner reveal. A hand-forged lead and iron frame holding a few dozen irregular frosty blue and pale sky glass panes, radiating out from a small offset central ring with a striking splayed pattern like a wheel, natural bubbles, two panes mended with odd shapes of milky white glass. Very bright cool diffused sky beyond, not transparent holes. Crisp and fully rendered. No warm colours, gold, filigree or heraldry. Very strong simple silhouette on absolutely plain grey outside the ring. Square canvas. No wall around it or rays outside its outline.
Use the first reference for the blue-grey stone, dark oak and weathered metal materials, the second reference for warm expressive outline and the tiny human details of wear and mending, the third for the hand painted finish and values. Fully rendered, bold dark tapering contours, chunky strokes following the material, broken planes of reflected colour. Specific dents and marks of use. Keep the detail of these examples. Broad cool ambient light from upper left, with no shine drawn on every edge. No gold trim, carved heads, statues, fancy ornaments, logos, words or extra objects. Clean isolation against perfectly uniform plain neutral mid-grey #808080 including the gaps. No floor, shadow on the grey, horizon, room, cast or backdrop. Leave a slim grey margin on every side and include every extremity.
```

### threshold.png

Kept. Narrower than the original door on W1, with one replacement hinge. The narrow plan rectangle is a side passage and the casing is wider than it.

Input order — `../round6/source/w1.png`, `../round6/source/w2-v3.png`, `../round4/source/m3-v3.png`.

```text
Paint one isolated cutout on grey. A single tall narrow arched oak DOOR fully shut in its complete worn stone casing. Similar to the blue door on the first sheet but narrower, height about 2.3 times width including frame. Portrait. Strict front elevation. Heavy mortised boards with worn deep peacock blue paint, two distinct broad iron strap hinges that pin into the left jamb, a well used ring pull on the right. A single repaired hinge in burnished brass, damp mossy grey scuffed threshold plank, grey blue stone arch surround battered on the latch side. Warm light reflected from a lamp to the right, no actual lamp or glow. Show the frame and a generous lintel but no attached wall elsewhere.
Use the first reference for the blue-grey stone, dark oak and weathered metal materials, the second reference for warm expressive outline and the tiny human details of wear and mending, the third for the hand painted finish and values. Fully rendered, bold dark tapering contours, chunky strokes following the material, broken planes of reflected colour. Specific dents and marks of use. Keep the detail of these examples. Broad cool ambient light from upper left, with no shine drawn on every edge. No gold trim, carved heads, statues, fancy ornaments, logos, words or extra objects. Clean isolation against perfectly uniform plain neutral mid-grey #808080 including the gaps. No floor, shadow on the grey, horizon, room, cast or backdrop. Leave a slim grey margin on every side and include every extremity.
```

### tenants.png

Kept all six. The sconce replaces a second pendant. The pot stands on a slab. The patched shirts differ from each other, and the roped load differs from the kitchen crate.

Input order — `../round6/source/w1.png`, `../round6/source/w2-v3.png`, `../round4/source/m3-v3.png`.

```text
Paint an isolated set of cutouts on grey. A neat isolated prop sheet, EXACTLY SIX separate items in a landscape rectangular grid THREE COLUMNS by TWO ROWS on plain mid-grey. Empty grey gutters, no touching, show full objects from the front in slight side-on elevation. Top left: a small but sturdy lit amber glass lantern in a black iron cage on a short curled wall bracket with a vertical plate for mounting. No light spill outside the cage. Top middle: a black iron lidded stew pot on a short closed charcoal brazier standing on a thick cool grey stone slab, no flames or glow. Top right: three folded quilts with one red stripe, satchel on top and a dangling strap. Bottom left: a single length of sagging washing line with a red sock and two differently sized off-white shirts pegged to it, both ends tied to stout iron wall hooks. Bottom middle: beaten copper kettle and tin cup next to it. Bottom right: a stack of two rough shipping crates one with a corner broken, tied together under a frayed rope net. No other objects or architecture.
Use the first reference for the blue-grey stone, dark oak and weathered metal materials, the second reference for warm expressive outline and the tiny human details of wear and mending, the third for the hand painted finish and values. Fully rendered, bold dark tapering contours, chunky strokes following the material, broken planes of reflected colour. Specific dents and marks of use. Keep the detail of these examples. Broad cool ambient light from upper left, with no shine drawn on every edge. No gold trim, carved heads, statues, fancy ornaments, logos, words or extra objects. Clean isolation against perfectly uniform plain neutral mid-grey #808080 including the gaps. No floor, shadow on the grey, horizon, room, cast or backdrop. Leave a slim grey margin on every side and include every extremity.
```

### back2.png

Second architectural layer. Good light on the stone, but the distant steps compete with the usable stairs, and the bright right end suggests another light.

Input order — `../round4/source/m3-v3.png`, `../round6/source/x2-v4.png`, `../round6/layout/plan-x2.png`.

```text
Paint a full 2:1 architectural layer for the back of an underground clan hall. First reference dictates the exact hand painting, palette and materials, second establishes physical scale and the depth and sweep of the arches only, third indicates where the horizontal floors will later go. Do not paint those floors. The viewer faces the LEFT wall square on, with the right half of the picture open to a magnificent series of successively more distant vaults. Full bleed illustration, warm and cool blue-grey slate like reference 1.
Specific visual hierarchy. Let us feel the scale of the cut dressed blocks closest to us, the visible care in the shaped stones at the spring of each rib, subtle irregular ink outlines, touches of biscuit coloured wear on one broken block, a few expressive planes of the brush catching light. But let generous expanses of blue stone rest between your strokes. The unlit back wall in the first picture is the target, NOT an all-over carpet of small marks or crisp seams. In the biggest insets of solid blue-grey masonry paint one great broad calm shape of tone, with only the faintest hint of a joint here and there. Architecture is fully three-dimensional, still drawn, never empty shadow. Where stone is further away let the colour move to lighter smoky denim blue in much lower contrast shapes, edge against edge, no hard dark outline in the distance. NO fog, soft focus, blur or grained surface effects. Keep an inviting medium brightness, do not use black.
LEFT HALF: a strong arch springing up from almost off the left edge over a broad recessed wall bay. Leave room for a future circular window at x17%, y22%. Then a hefty offset pier, a narrow blind niche, a battered broad pier with a repair clamped in iron about halfway across. RIGHT HALF: open immensity, a high arch through which we look back through interlocking arches with deeply stepped vaults and a long gallery sweeping away to the right, ONLY hinted large masses of stonework at the far end in pale daylight travelling in from our left. One gallery stair opening, some uneven spacing, no diminishing pattern of identical details. The flagstone floor occupies just the bottom 10 percent, with restrained patches of reflected cool light on it.
No visible lights, windows, chandeliers, doorways to the outdoors, gold, decorative sculpture, carved heads, ornaments, wooden structures, figures, furniture, walkways in front, ladders, signs or borders. The painting is for the architecture only.
```

### aa2.png

First edit. The numbers fit. The hard echo of the lamp below the planks makes them look translucent. The bridge rail repeats and the two ladders are very similar.

Input order — `../round6/source/x2-v4.png`, `../round6/layout/plan-x2.png`, `../round4/source/m3-v3.png`, `../round6/source/v1.png`, `../round6/source/w2-v3.png`.

```text
Edit the FIRST full-width illustration in place. A maintenance pass on the SAME enormous blue-grey vaulted clan hall. Keep the exact hand-painted rendering and level of detail. It must still be unmistakably the first painting when shrunk. Use the second image to check all the standing lines. Image three is the quality of painted angular stone planes, deep blue shadows and warm local lamp spill. Image four identifies the same tiny red-headwrap squatter on the left and spoon thief on the right around supper. Image five supplies the patched household cloth and oak materials. Preserve the existing composition, every arch and pier, long receding aisles, upper gallery, the size and location of the great wheel window, every timber platform and support, chain bridge, both short offset ladders, lower-left door and the solid staircase on the right. Same position and tiny size of the two people and their belongings. Fill the same 2:1 frame.
Change ONLY these five habits of the painter:
1. Vary neighbouring hardware and cuts of stone. Make one support a sturdy old patch, vary capitals, straps and ladder construction, leave a missing fitting. No clones.
2. Bring the eye FIRST to the little camp, THEN the high window. Exactly three light sources. One warm bell lamp chained under the timber shelf over the cooks on the landing at the head of the stairs, one smaller different warm lamp by the bottom-left door, one cold daylight source through the pale blue glass wheel at upper left. Dark iron brazier with a pot on a thick slab, no open fire. Remove every other flame and glow including in the deep distance. No luminous edge tracing around decks or stairs. Keep the stone visible by soft bounced daylight, midtones even in shade. Warm reflected pools painted into the stone.
3. Break the mechanical intervals of decorative elements and mirror arrangements, while keeping the exact walk geometry.
4. Take off the gold trim, ornamental beasts, carved heads, statues, gold arabesques and scrolls. Reveal weighty load-bearing masonry and weathered planks there with individual repairs. Keep the red clan banner, patched plain fabric only. No extra accent hues.
5. Keep all that beautiful three dimensional depth into the far right nave but let the distant stone fall away in larger low contrast denim-blue shapes with edges painted, far fewer bright seams on those distant arches. Retain sharp individual material strokes in the lit areas. No empty black, no flat shapes replacing volumes, no grain overlay, no camera blur, no mist, no text, no borders.
```

### aa3.png

Preferred for AA3. A lively, recognisable cast and a kitchen attached to the stair. Oversized people, no clear pier under the long stone landing, a sagging bridge and a row of similar socks.

Input order — `../round6/layout/plan-x2.png`, `../round4/source/m3-v3.png`, `../round7/layout/values-x2.png`, `../round6/source/v1.png`, `../round6/source/w2-v3.png`.

```text
Paint an original, richly inhabited clan hall as a very wide 2:1 straight-on side cutaway. Match image 2 EXACTLY in visual language and finish. Blue-grey dimensional stone rounded by use, thick facets of opaque hand paint, weathered dark oak, soft amber pools of warm lamplight, slender varied ink at the silhouettes. Keep it full of places and things. Read image 1 as the EXACT plan of where feet must go. Image 3 is ONLY a map of locations of light, ignore its actual colours, abstraction and darkness. Repaint the entire frame in the full values and colour of image 2. Use the shears woman and spoon thief from image 4 as the tiny inhabitants. Image 5 supplies oak furniture and the mended red fabric.
Obey the black lines of image 1. One huge room, side on, ground 91 percent down with a little blue door at the far left. Camp sits ON the long middle landing 70 percent down, the landing runs uninterrupted from left to the head of the ONE solid stone stair descending RIGHT to the ground at 87 percent across. A second shorter wood loft sits at 50 percent down from left edge to just shy of centre. TWO short offset ladders near centre, each an eight-rung climb through a real break in a beam: first from the supper landing to that loft, second from there up to the chain bridge at 30 percent down going off to the RIGHT, slung from the vault. No ladder below the kitchen. Show real fixings and weight on unequal supports. The people stand nine percent of the picture height, small in this enormous hall.
First find a lively late meal, left of centre inside the gap BETWEEN the two decks. The red turban woman, sleeves rolled up, is harrumphing at a thief pocketing a spoon. Feet planted at stair-head height. A single amber hanging lamp chained to the underside of the loft lights their faces, a pot on a closed iron brazier standing on a stone slab, a dented cup, a bread board on a table with a pushed-out bench. No firelight. Then find the tall cold daylight window high on the left, picking out a bunk and a patched red clan banner. The third and last light is one small, differently shaped lantern beside the bottom left door, a little amber reflected on the flagstones. A roll of bedding, a sagging washing line, spare tools, a single cask tucked by a pier. Keep the path open.
Overhead, sweeping rib vaults on unequal weathered piers. Right half opens to the great height and receding depth of the old clan hall, glimpses of a gallery through overlapping arches. Make the far stone very readable in restful large low-contrast mid-blue shapes. Leave broad stretches of calm painted stone under the camp, in the far vaults and above the bridge. Do not lose all this to black. Detailed chips and broken grain where light grazes, quieter joints elsewhere. No glow in the arches, edge tracings, identical brackets, matched capitals, mirror symmetry or regular ornaments. No gilding, statuary, carved faces, scrollwork, lettering, grain overlay, fog, blur, text or border. Clan red is the only accent.
```

### aa2b.png

Second and final edit. Preferred for AA2. Better lamp placement, rope repair, two lashed rungs and less light bleeding through the floor. The narrow gallery, samey capitals and perfectly radial window still show the process.

Input order — `source/aa2.png`, `../round6/source/x2-v4.png`, `../round6/layout/plan-x2.png`, `../round4/source/m3-v3.png`, `../round6/source/v1.png`.

```text
Make a precise local edit of the FIRST painting. Preserve the first painting exactly except for the following restorations and intentional variation. The second image is its earlier architectural plan in colour, for the shapes of the vaulted gallery in the right distance only. The third gives the narrow holes at the ladder tops. The fourth is the reference for how to paint stone, restrained highlights and lamp falloff. The fifth is the two little squatters, who must stay tiny as in the first image.
Keep all architecture, restore the delicate distant right side gallery openings and ribs from reference two but in the same quiet unlit low contrast blues as image one. No other figures, glows or statues there. Change the too-regular fittings: replace just one section of the crossed bridge rail with a short length of mended sagging rope tied to its neighbours. Replace the two lowest rungs of just the upper ladder with pale ash secured by lashings. Keep both ladders fixed and staggered, reveal the narrow slots they climb through at the tops. Keep the surrounding stone, beams, stair and patched banner exactly as is.
In image one take the existing bell lamp on a chain and centre it between the two little cooks, right over the pot, with a soft pool of amber light on the stone BEHIND them, so we notice the supper first and the cold upper-left window second. Let the warm bounce under the deck be much fainter, the solid plank interrupts it. Keep the crock on its closed dark iron brazier above a stone slab. Keep that small door lantern too. Just those two warm light sources and the cold glass window. Keep the same classic blue-grey painted stone, same material detail, red clan fabric, dark oak, dimensional rendering, positions, tiny people, original proportions, whole scene. No added ornaments, carved faces, gold trim, glows in arches, gleaming outlines, symmetrical repeats or surface filters. No text. 2:1 wide.
```

### back3.png

Selected architecture. The far gallery recedes into blue, its curves and plane changes still visible. The cut stones have more weight at the near pier.

Input order — `../round4/source/m3-v3.png`, `../round6/source/x2-v4.png`, `../round6/layout/plan-x2.png`.

```text
Wide 2:1 full bleed architectural painting of the background only. Use the first reference for the style of the hand-painted stones, especially its blue grey planes in shadow. Use the second for deep cool blue hues, beautiful interlocking vaults and an astonishing sense of luminous depth down the right aisle. Third image is the empty stage where wood platforms will be added later, do NOT render any of its lines. See this great assembly hall in elevation. The left half is a close blue-grey masonry wall with a deep recessed blind arch centred roughly a seventh of the way in from left in the upper half and one broad plain patch of painted stone below. A repaired pier to the left of centre, a shallow alcove beside it and a narrow column halfway across. Ceiling joists of stone at the very top. Worn flagstones on the ground occupying bottom ten percent. Tall piers of different widths with the closest pier centred just beyond halfway. The right half looks far back THROUGH a gigantic arch into a succession of deep vaults and one raised stone gallery. Receding arch springs are dressed stone with subtle variations, some worn away. No steps in distance and no source of light there.
Critical design: strong foreground arches with rich impasto edges and beautifully articulated masonry. The planes within arches carry large swathes of calm confident brushwork. Paint the distant right half as GREAT BROAD PLANES, plenty of generous dark DENIM BLUE midtones and perhaps only three large overlapping curving forms, darker as they recede, very subdued value contrast in the distance. The most atmospheric quiet spaces are those behind the piers still with a strong sense of depth and nuanced colour. Retain the distinct hand-painted chipped light facets in the close left masonry. Selective joints, no blanket pattern of little marks, no blur, noise or airbrush. Nothing lost in black. All lit by soft cool reflected daylight from the left. Empty architectural backdrop only. No actual doors, props, windows, sunlight shafts, any lamps or other light sources, lettering, people, stairs, ladders, timber, gold, statues, carved faces or ornament. No borders.
```

### aa3b.png

Rejected. Lovely exchange across the table, but the diners sit a step down from the stair, the walk shifts down, extra diners crowd the deep hall and the clothesline starts on a floating bit of wall.

Input order — `../round6/layout/plan-x2.png`, `../round4/source/m3-v3.png`, `../round7/layout/values-x2.png`, `../round6/source/v1.png`, `../round6/source/w2-v3.png`.

```text
Please paint a new, luminous, elaborate interior for a huge underground clan meeting hall. This is a 2:1 elevation with tiny people. First picture is the exact walk plan to trace, second is THE definitive painting style to match, third is a thumbnail ONLY for position of the three light patches (ignore the darkness and empty shapes, retain all the painterly volume and detail from the second picture). Fourth is the miniature cast, fifth is the belongings. Match the expressive blocked-in planes of the stone, rich blue-grey palette, fine tapered dark strokes, careful wood rendering, occasional dabs of ochre wear and pools of hand-painted light of the second image. Beautiful sense of place on a grand scale. Strong depth through repeated spatial layers.
Give precedence to the first picture's geography. It is a big room with a mezzanine kitchen and a sleeping loft. Exact horizontal walks at 91, 70, 50 and 30 percent of the image height from top down. Blue door cut from very bottom left. Kitchen level 70 percent down at head of the shallow flight of stairs that descends to the right backed by real masonry, reaching ground 87 percent across. The sleeping loft halfway down is carried by shoulders of stone and differing oak braces, stops at 49 percent across. Short lower ladder with real opening goes from kitchen shelf to sleeping loft in centre-left at 42 percent across. Second short offset replacement ladder at 45 percent goes ONLY from loft to the level wood bridge, slung on two taut iron chains anchored to the vault over on the right. Bridge goes off right edge with absolutely straight level surface. Nothing duplicated identically, time and people have repaired this place.
A little side story in the patch of light just left of centre. Red headwrap woman and spoon thief quietly dividing the last loaf near their dinner. TINY little figures occupying only THREE RUNG HEIGHTS of a ladder, heads at 61 percent down, feet at 70 percent down. Lit by one pendant over the slab, its chain fixed to the loft. A battered pot cooking on a closed brazier on an actual stone slab at their feet, no firelight. Bench against a table, a red sock on a line with a couple of shirts, one weapons stand, raised bunk and bedroll above, rumpled patched red banner on a rod, barrel and one stash of odd crates.
Find supper first, then a tall recessed cold window on the upper left. The first two lights are the single amber shaded lamp over supper and that single window. One small warm wall lantern near the door at the bottom left is the third and last light. A vast unlit hall behind and to right of the staircase. Arches round a corner into the distance, one raised side gallery visible. In the receding half and between the dressed stone ribs above, paint generous areas of calm middle-value blue-grey stone planes, with larger brushstrokes and little contrast in the far masonry. Let some seams disappear, no rows of strokes everywhere. Draw what the lamps do not reach by soft bounced daylight in broad volumes, never empty or black. Detail concentrated in the light. No studs or highlights on every edge. No glow in the distant arches, gold trim, carved faces, statues, ornaments, scrolls, mirror symmetry, cloned fittings, blur or haze, text or borders.
```

### aa3c.png

Rejected. The best gesture between the characters, but the figures have grown again, supper is on the ground and the stair has lost the landing. The brazier also glows.

Input order — `../round6/layout/plan-x2.png`, `../round4/source/m3-v3.png`, `../round7/layout/values-x2.png`, `../round6/source/v1.png`.

```text
An entirely new, richly hand-painted underground hall, as a strict 2:1 side elevation. Follow the black walk lines of the FIRST picture and the beautiful manner of the SECOND, including its angular paint planes, colour and level of finish. The THIRD image is a map of where to put three lights and the landings, disregard its darkness and spartan rendering. The FOURTH picture provides the exact two tiny actors in the kitchen, red headdress and basket of spoons. The cook and thief are as small as the grey boxes in the brightest triangle on the map.
Full-size world: noble blue-grey masonry rib vaults receding way back. Nearest arches have crisp weight and dressed joints, damp patches. In the right half, the sweeping scale of one great arch opens into another, then a much lower distant stone gallery. Muted navy and denim blues, palpable sense of SPACE. Broad peaceful fields of painted stone combining into large masses, in the distance no marks stronger than one value step from their surroundings, lit by diffuse bounce. No light visible at that end. In front, the worn edges of dark oak, worked iron, blue-grey stone each have characteristic broken brushwork. Uneven spacing, visibly different braces and ladder repairs, tools, folded cloth, one patched clan-red banner and dovetailed chest. Keep the richness. No sculpture, gold or scrollwork. No orange rim around everything. No mirror or rhythm of identical pieces. No empty black areas. No visual filters, grain, blur, fog, captions, lines from plan or borders.
First focus is a steaming supper IN THE NARROW SLOT between the two left wooden decks, one warm pendant chained to the underside of the loft over the little camp. The tiny clan woman is offering a bowl to the hunchback thief by their little black pot on its enclosed brazier on a thick slab of stone. A rough table, low stool, bowl, washline, odd stores, each properly resting or nailed up. Only these TWO small inhabitants in the entire vast hall. The second focus is the one narrow tall pale cold daylight window in the upper left with a few mended panes. Its light falls on a sleeping bunk. Only other light a modest square lantern on an iron wall hook right by the bottom left door, shining onto the worn flagstones. ONLY THREE lights altogether.
Ground 91 percent down; the long kitchen walk from left to the stair head at 64 percent across, standing line exactly 70 percent down. A continuous masonry stair slopes down right from that point to 87 percent across at ground. Sleeping loft halfway down from left to 49 percent across. Solid hooked wood ladders in two SHORT STAGGERED flights near centre going through two actual breaks, from supper to loft, loft to high level chain-suspended oak beam bridge. No rung goes to the ground. Bridge starts 42 percent across and 30 percent down the picture and extends off the right edge, exactly horizontal. Build strong but different timber and stone supports. Show every fastening and clear contact shadows.
```

### return8.png

Kept. The short west lip of the opening in the bridge now bears on a bolted stone corbel instead of depending on the ladder.

Input order — `../round6/source/w1.png`, `../round6/source/w2-v3.png`, `../round4/source/m3-v3.png`.

```text
Paint one isolated usable short brace for the lip of a ladder opening in a beam. Strict front elevation. A narrow tall corbel of weathered blue-grey slate, like a stumpy inverted stone wedge, fully carved for load bearing and fixed against a dark wrought iron vertical backplate with two stout square anchor bolts visible at the foot. Width is half the height. Flat wide horizontal bearing surface on top, chunky blunt stone shelf, step inwards twice and taper down to one heavily bolted point. Silhouette like an upside down staircase in profile, no pillar beneath. No timber, no wall or floor and no ladder. An unglamorous practical little architectural part including its fastenings. Portrait.
Use the first reference for the blue-grey stone, dark oak and weathered metal materials, the second reference for warm expressive outline and the tiny human details of wear and mending, the third for the hand painted finish and values. Fully rendered, bold dark tapering contours, chunky strokes following the material, broken planes of reflected colour. Specific dents and marks of use. Keep the detail of these examples. Broad cool ambient light from upper left, with no shine drawn on every edge. No gold trim, carved heads, statues, fancy ornaments, logos, words or extra objects. Clean isolation against perfectly uniform plain neutral mid-grey #808080 including the gaps. No floor, shadow on the grey, horizon, room, cast or backdrop. Leave a slim grey margin on every side and include every extremity.
```

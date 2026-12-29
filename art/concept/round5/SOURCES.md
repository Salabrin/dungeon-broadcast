# ART.C1   /   Round 5 sources

The built-in `image_gen.imagegen` tool made every picture. Each entry below records one call, its ordered image inputs, complete submitted prompt and disposition. Opaque output throughout (`transparent_background: false`). No seed, model version or quality setting was reported. The [source](source/) files are byte copies of the generator outputs. No hand edits.

[Round 5 brief](../../../docs/stages/ART.C1/ROUND-5.md) · [Round 4 references and original prompts](../round4/SOURCES.md) · [Round 3 references and original prompts](../round3/SOURCES.md)

The Round 4 comparisons use the actual [J2](../round4/source/j2-v2.png), [K2](../round4/source/k2.png), [L3](../round4/source/l3-v2.png), [L4](../round4/source/l4-v3.png) and [M3](../round4/source/m3-v3.png) files. No new generation for these comparisons.

## Layouts and overlays

[blockout.mjs](blockout.mjs) imports [provingFloor.ts](../../../src/sim/provingFloor.ts). Each [layout](layout/) is 1536 × 1024 at 120 px per step. The plain `box-s*` guides were fixed before painting. The `box-key-s*` guides subdivide those same rectangles into grey masonry blocks and body parts after the first attempts left bright patches behind people. No coordinates were moved to fit a painting. Each [check](checks/) draws the same edges over the unaltered attempt. Cyan marks masonry, pink the hatch and ladder, yellow the two bodies and dashed white the large props. The upper figure uses the player dimensions for scale. The lower figure uses the armour dimensions. Hats, loose hair, things held out and the two helmet jokes can cross the body frame.

## Rebuilding the sheets

From the repository root, use Node 24, the existing dependencies from `npm ci` and Chrome. Set `CHROME` to its executable if necessary. Run `node art/concept/round5/pick.mjs` to rebuild the guides, overlays and all four comparisons. For just the guides and a particular check, run e.g. `node art/concept/round5/blockout.mjs s1-v7`. The scripts use [canvas.mjs](canvas.mjs) and the repository’s Puppeteer dependency. They never write to the original paintings.

- [P](pick-noscarf.png) and [R](pick-mark.png) show the complete lineups. For the 12 px samples only, [pick.mjs](pick.mjs) finds shapes on the grey field, ignoring pixels within 18 levels of mid-grey in all channels and specks smaller than 32 pixels. It assigns each connected shape by its horizontal centre of mass, then averages the visible colour and coverage over 12 rows from the highest to lowest mark, including equipment. The dark strip shows the result at actual size and at 4× by nearest neighbour. Fine hair and tips can disappear. View at 100%.
- [S](pick-rooms3.png) pairs each 960 × 640 painting with a 240 × 160 copy. The grey guides and alignment checks below each new room share the same framing. Full 1536 × 1024 checks are linked with each attempt.
- [T](pick-place2.png) puts the far view first, with no location cue. Both paintings are at their original size.

## Attempt log

46 calls, 11 selections and 35 rejections. Each S attempt has its own overlay. A rejected attempt may be an input for a correction.

## [p1.png](source/p1.png)

Kept. All six actions stay in place. The empty space above the swinging arm makes the weight of the hatchet easier to see.

Inputs in order — [j2-v2.png](../round4/source/j2-v2.png).

```text
One surgical change to the supplied painted character sheet. Erase the bright cyan scarf completely in EVERY study, both the loop around the throat and all flying or trailing ends. Restore the exposed lean neck with its natural skin tone, a little shadow below the stubbled jaw, and the existing garment underneath. Restore plain mid-grey #808080 behind. No neckwear of any colour, no new garment, no hood. Keep his tired long face, nose, heavy eyes, grey streak, hair shape, stubble, stoop, lanky proportions, coat or costume, hands, every pose, expression, prop, scale, lighting, framing and painterly outlines exactly as supplied. Preserve the entire page right to all four edges. No writing. The very same six full body actions in a 3 by 2 grid, idle, walking, climbing, swinging a hatchet, ducking and seated with his mug. Same mauve coat and little olive waistcoat in all six. Landscape 3:2.
```

## [p2.png](source/p2.png)

Kept. The shapes of his eyelids, jaw and chin still match. There is more loose hair at the nape and a little more of the shirt shows.

Inputs in order — [k2.png](../round4/source/k2.png).

```text
One surgical change to the supplied painted character sheet. Erase the bright cyan scarf completely in EVERY study, both the loop around the throat and all flying or trailing ends. Restore the exposed lean neck with its natural skin tone, a little shadow below the stubbled jaw, and the existing garment underneath. Restore plain mid-grey #808080 behind. No neckwear of any colour, no new garment, no hood. Keep his tired long face, nose, heavy eyes, grey streak, hair shape, stubble, stoop, lanky proportions, coat or costume, hands, every pose, expression, prop, scale, lighting, framing and painterly outlines exactly as supplied. Preserve the entire page right to all four edges. No writing. Keep his six faces, three across, two down. Top row wry amusement, alarm, anger. Bottom row tired out, concentrating, delighted. Same plum lapels, worn olive waistcoat and bare throat throughout. Landscape 3:2.
```

## [p3.png](source/p3.png)

Kept. The comb and staff clear the edges. The unwrapped neck makes him look thinner in plate. The chicken suit takes over when small.

Inputs in order — [l3-v2.png](../round4/source/l3-v2.png).

```text
One surgical change to the supplied painted character sheet. Erase the bright cyan scarf completely in EVERY study, both the loop around the throat and all flying or trailing ends. Restore the exposed lean neck with its natural skin tone, a little shadow below the stubbled jaw, and the existing garment underneath. Restore plain mid-grey #808080 behind. No neckwear of any colour, no new garment, no hood. Keep his tired long face, nose, heavy eyes, grey streak, hair shape, stubble, stoop, lanky proportions, coat or costume, hands, every pose, expression, prop, scale, lighting, framing and painterly outlines exactly as supplied. Preserve the entire page right to all four edges. No writing. Wide 3:1 lineup, the same four full figures walking in profile, boots aligned on one baseline with breathing room around them. His long mauve coat and olive waistcoat, scavenged plate, plum robes with book and crescent staff, and absurd yellow chicken suit with red comb. Keep comb, staff and orange feet entirely inside the page. No blue fabric.
```

## [p4.png](source/p4.png)

Kept. Even between the quiver and backpack he has a bare neck and the same droopy brow. The goggles, tools and blades stayed put.

Inputs in order — [l4-v3.png](../round4/source/l4-v3.png).

```text
One surgical change to the supplied painted character sheet. Erase the bright cyan scarf completely in EVERY study, both the loop around the throat and all flying or trailing ends. Restore the exposed lean neck with its natural skin tone, a little shadow below the stubbled jaw, and the existing garment underneath. Restore plain mid-grey #808080 behind. No neckwear of any colour, no new garment, no hood. Keep his tired long face, nose, heavy eyes, grey streak, hair shape, stubble, stoop, lanky proportions, coat or costume, hands, every pose, expression, prop, scale, lighting, framing and painterly outlines exactly as supplied. Preserve the entire page right to all four edges. No writing. Wide 3:1 lineup of the same four complete walking figures, feet aligned, space between them. The two knives, the green cloak and bow with quiver, the apron and acid-green flask, the high goggles and clockwork backpack and tools. Preserve all those specific details. Full hair, tools, weapons and both shoes of every figure inside the picture. No blue fabric.
```

## [r1.png](source/r1.png)

Kept. The first walker follows P3. All four share the same long face and stride. C leans so far that his neck looks stretched. D tests whether the old cyan can work in a much smaller area of hair.

Inputs in order — [p3.png](source/p3.png), [p1.png](source/p1.png).

```text
A single wide 3:1 painted lineup, four variations of the FIRST figure from the first picture repeated four times against uniform medium grey #808080. Use only the man in his starting clothes. MATCH that first full-length walking drawing exactly four times down to his boots. Each has the identical long windblown mauve coat, olive waistcoat, buff cropped trousers, brown lace-up shoes, bare throat, pocketed hands, lean arms and bony shins. Same scale, same stride to the right, equal spacing, four sets of boots on one baseline. Keep his face exactly in all four: same tired narrow eyes, dark brows, hooked nose, hollow cheeks, stubble and long chin. Rough lively painterly light and dark ink. No scarf, neckwear, headwear, accessories or lettering. Keep the entire figures inside the page with extra grey space for the hair above. The four studies vary only these physical features:
LEFT: duplicate the first man in the reference including his thin grey streak through dark wavy hair.
SECOND: that silver streak has grown into an enormous snowy WHITE shock sweeping from forehead to crown over the dark hair. Same stoop and face.
THIRD: the thin grey streak again but now an unruly tall vertical spray of dark curls and an exaggerated forward stoop, neck craning forward from rounded shoulders, a question mark of a figure with the same stride and leg length.
RIGHT: back to the original pose, dark forelock and thin grey streak, but a vivid peacock turquoise patch of natural hair colour covers the BACK half of his hair from crown to nape and his sideburn. Strong flat saturated cyan mass high behind his ear. Same dark curls in front and same tired face. No blue anywhere except in the fourth man's hair.
```

## [s1.png](source/s1.png)

[Check against boxes](checks/check-s1.png) · Rejected. Narrow ladder, feet below the lower floor, white panels behind the figures and a broken spear.

Inputs in order — [box-s1.png](layout/box-s1.png), [m3-v3.png](../round4/source/m3-v3.png).

```text
Paint directly into the FIRST 1536 by 1024 layout, respecting its exact boundaries. The FIRST picture is the drawing to finish. Strict straight-on orthographic side elevation of a two-storey underground room. Trace every rectangular footprint. Fill the dark outside frame with deep shadowed rock, absolutely keep its width and height. The lighter open interiors run from x72 to 1464, y152 to 476 and y548 to 872. Flat level floors begin at y476 and y872 exactly. Heavy solid stone slabs 72 pixels thick, same as the side walls. Cut out just the narrow black slot in the floor, 132 wide by 72 deep. It is the open hatch. NO hatch lid. Continue the same slim vertical wooden ladder up through the black slot to the top walking surface. No slant, no perspective depth, no extra rim. Keep the two WHITE rectangles as EXACT size and location for two small standing people. Their crowns touch the rectangle tops and feet touch bottoms, zero white left. The top person is lean, 234 pixels tall from y242 to y476. The lower person is a stout stern bearded helmeted guard, 192 pixels tall from y680 to y872. Leave walking space. Other grey boxes are furniture. Replace ALL flat greys with colour painting. The SECOND image provides only the drawing hand, brushwork, shadows, coloured light and surfaces: hewn chipped stone, small worn edges, warm grained wood, taut stitching, rich quiet depths, selective bright accents, rough confident brush marks, fine dark outlines. Its ladder and people are MUCH too large, ignore its proportions. No captions, lines, diagrams, text or remaining blocks. Landscape 3:2. Paint a blue slate vaulted stone hall. Narrow ladder x390-522 centred at x456 only. Three low broad rear arches inset into each back wall, grim face on middle keystone, no intrusive foreground columns. Upstairs from left to right: worn blue door with brass ring and warm sconce, open landing, little wooden mess table with a rolled blanket and satchel, one lean sleepy quartermaster in plain dark umber clothes in the upper white box at x1110 under soft reflected light, patched red banner. Downstairs: halberd rack behind travel chest, ladder, narrow cupboard, mess table and low bench with blue jug, bread and tin cup, one amber lamp above giving a warm pool on the floor. In lower white box at x1158 a short cross-looking armoured guard poking one of three dripping pink socks on a line with his spear. Keep this little joke. The guard is on the warm rim of that pool. Subtle reflections on stone floor.
```

## [s1-v2.png](source/s1-v2.png)

[Check against boxes](checks/check-s1-v2.png) · Rejected. The white panels disappeared. The bottom floor sank around 45 px, the hatch lost depth and the guard grew.

Inputs in order — [box-s1.png](layout/box-s1.png), [m3-v3.png](../round4/source/m3-v3.png).

```text
Texture the FIRST image in place. It is a tracing with a locked camera. Identical arrangement, pixel for pixel. Only replace the materials of its flat grey shapes with richly coloured hand brushwork, fine outlines and expressive little characters. SECOND image is a sample of surface rendering only. Ignore ALL its dimensions. Keep BOTH heavy dark outside bands across the full width and both 72px side walls. Preserve the straight horizontal cut stone edges EXACTLY including all the unusually THICK 72 pixel floor slabs. Upper feet line y476, lower feet line y872. The open hatch is the black notch at the top of the ladder. Trace the ladder exactly, same width and length. Absolutely NO reshaping the picture, no balconies, rails, hatch covers, perspective, projections, letterforms or labels. Transform both pale standing shapes into characters integrated into the room with a continuous painted wall visible all around them. No trace of rectangular backgrounds or white, no diagram. Keep every other shape in place. Make a dark chipped blue stone guard hall. Keep the two open storeys exactly equal in height. Restrained low arches suggested on the back walls. Ladder fills the whole width from x390 to x522. Top floor from left: teal door with brass handle, landing, worktable with a blanket and satchel, a tired lanky clerk reading a receipt between table and torn crimson wall banner. Lower floor: halberd rack and chest, ladder, cupboard, rough plank mess table and bench, bread, blue pitcher, warm hanging lamp, on right a small helmeted guard lifting a spear to three dripping pink socks hanging from a clothesline. Angry squint, worn leather, stubby boots, stocky. Warm reflection on the floor. Strict side elevation, full landscape 3:2.
```

## [s1-v3.png](source/s1-v3.png)

[Check against boxes](checks/check-s1-v3.png) · Rejected. Lid much wider than the opening, tall light panels behind the men, both walking surfaces off.

Inputs in order — [box-s1.png](layout/box-s1.png), [m3-v3.png](../round4/source/m3-v3.png), [s1-v2.png](source/s1-v2.png).

```text
This is a constrained recolour of the FIRST image. Draw on that exact image preserving all its rectangle sizes and clearances. Use the SECOND reference for rich hand-painted stone, surface wear, expressive little ink-outlined people and light. The LAST is a loose example for identifying objects and local colours ONLY, completely disregard the scale in it. The FIRST picture is the absolute source of truth. Keep outer dark framing bands 80px top and bottom. Retain thick straight 72px bands exactly including all flat floors & walls, texture with chipped dark stone. No perspective view of the top of floors. The open rooms are EXACTLY the two rectangular light grey areas, both 324 pixels high. Feet at y=476 and y=872. No change to the ladder whatsoever except wood grain. The black opening is an open hatch, same width as ladder; never add a lid. The two pale placeholders are tiny people, replace them with characters painted into the room. Very important: fit the ENTIRE PEOPLE INSIDE the two corresponding pale rectangles from head to toe. No white or outlines around them, just more background. Never enlarge a person to show detail. Scale matters most. Small props, spacious interiors, rough lively brush strokes, quiet areas and vivid colour. NO labels, letters or diagram. 3:2 straight side-on. Stone hall. Aim for the same contents as the last painting. Blue door, folded linen and torn red banner upstairs. One sleepy clerk at x1110 (234px tall) studying a list. Halberd rack, chest, cupboard, plank table, blue jug and the pool of lamplight below. One undersized stocky guard (only 192px tall, much smaller than before) at x1158 beneath three dripping pink socks, reaching up to them with a spear. Keep the wood ladder at x456 exactly 132 pixels wide. The lower floor in the third image is TOO LOW. Raise it by 50 pixels, matching the FIRST exactly.
```

## [s1-v4.png](source/s1-v4.png)

[Check against boxes](checks/check-s1-v4.png) · Rejected. The clerk, arches and socks work. Upper deck about 28 px high, lower deck 24 px low. The guard gained a quarter of his height.

Inputs in order — [box-key-s1.png](layout/box-key-s1.png), [m3-v3.png](../round4/source/m3-v3.png).

```text
Repaint the first image at high fidelity. Strictly trace it, only surface and colour change. Keep the exact size and position of each single masonry block, both standing people, open hatch with no lid, and straight ladder including every rung. Both rows of stone floor blocks stay as thick and wide as they are. Absolutely flat side view without visible depth to a floor. The two men stand on the white lines as drawn and fit exactly within their little silhouettes. Replace all grey boxes with coloured objects at the same positions. The second reference is for the painting hand ONLY: warm glints on chipped edges, grained wood, worn metal, specific cloth folds, dark soft brush marks on the wall, small cartoon faces, textured and colourful with quiet shadows. Use the hues, items and activity below. No lettering. Keep the entire first picture in frame including both black bands. Blue slate guard hall. Upper storey: teal door with ring, empty landing, rough table with rolled bedding and satchel, lanky clerk studying a scroll, torn red banner. Lower: chest and rack of spears, ladder, cupboard, little mess table and bench with a loaf and blue jug, a warm pool of amber lamplight from hanging lamp, short bearded iron-helmeted guard trying to take down one of three dripping pink socks from a clothesline with the tip of his long spear. Shallow arched stonework in relief on back walls. Keep all straight structural outlines from FIRST image.
```

## [s1-v5.png](source/s1-v5.png)

[Check against boxes](checks/check-s1-v5.png) · Rejected. The new tracing still puts the upper floor at about 448 and the lower near 896. The lower room gained two extra rungs.

Inputs in order — [box-key-s1.png](layout/box-key-s1.png), [s1-v4.png](source/s1-v4.png), [m3-v3.png](../round4/source/m3-v3.png).

```text
The FIRST reference is a perfect blueprint. Replace all the pixels with new painted surfaces without budging the geometry. You must trace every brick, preserve the exact size, count and y position of ladder rungs, wall joints and the white lines at the feet of the two men. CRUCIAL: the row of blocks making the central floor is dead centre, exactly bisected by the horizontal midline, same height as the top and bottom rows of blocks. Each horizontal course is separated by precisely 324 pixels of clear height. Each side wall consists of five upright stones. The floors and figures above and below are exactly the size of those in the first image, never enlarge them. The SECOND illustration shows how to paint these shapes. Match its textured brushwork and palette. Take only chipped surfaces, light quality, line and rich shadows from the THIRD. No text, diagrams, change of scale, extra objects or cropping. Keep black strips. Blue slate guard hall. Upper storey: teal door with ring, empty landing, rough table with rolled bedding and satchel, lanky clerk studying a scroll, torn red banner. Lower: chest and rack of spears, ladder, cupboard, little mess table and bench with a loaf and blue jug, a warm pool of amber lamplight from hanging lamp, short bearded iron-helmeted guard trying to take down one of three dripping pink socks from a clothesline with the tip of his long spear. Shallow arched stonework in relief on back walls. Keep all straight structural outlines from FIRST image.
```

## [s1-v6.png](source/s1-v6.png)

[Check against boxes](checks/check-s1-v6.png) · Rejected. The top and hatch now look close. The thin bottom course drops the guard’s feet about 20 px below the box and pushes him left.

Inputs in order — [box-key-s1.png](layout/box-key-s1.png), [m3-v3.png](../round4/source/m3-v3.png), [box-s1.png](layout/box-s1.png).

```text
Retexture only. The first picture is a grey cutaway. Keep its exact shape, size and structure. Preserve every single brick, rung and black band precisely. The two small block people retain their exact head and shoe positions. Keep the upper floor beam strictly CENTRED vertically in the picture, midway point of the whole picture crossing through the middle of these bricks. Two IDENTICAL rooms 324 pixels high. The dark rectangle is an OPEN hatch with no lid. Paint colour and light directly onto this layout. Second picture for colour, surface brushwork and line ONLY. Do not use any of its proportions or composition. Rich materials and colours like it. No words or lines. No railing. No extra objects. No spare characters. Blue slate guard hall. Upper storey: teal door with ring, empty landing, rough table with rolled bedding and satchel, lanky clerk studying a scroll, torn red banner. Lower: chest and rack of spears, ladder, cupboard, little mess table and bench with a loaf and blue jug, a warm pool of amber lamplight from hanging lamp, short bearded iron-helmeted guard trying to take down one of three dripping pink socks from a clothesline with the tip of his long spear. Shallow arched stonework in relief on back walls. Keep all straight structural outlines from FIRST image. Third picture is the same ground plan as the first to confirm the sizes. Both figures are standing adults exactly head-to-foot the height of the lightest rectangles there, unbroken back wall behind them. Use the first picture for layout.
```

## [s1-v7.png](source/s1-v7.png)

[Check against boxes](checks/check-s1-v7.png) · Kept. The ladder and open notch align, the shorter guard fits under the line with his feet about 7 px low. Upper clerk nearly fits, though his hair skims above the box. The extra hanging block is gone. The jug, spear and damp socks survive.

Inputs in order — [s1-v6.png](source/s1-v6.png), [box-key-s1.png](layout/box-key-s1.png), [s4-v4.png](source/s4-v4.png), [m3-v3.png](../round4/source/m3-v3.png).

```text
Follow the FIRST painting precisely. Only dimensional corrections as below. Use the SECOND image as a strict tracing for all edges, beams, boxes, ladder and both silhouettes. The last image is a surface reference only. Keep the full 1536x1024 canvas and all colours and materials, absolutely no writing or diagrams. Raise the bottom walking surface by 24 pixels to EXACTLY the same height as in the second AND third pictures. The bottom course of stone blocks currently is too thin. It must be the same thickness as the upper course, a whole 72 pixels, increasing its thickness upwards. Keep feet and furniture grounded there, shorten the ladder from the bottom by that amount. The little guard needs to move 25 pixels right and be about 10% smaller with his helmet crown still level with where it is now. Restore the large shallow stone arches in relief on the rear walls. No change AT ALL to the upper room, clerk, central dividing slab or the hatch. Keep the sock joke.
```

## [s2.png](source/s2.png)

[Check against boxes](checks/check-s2.png) · Rejected. Good fire, colour and footing. Both heads project far above their marks. The underside of the hatch is too high.

Inputs in order — [box-s2.png](layout/box-s2.png), [m3-v3.png](../round4/source/m3-v3.png), [m1-v3.png](../round4/source/m1-v3.png).

```text
Colour in the FIRST image only. Preserve the block drawing exactly, including blank outer bands, left, right, top and bottom. It will be overlaid on the original at exactly this size. No camera change. Landscape 1536x1024 side view, two long rectangular underground forge interiors with equal headroom, divided by the heavy stone beam. The beam begins at y476, ends at y548 and has a gap dead over the ladder. Bottom walking surface y872. The ladder is already drawn at the correct scale and location. Turn it into wood in place. The references after the first are only for colour, surface detail, character and drawing manner. Their room sizes are wrong. Paint over every shape and turn it into a prop of exactly that size. The two bright placeholders become small cartoon people fully integrated against the same continuous dark painted wall as the furniture. No trace of white blocks or diagrams.
Upper, left to right: an oak wheel, empty landing, tall skinny soot-stained forge hand in a greasy leather apron at x798, bronze bull mask with steam hissing from its nostrils on back wall, red pleated leather bellows, teal hanging apron. Lower: arched furnace with open iron grate, a dour little bearded guard in tin helmet and leather apron toasting ONE white marshmallow with long tongs in its fire at x370, the narrow ladder at x576, pitted iron anvil on a stump, pail, rack of hammers, wood workbench with small glazed turquoise pots, metal ingots. Warmest light is the vermilion fire on his face. Subtle thin lava vein in base. Inky purple stone, dark navy shadows, confident painterly texture specific to each material, quiet wall areas. No extra structures, people, lettering, hatch lid, changes to scale or perspective.
```

## [s2-v2.png](source/s2-v2.png)

[Check against boxes](checks/check-s2-v2.png) · Rejected. The guard shrank but the entire upper floor moved up by almost 40 px.

Inputs in order — [s2.png](source/s2.png), [box-s2.png](layout/box-s2.png), [m3-v3.png](../round4/source/m3-v3.png).

```text
Keep the FIRST painting. Correct the scale of the two figures, the anvil and divider slab only, to match the SECOND image EXACTLY. Shrink the two men in place, both are too tall. The apprentice should be as tall as the distance between the wheel floor and its top spoke under the wooden rim, shrink him by 15 percent. The lower guard should be only 77 percent of his current size, 192 pixels tall. His helmet should come only as high as the bottom tips of the hanging hammers. Keep his boots anchored on the same ground and the marshmallow on the tongs in the orange fire. Slightly smaller anvil and table, waist high to him. Preserve BOTH walking surfaces, position and straight ladder. Extend the underside of the thick horizontal masonry slab separating storeys down 18 px to the first rung, matching the gap and slab in image two. Texture the grey structural borders as hewn dark blocks of stone using the third reference for brushwork only. Otherwise same proportions, full framing, 3:2. No white rectangles or labels.
```

## [s2-v3.png](source/s2-v3.png)

[Check against boxes](checks/check-s2-v3.png) · Rejected. The wheel vanished. A borrowed door and huge lid intrude and the opening moved left.

Inputs in order — [box-key-s2.png](layout/box-key-s2.png), [m3-v3.png](../round4/source/m3-v3.png), [m1-v3.png](../round4/source/m1-v3.png).

```text
Repaint the first image at high fidelity. Strictly trace it, only surface and colour change. Keep the exact size and position of each single masonry block, both standing people, open hatch with no lid, and straight ladder including every rung. Both rows of stone floor blocks stay as thick and wide as they are. Absolutely flat side view without visible depth to a floor. The two men stand on the white lines as drawn and fit exactly within their little silhouettes. Replace all grey boxes with coloured objects at the same positions. The second reference is for the painting hand ONLY: warm glints on chipped edges, grained wood, worn metal, specific cloth folds, dark soft brush marks on the wall, small cartoon faces, textured and colourful with quiet shadows. Use the hues, items and activity below. No lettering. Keep the entire first picture in frame including both black bands. A deep purple lava forge, orange fire on a cross little guard's face. Above: oak wheel, open landing, tall soot-stained forge hand in leather apron, bronze relief of a bull snorting steam, red leather bellows and green apron. Below: glowing furnace with grate, stout little helmeted guard toasting a white marshmallow with tongs in its heat, ladder, anvil, pail, rack of hammers and bench with teal pots and metal ingots. Trickle of lava underfoot. Ignore geometry in last painting, it suggests mood and props only.
```

## [s2-v4.png](source/s2-v4.png)

[Check against boxes](checks/check-s2-v4.png) · Rejected. Better frame, ladder position and walking lines. Lower helmet and upper goggles overshoot both body boxes and the middle slab is thin.

Inputs in order — [box-key-s2.png](layout/box-key-s2.png), [s2.png](source/s2.png), [m3-v3.png](../round4/source/m3-v3.png).

```text
The FIRST reference is a perfect blueprint. Replace all the pixels with new painted surfaces without budging the geometry. You must trace every brick, preserve the exact size, count and y position of ladder rungs, wall joints and the white lines at the feet of the two men. CRUCIAL: the row of blocks making the central floor is dead centre, exactly bisected by the horizontal midline, same height as the top and bottom rows of blocks. Each horizontal course is separated by precisely 324 pixels of clear height. Each side wall consists of five upright stones. The floors and figures above and below are exactly the size of those in the first image, never enlarge them. The SECOND illustration shows how to paint these shapes. Match its textured brushwork and palette. Take only chipped surfaces, light quality, line and rich shadows from the THIRD. No text, diagrams, change of scale, extra objects or cropping. Keep black strips. A deep purple lava forge, orange fire on a cross little guard's face. Above: oak wheel, open landing, tall soot-stained forge hand in leather apron, bronze relief of a bull snorting steam, red leather bellows and green apron. Below: glowing furnace with grate, stout little helmeted guard toasting a white marshmallow with tongs in its heat, ladder, anvil, pail, rack of hammers and bench with teal pots and metal ingots. Trickle of lava underfoot.
```

## [s2-v5.png](source/s2-v5.png)

[Check against boxes](checks/check-s2-v5.png) · Rejected. The opening moved up and the entire ceiling climbed into the margin. Forge hand far too big.

Inputs in order — [box-key-s2.png](layout/box-key-s2.png), [m3-v3.png](../round4/source/m3-v3.png), [box-s2.png](layout/box-s2.png).

```text
Retexture only. The first picture is a grey cutaway. Keep its exact shape, size and structure. Preserve every single brick, rung and black band precisely. The two small block people retain their exact head and shoe positions. Keep the upper floor beam strictly CENTRED vertically in the picture, midway point of the whole picture crossing through the middle of these bricks. Two IDENTICAL rooms 324 pixels high. The dark rectangle is an OPEN hatch with no lid. Paint colour and light directly onto this layout. Second picture for colour, surface brushwork and line ONLY. Do not use any of its proportions or composition. Rich materials and colours like it. No words or lines. No railing. No extra objects. No spare characters. A deep purple lava forge, orange fire on a cross little guard's face. Above: oak wheel, open landing, tall soot-stained forge hand in leather apron, bronze relief of a bull snorting steam, red leather bellows and green apron. Below: glowing furnace with grate, stout little helmeted guard toasting a white marshmallow with tongs in its heat, ladder, anvil, pail, rack of hammers and bench with teal pots and metal ingots. Trickle of lava underfoot. Third picture is the same ground plan as the first to confirm the sizes. Both figures are standing adults exactly head-to-foot the height of the lightest rectangles there, unbroken back wall behind them. Use the first picture for layout.
```

## [s2-v6.png](source/s2-v6.png)

[Check against boxes](checks/check-s2-v6.png) · Rejected. Clear opening and much better scale for all the tools but the smith stands about 26 px too tall.

Inputs in order — [box-key-s2.png](layout/box-key-s2.png), [m3-v3.png](../round4/source/m3-v3.png), [box-s2.png](layout/box-s2.png), [s4-v4.png](source/s4-v4.png).

```text
Retexture only. The first picture is a grey cutaway. Keep its exact shape, size and structure. Preserve every single brick, rung and black band precisely. The two small block people retain their exact head and shoe positions. Keep the upper floor beam strictly CENTRED vertically in the picture, midway point of the whole picture crossing through the middle of these bricks. Two IDENTICAL rooms 324 pixels high. The dark rectangle is an OPEN hatch with no lid. Paint colour and light directly onto this layout. Second picture for colour, surface brushwork and line ONLY. Do not use any of its proportions or composition. Rich materials and colours like it. No words or lines. No railing. No extra objects. No spare characters. A deep purple lava forge, orange fire on a cross little guard's face. Above: oak wheel, open landing, tall soot-stained forge hand in leather apron, bronze relief of a bull snorting steam, red leather bellows and green apron. Below: glowing furnace with grate, stout little helmeted guard toasting a white marshmallow with tongs in its heat, ladder, anvil, pail, rack of hammers and bench with teal pots and metal ingots. Trickle of lava underfoot. Third picture is the same ground plan as the first to confirm the sizes. Both figures are standing adults exactly head-to-foot the height of the lightest rectangles there, unbroken back wall behind them. Use the first picture for layout. Absolutely keep both black bands 80 pixels tall. Frame as in picture FOUR, same exact size of upper and lower spaces. The furnace and wheel fill exactly the allotted shapes only. Keep a lean upper worker in his box and a tiny guard in his box, both with lots of headroom.
```

## [s2-v7.png](source/s2-v7.png)

[Check against boxes](checks/check-s2-v7.png) · Rejected. The guard comes down to scale but the smith is still about 15 px too tall.

Inputs in order — [s2-v6.png](source/s2-v6.png), [box-key-s2.png](layout/box-key-s2.png), [m3-v3.png](../round4/source/m3-v3.png).

```text
Tiny correction to FIRST painting. Both men are just a little too tall. Reduce the height of the blacksmith upstairs by ten percent, keeping his shoes in place. Top of his hair should now align with the axle-side top of the wood wheel (just a little below the wheel's very top). The guard toasting a white marshmallow downstairs needs to be five percent smaller, feet unchanged. Preserve their outlines, faces, hands, clothing and poses. Keep the EXACT positions of all the stone floors and walls and ladder. Every other object stays identical including the light, materials, surfaces and colours. Image two for body scale, last for surface reference only. Absolutely no other changes. 3:2 complete art no writing.
```

## [s2-v8.png](source/s2-v8.png)

[Check against boxes](checks/check-s2-v8.png) · Kept. Both pairs of boots rest on the floor lines. The smith clears the top of the box by about 4 px and the helmet reaches the line. The ingots have jumped up onto the bench and the fire runs right up to the guard’s soles.

Inputs in order — [s2-v7.png](source/s2-v7.png), [box-key-s2.png](layout/box-key-s2.png), [m3-v3.png](../round4/source/m3-v3.png).

```text
Single very small correction to first painted illustration. The upper floor blacksmith is still too tall. Shrink JUST HIM by about 6 percent, to match the little man's height in image two. The highest point of his dark hair should be two finger widths BELOW the top of the wheel. Feet stay planted on the same line. Nothing else changes. Identical guard with his marshmallow by the fire. Exact same room, all the colours, light and materials intact. Keep all structural lines and outlines and both black bands precisely. Second image for scale only, third for texture only. No writing, landscape 3:2.
```

## [s3.png](source/s3.png)

[Check against boxes](checks/check-s3.png) · Rejected. The wall still shows pale rectangles. The hatch lid is much too wide and a new door occupies the barrel space.

Inputs in order — [box-s3.png](layout/box-s3.png), [m3-v3.png](../round4/source/m3-v3.png), [m2-v3.png](../round4/source/m2-v3.png).

```text
This is a constrained recolour of the FIRST image. Draw on that exact image preserving all its rectangle sizes and clearances. Use the SECOND reference for rich hand-painted stone, surface wear, expressive little ink-outlined people and light. The LAST is a loose example for identifying objects and local colours ONLY, completely disregard the scale in it. The FIRST picture is the absolute source of truth. Keep outer dark framing bands 80px top and bottom. Retain thick straight 72px bands exactly including all flat floors & walls, texture with chipped dark stone. No perspective view of the top of floors. The open rooms are EXACTLY the two rectangular light grey areas, both 324 pixels high. Feet at y=476 and y=872. No change to the ladder whatsoever except wood grain. The black opening is an open hatch, same width as ladder; never add a lid. The two pale placeholders are tiny people, replace them with characters painted into the room. Very important: fit the ENTIRE PEOPLE INSIDE the two corresponding pale rectangles from head to toe. No white or outlines around them, just more background. Never enlarge a person to show detail. Scale matters most. Small props, spacious interiors, rough lively brush strokes, quiet areas and vivid colour. NO labels, letters or diagram. 3:2 straight side-on. Fungus cellar. Rich blackberry stone walls, shallow archwork. One small cask, shelf with little vials, herb bundles, a basket and mushroom clump upstairs. One lean herbalist with an open ledger in the upper pale box. Below, spear rack, ladder, ONE stern short guard in the lower pale rectangle, funny small pink mushroom sprouting from his helmet as he glares up at it. He has a hatchet. One shaded hanging lantern casts amber light on his face. Table, mortar, low stools, copper still, boots right. Above the table and still a magnificent crimson mushroom with luminous yellow-green gills against the rear wall. Keep the ladder exactly centred at x430.
```

## [s3-v10.png](source/s3-v10.png)

[Check against boxes](checks/check-s3-v10.png) · Kept. Feet together inside the guide, helmet on the line, barrel clear of the landing. His mushroom, axe and the reader’s bun extend beyond the body boxes. The lamp and fan of fungus have moved right.

Inputs in order — [s3-v6.png](source/s3-v6.png), [s3-v9.png](source/s3-v9.png), [box-key-s3.png](layout/box-key-s3.png), [m3-v3.png](../round4/source/m3-v3.png).

```text
First picture exactly, only turn the little guard on the lower floor to face the viewer, standing at attention with boots TOGETHER. His helmet stays right where it already is in the FIRST picture, at the same height. Keep the pink mushroom exactly where it already is. Put his nose and belt buckle and the gap between his feet directly below this little mushroom. Chest and boots face front, heels tightly TOGETHER. Short axe held neatly across him, eyes glance upwards. The second image shows the desired front view of the same guard but feet must be together as he stands at attention. Match everything in first painting very closely. The third image sets scale, last image is surface reference only. Preserve entire painting including all exact colours, floor heights, the same wooden ladder, the bright cask and reader, placement and margins. No text. Landscape 3:2.
```

## [s3-v2.png](source/s3-v2.png)

[Check against boxes](checks/check-s3-v2.png) · Rejected. Good barrel and landing. The upper floor is high, the ladder is too long and a spare stone hangs beside the lamp.

Inputs in order — [box-key-s3.png](layout/box-key-s3.png), [m3-v3.png](../round4/source/m3-v3.png), [m2-v3.png](../round4/source/m2-v3.png).

```text
Repaint the first image at high fidelity. Strictly trace it, only surface and colour change. Keep the exact size and position of each single masonry block, both standing people, open hatch with no lid, and straight ladder including every rung. Both rows of stone floor blocks stay as thick and wide as they are. Absolutely flat side view without visible depth to a floor. The two men stand on the white lines as drawn and fit exactly within their little silhouettes. Replace all grey boxes with coloured objects at the same positions. The second reference is for the painting hand ONLY: warm glints on chipped edges, grained wood, worn metal, specific cloth folds, dark soft brush marks on the wall, small cartoon faces, textured and colourful with quiet shadows. Use the hues, items and activity below. No lettering. Keep the entire first picture in frame including both black bands. Blackberry purple fungus cellar. Overhead: barrel on stand, landing, lean herbalist reading a ledger, bottle shelf, dried herbs and mushroom basket. Below: rack of spears, ladder, one small threatening guard with a hatchet glancing up at the tiny pink mushroom sprouting from his helmet, warm brass lamp, mortar and pestle on low table with stools, copper still and old boots. Giant crimson bracket mushroom with luminous chartreuse gills above still, a clear amber pool of light at the guard. Ignore geometry in last painting, it suggests mood and props only.
```

## [s3-v3.png](source/s3-v3.png)

[Check against boxes](checks/check-s3-v3.png) · Rejected. The second tracing copied the high divider and extra hanging stone, extending the shaft again.

Inputs in order — [box-key-s3.png](layout/box-key-s3.png), [s3-v2.png](source/s3-v2.png), [m3-v3.png](../round4/source/m3-v3.png).

```text
The FIRST reference is a perfect blueprint. Replace all the pixels with new painted surfaces without budging the geometry. You must trace every brick, preserve the exact size, count and y position of ladder rungs, wall joints and the white lines at the feet of the two men. CRUCIAL: the row of blocks making the central floor is dead centre, exactly bisected by the horizontal midline, same height as the top and bottom rows of blocks. Each horizontal course is separated by precisely 324 pixels of clear height. Each side wall consists of five upright stones. The floors and figures above and below are exactly the size of those in the first image, never enlarge them. The SECOND illustration shows how to paint these shapes. Match its textured brushwork and palette. Take only chipped surfaces, light quality, line and rich shadows from the THIRD. No text, diagrams, change of scale, extra objects or cropping. Keep black strips. Blackberry purple fungus cellar. Overhead: barrel on stand, landing, lean herbalist reading a ledger, bottle shelf, dried herbs and mushroom basket. Below: rack of spears, ladder, one small threatening guard with a hatchet glancing up at the tiny pink mushroom sprouting from his helmet, warm brass lamp, mortar and pestle on low table with stools, copper still and old boots. Giant crimson bracket mushroom with luminous chartreuse gills above still, a clear amber pool of light at the guard.
```

## [s3-v4.png](source/s3-v4.png)

[Check against boxes](checks/check-s3-v4.png) · Rejected. The beam got back to the centre, but a barrel sits right on top of the hatch. The guard is also large.

Inputs in order — [box-key-s3.png](layout/box-key-s3.png), [m3-v3.png](../round4/source/m3-v3.png), [box-s3.png](layout/box-s3.png).

```text
Retexture only. The first picture is a grey cutaway. Keep its exact shape, size and structure. Preserve every single brick, rung and black band precisely. The two small block people retain their exact head and shoe positions. Keep the upper floor beam strictly CENTRED vertically in the picture, midway point of the whole picture crossing through the middle of these bricks. Two IDENTICAL rooms 324 pixels high. The dark rectangle is an OPEN hatch with no lid. Paint colour and light directly onto this layout. Second picture for colour, surface brushwork and line ONLY. Do not use any of its proportions or composition. Rich materials and colours like it. No words or lines. No railing. No extra objects. No spare characters. Blackberry purple fungus cellar. Overhead: barrel on stand, landing, lean herbalist reading a ledger, bottle shelf, dried herbs and mushroom basket. Below: rack of spears, ladder, one small threatening guard with a hatchet glancing up at the tiny pink mushroom sprouting from his helmet, warm brass lamp, mortar and pestle on low table with stools, copper still and old boots. Giant crimson bracket mushroom with luminous chartreuse gills above still, a clear amber pool of light at the guard. Third picture is the same ground plan as the first to confirm the sizes. Both figures are standing adults exactly head-to-foot the height of the lightest rectangles there, unbroken back wall behind them. Use the first picture for layout.
```

## [s3-v5.png](source/s3-v5.png)

[Check against boxes](checks/check-s3-v5.png) · Rejected. The barrel is clear and the guard is the right height. His body is a quarter of a body width too far left.

Inputs in order — [s3-v4.png](source/s3-v4.png), [box-key-s3.png](layout/box-key-s3.png), [m3-v3.png](../round4/source/m3-v3.png).

```text
Follow the FIRST painting precisely. Only dimensional corrections as below. Use the SECOND image as a strict tracing for all edges, beams, boxes, ladder and both silhouettes. The last image is a surface reference only. Keep the full 1536x1024 canvas and all colours and materials, absolutely no writing or diagrams. The cask is blocking the exit! Completely REMOVE the blue door with its lantern above and move that entire brown barrel, stand included, LEFT into the exact place formerly occupied by the blue door. Leave the entire landing over that ladder and to the right of the barrel EMPTY. Keep the open hatch, the perfectly straight vertical ladder centred on it and the entire upper room otherwise identical. Thicken the bottom course of stone upwards 12 pixels, raise that bottom floor and everything standing on it by that amount. Adjust that guard: shift him a hair right, downsize him by 10 percent, his helmet top should be level with the top of the axe. Keep his funny pink mushroom and the other little details. No extraneous hanging block beside the lamp.
```

## [s3-v6.png](source/s3-v6.png)

[Check against boxes](checks/check-s3-v6.png) · Rejected. About 20 px right of centre. One boot crosses the right edge and crowds the table.

Inputs in order — [s3-v5.png](source/s3-v5.png), [box-key-s3.png](layout/box-key-s3.png), [m3-v3.png](../round4/source/m3-v3.png).

```text
Change ONLY the position of the guard holding the axe on the lower floor of the FIRST painting. Move him one half of his head width to the right, towards the mortar and pestle, centred at x667 like the second guide, so he is standing under the leftmost end of the pool of warm light. Keep his axe, tiny pink mushroom sprouting out of the helmet, height, expression, the hatchet position relative to his own body and the shadows the same. Keep the exact same floors and ladder and all other objects exactly where they are including the barrel at far left on the top storey. Third image for surface feel only. Same brushwork and textured detail as first. 3:2 landscape, no text.
```

## [s3-v7.png](source/s3-v7.png)

[Check against boxes](checks/check-s3-v7.png) · Rejected. The guard moved back too far to the left. His left boot is well outside the guide.

Inputs in order — [s3-v6.png](source/s3-v6.png), [s3-v5.png](source/s3-v5.png), [box-key-s3.png](layout/box-key-s3.png), [m3-v3.png](../round4/source/m3-v3.png).

```text
Make an almost invisible adjustment in the FIRST illustration: centre the little axe guard downstairs exactly halfway between his positions in the first and second images. Shift him 20 pixels left, exactly one boot width over, and his toes should be just alongside the centre line of the herbalist overhead. Keep his stance and size. His beard, tiny pink helmet mushroom, and boots stay as in the first. All else the same as the FIRST painting, no other changes. The blockout in the third picture shows his position, mood and surface reference last. Keep every edge of the floors and ladder. Same full frame and proportions. No lettering.
```

## [s3-v8.png](source/s3-v8.png)

[Check against boxes](checks/check-s3-v8.png) · Rejected. Similar overshoot. The guard is roughly a third of a body width left of centre.

Inputs in order — [s3-v6.png](source/s3-v6.png), [box-key-s3.png](layout/box-key-s3.png), [m3-v3.png](../round4/source/m3-v3.png).

```text
First picture as is. The bearded guard with the tiny mushroom sprouting from his helmet should stand only a tiny nudge, 18 pixels, more to the left. Line up his RIGHTMOST BOOT directly under the centre of the woman above him. His left boot should be a little to the left of hers. Move his whole body as one. The gap between him and the table will be a tiny bit wider. Keep the identical size and look, pink helmet mushroom, axe, bright light, all other objects and positions and structures identical. Second image is for alignment and last is brushwork reference, keep all the textures and colours in the first. No words, full 3:2 painting.
```

## [s3-v9.png](source/s3-v9.png)

[Check against boxes](checks/check-s3-v9.png) · Rejected. The front view makes the sprout very clear, but the wide stance puts a whole boot outside the box.

Inputs in order — [s3-v6.png](source/s3-v6.png), [check-s3-v6.png](checks/check-s3-v6.png), [box-key-s3.png](layout/box-key-s3.png), [m3-v3.png](../round4/source/m3-v3.png).

```text
Keep the first painting exactly. Only change the stance of the man in armour. He should stand squarely facing us, hips square to viewer, both boots planted INSIDE the lower yellow frame in the second guide, one foot to either side of the centre of this frame. Widen his stance toward the ladder with his leftmost boot, tuck his right boot in a fraction. Shift his centre of gravity along with it just a hair to the left. Torso and helmet centred on the tiny pink mushroom on his helmet. His eyes still glance up toward it. Same axe held diagonally across him. Leave his scale alone. Same little pool of amber behind him. All other aspects of first picture identical. The guide edges are strictly invisible in final output. Third picture exact block-out for positions, fourth the surface reference. Keep first image colour and light. Landscape 3:2 full picture, no lettering or visible boxes.
```

## [s4.png](source/s4.png)

[Check against boxes](checks/check-s4.png) · Rejected. The landing is blocked by a railing post. The ladder moved left and the upper trader is short.

Inputs in order — [box-s4.png](layout/box-s4.png), [m3-v3.png](../round4/source/m3-v3.png), [m4-v3.png](../round4/source/m4-v3.png).

```text
Colour in the FIRST image only. Preserve the block drawing exactly, including blank outer bands, left, right, top and bottom. It will be overlaid on the original at exactly this size. No camera change. Landscape 1536x1024 side view, two long rectangular underground forge interiors with equal headroom, divided by the heavy stone beam. The beam begins at y476, ends at y548 and has a gap dead over the ladder. Bottom walking surface y872. The ladder is already drawn at the correct scale and location. Turn it into wood in place. The references after the first are only for colour, surface detail, character and drawing manner. Their room sizes are wrong. Paint over every shape and turn it into a prop of exactly that size. The two bright placeholders become small cartoon people fully integrated against the same continuous dark painted wall as the furniture. No trace of white blocks or diagrams.
 A bustling cave market hall, indigo stone, cherry red and teal cloth with stitched edges, bright pools of amber light from hanging lanterns in deep blue shadow, worn floor beams. Across the top, bolts of cloth, a single thin shopkeeper holding an abacus, three vibrant rugs on the wall beneath tiny coloured bulbs, open landing, spice stall with hanging chillies. Downstairs on the left, scarlet canopy and a warm round lantern over the potion stand, in the second pale rectangle one grumpy tiny guard holding a small potion up to the light, a comical frog perched on his helmet. On the right, baskets of fruit and rolled carpet. Keep the ladder exactly centred at x966. Keep the two figures small. The lower one is less than a fifth of the image height, only waist high relative to the ladder.
```

## [s4-v2.png](source/s4-v2.png)

[Check against boxes](checks/check-s4-v2.png) · Rejected. The table sits on the hatch and a spear rack replaces the potion stall. The guard is much too far left.

Inputs in order — [box-key-s4.png](layout/box-key-s4.png), [m3-v3.png](../round4/source/m3-v3.png), [m4-v3.png](../round4/source/m4-v3.png).

```text
Repaint the first image at high fidelity. Strictly trace it, only surface and colour change. Keep the exact size and position of each single masonry block, both standing people, open hatch with no lid, and straight ladder including every rung. Both rows of stone floor blocks stay as thick and wide as they are. Absolutely flat side view without visible depth to a floor. The two men stand on the white lines as drawn and fit exactly within their little silhouettes. Replace all grey boxes with coloured objects at the same positions. The second reference is for the painting hand ONLY: warm glints on chipped edges, grained wood, worn metal, specific cloth folds, dark soft brush marks on the wall, small cartoon faces, textured and colourful with quiet shadows. Use the hues, items and activity below. No lettering. Keep the entire first picture in frame including both black bands. Rich cave market in indigo stone. Upstairs: bolts of silk, lean trader with abacus, three woven wall rugs, tiny jewel lamps overhead, open landing, stall with peppers and spices. Downstairs: scarlet canopy, one bright round orange lantern over a table with jewel-bright potions, a short stern helmeted guard inspecting a vial with a tiny bright green frog perched on his helmet, ladder, baskets of apples and saffron and rolled rug. Ignore geometry in last painting, it suggests mood and props only.
```

## [s4-v3.png](source/s4-v3.png)

[Check against boxes](checks/check-s4-v3.png) · Rejected. A rail post still stands on the opening. The landing stays too far left and there is a spare mess table.

Inputs in order — [box-key-s4.png](layout/box-key-s4.png), [s4.png](source/s4.png), [m3-v3.png](../round4/source/m3-v3.png).

```text
The FIRST reference is a perfect blueprint. Replace all the pixels with new painted surfaces without budging the geometry. You must trace every brick, preserve the exact size, count and y position of ladder rungs, wall joints and the white lines at the feet of the two men. CRUCIAL: the row of blocks making the central floor is dead centre, exactly bisected by the horizontal midline, same height as the top and bottom rows of blocks. Each horizontal course is separated by precisely 324 pixels of clear height. Each side wall consists of five upright stones. The floors and figures above and below are exactly the size of those in the first image, never enlarge them. The SECOND illustration shows how to paint these shapes. Match its textured brushwork and palette. Take only chipped surfaces, light quality, line and rich shadows from the THIRD. No text, diagrams, change of scale, extra objects or cropping. Keep black strips. Rich cave market in indigo stone. Upstairs: bolts of silk, lean trader with abacus, three woven wall rugs, tiny jewel lamps overhead, open landing, stall with peppers and spices. Downstairs: scarlet canopy, one bright round orange lantern over a table with jewel-bright potions, a short stern helmeted guard inspecting a vial with a tiny bright green frog perched on his helmet, ladder, baskets of apples and saffron and rolled rug.
```

## [s4-v4.png](source/s4-v4.png)

[Check against boxes](checks/check-s4-v4.png) · Rejected. The first good match on all floor edges but the lower guard stands to the left, potions and lamp have shifted to the right and the stall is selling apples instead.

Inputs in order — [box-key-s4.png](layout/box-key-s4.png), [m3-v3.png](../round4/source/m3-v3.png), [box-s4.png](layout/box-s4.png).

```text
Retexture only. The first picture is a grey cutaway. Keep its exact shape, size and structure. Preserve every single brick, rung and black band precisely. The two small block people retain their exact head and shoe positions. Keep the upper floor beam strictly CENTRED vertically in the picture, midway point of the whole picture crossing through the middle of these bricks. Two IDENTICAL rooms 324 pixels high. The dark rectangle is an OPEN hatch with no lid. Paint colour and light directly onto this layout. Second picture for colour, surface brushwork and line ONLY. Do not use any of its proportions or composition. Rich materials and colours like it. No words or lines. No railing. No extra objects. No spare characters. Rich cave market in indigo stone. Upstairs: bolts of silk, lean trader with abacus, three woven wall rugs, tiny jewel lamps overhead, open landing, stall with peppers and spices. Downstairs: scarlet canopy, one bright round orange lantern over a table with jewel-bright potions, a short stern helmeted guard inspecting a vial with a tiny bright green frog perched on his helmet, ladder, baskets of apples and saffron and rolled rug. Third picture is the same ground plan as the first to confirm the sizes. Both figures are standing adults exactly head-to-foot the height of the lightest rectangles there, unbroken back wall behind them. Use the first picture for layout.
```

## [s4-v5.png](source/s4-v5.png)

[Check against boxes](checks/check-s4-v5.png) · Rejected. Stall and guard back in place, but the frog vanished.

Inputs in order — [s4-v4.png](source/s4-v4.png), [box-key-s4.png](layout/box-key-s4.png), [m3-v3.png](../round4/source/m3-v3.png).

```text
Follow the FIRST painting precisely. Only dimensional corrections as below. Use the SECOND image as a strict tracing for all edges, beams, boxes, ladder and both silhouettes. The last image is a surface reference only. Keep the full 1536x1024 canvas and all colours and materials, absolutely no writing or diagrams. ONLY change the contents of the bottom room to match the layout of objects in the second picture. On the lower left, directly under that canopy, put the small table of potion bottles in place of the left fruit baskets. Put the orange lantern over the potion bottles, hanging in place of the protruding grey rectangular stone amid the gorgeous red drapes. Shift the guard with a tiny frog on his helmet a little right, still inspecting his vial, to stand a step to the right of the new potions table nearer the middle, his body centred at x578 just under 192 pixels tall without the frog. Leave open floor between him and the ladder. Move the rolled rug to the bottom right next to the remaining fruit baskets. Keep all else from picture 1, same perfect ladder, hatch, wall sizes, room heights, same trader holding an abacus above him and all three hanging rugs.
```

## [s4-v6.png](source/s4-v6.png)

[Check against boxes](checks/check-s4-v6.png) · Kept. Clear landing, both sets of feet in their frames, the turban and helmet within a few pixels of the top. The frog came back. The lantern moved left and the coloured lamps spread out across the ceiling.

Inputs in order — [s4-v5.png](source/s4-v5.png), [box-key-s4.png](layout/box-key-s4.png), [m3-v3.png](../round4/source/m3-v3.png), [s4-v4.png](source/s4-v4.png).

```text
Make one TINY addition to the FIRST painting, and keep everything else identical. Perch a single little bright green frog looking at the potion on top of the potion-inspecting guard's metal helmet, as in the last reference image. Same guard looking at his vial. DO NOT move this guard or change any part of him except to add that frog on his helmet. Do not move anything else. Second and third are references for scale and surfaces only. Maintain the first painting's exact beautiful colours, light, shapes, body sizes, stone structure, floor and ladder positions and empty space either side of the landing. Keep the full 3:2 image, no text.
```

## [t1.png](source/t1.png)

Rejected. At roughly 320 px the veteran towers over the guard and crowds the lamp.

Inputs in order — [s1-v7.png](source/s1-v7.png), [p1.png](source/p1.png), [p2.png](source/p2.png), [p3.png](source/p3.png).

```text
Edit the FIRST painting. Keep the entire side-on cutaway at exactly this size and position. Remove the clerk with the scroll on the upper floor, leaving only the dark wall visible in his place. Keep the armoured guard downstairs poking at the socks. Add exactly one person DOWNSTAIRS under the existing lamp, in front of the mess table, boots on the SAME floor line as the guard, standing a little left of the lamp centre. He is the lanky older man with the weary sardonic face, from the top left pose of the SECOND reference, drawn about 234 pixels tall or about 1.25 times the height of the short guard. He looks towards the guard and the dripping socks, a tired wry half smile. Keep him instantly legible by a crisp dark ink contour, warm reflected amber light on the long face, shoulders and flapping lapel and a grounded shadow. Same dark tousled hair with thin grey streak, long hooked nose, sunken eyes, gaunt stubble, slouched skinny build and bony shins. Bare neck, NO SCARF or neckwear. Hands buried in the pockets of his long dusty mauve coat, olive waistcoat, rolled straw coloured trousers and old brown lace up shoes. Exactly as reference two, with face from the third and clothes from the first figure only in the last image. Two people in the entire scene. No other changes. No symbols or text. Keep full frame 1536x1024.
```

## [t1-v2.png](source/t1-v2.png)

Rejected. Still about 270 px tall against a 234 px body guide. His feet sit below the guard’s.

Inputs in order — [t1.png](source/t1.png), [s1-v7.png](source/s1-v7.png), [p1.png](source/p1.png).

```text
Fix scale in the FIRST painting. The man in the mauve coat is much too big. Scale him DOWN to 73 percent of his current height. His head must come just up to the lower lip of the hanging lamp, his toes line up with the toes of the guard. His height equals the clerk in the second picture. Put him 100 pixels more to the right in front of the table under the warm glow, crisply inked, warm light on his face. His signature stooped pose, bare neck, hair, streak, tired half smile and lovely brushwork as they are. Leave only him and the exact same short guard with his long spear poking the socks. Keep all room contents, ladder, hatch, eye level, framing, drawing quality, 3:2 format of image one. No other changes, no scarf, no text.
```

## [t1-v3.png](source/t1-v3.png)

Kept. About 230 px from hair to boots. The veteran has a clean outline against the blue wall and picks up orange light along his face. His feet still sit a few pixels below the guard’s.

Inputs in order — [t1-v2.png](source/t1-v2.png).

```text
Repaint this exact scene. One small change. Make the man in the long mauve coat a little smaller, 15 percent smaller. He is to be very slightly taller than the man holding a spear. The TOP of his hair should now be just above the height of the top plank of the little cupboard just behind him. Put the soles of his brown shoes at precisely the level of the soles of the guard's shoes. Same expression, same pose and shaggy hair with silver streak, hands in pockets, warm reflected light on jaw, same crisp outline and bare neck. Everything else unchanged. Preserve all of the texture of this picture, no alterations to the framing, light or the architecture. Same landscape 3:2. No lettering.
```

## [t2.png](source/t2.png)

Rejected. The lamp is ordinary but the walker is about 113 px tall, more than twice the target.

Inputs in order — [i3-v5.png](../round3/source/i3-v5.png), [p1.png](source/p1.png), [p3.png](source/p3.png), [m3-v3.png](../round4/source/m3-v3.png).

```text
Edit the FIRST wide painted view of three stacked stone storeys. Keep its very distant orthographic side view, original layout, scale, narrow ladders, guard positions, and tiny objects. Make just these changes. Replace the top-right running figure, removing her red scarf and every bit of the diagonal light beam completely. In that spot place the tired stooped adult man from the second picture, walking to the right, hands in his pockets, a bent long nose and stubbled jaw, dark tousled hair with one small grey streak, slim legs, bare neck, long dusty mauve coat flying behind him, olive shirt, tawny cropped pants and brown shoes like the first figure in the third image. NO scarf, no trail, no headgear, absolutely no red or blue cloth on him. Keep him as tiny as that original figure: just 50 pixels high in the 1024 high image. Keep him outlined in ink. Directly above him hangs a very ordinary small brass pendant lamp on a chain, just like the one above the dining table. Soft local amber light on the wall, his face and the floor beneath. Other working lamps elsewhere too, comparable brightness. No spotlight, no light shaft, no vignette around him, no window, arrow or marker. Keep four other tiny helmeted guards elsewhere. Add the material-specific brushwork of the last image to these distant walls, chipped edges and wood, leave clear blue shadow. Do not zoom or crop. Three storeys all in view. No text, borders or interface. 3:2 landscape.
```

## [t2-v2.png](source/t2-v2.png)

Rejected. He is down to about 66 px, still too large and a step left of the lamp.

Inputs in order — [t2.png](source/t2.png), [i3-v5.png](../round3/source/i3-v5.png).

```text
One very precise correction to the FIRST painting: halve the size of the walking man in the mauve coat at the upper right. KEEP HIS FEET anchored on the same lit floor in the same spot and shrink all of him to the height of a guard on the middle storey, the SAME TINY HEIGHT as the little running person in the second reference. His head must be level with the bronze bust's plinth, lower than all the ornaments. He must be shorter than the gap between the two nearest railing posts is wide, tiny enough to step through the gap. Keep his narrow stooped outline, grey hair streak, long coat and skinny legs, no scarf. Keep absolutely everything else from image one untouched. Same soft hanging lamp, other guards, walls, light and colours exactly as is. NO light beam, no new elements, full uncropped 3:2 painting.
```

## [t2-v3.png](source/t2-v3.png)

Rejected. He moved under the lamp but stayed about 65 px tall. Useful as the larger size reference.

Inputs in order — [t2-v2.png](source/t2-v2.png).

```text
One extremely small adjustment to this identical picture. The little walking man at the upper right is a little too tall. Reduce him to three quarters his current size and move him 40 pixels to the right, centred directly under the same little hanging lamp with the soles of his shoes on the same lit floor. Make him 51 pixels tall, matching the guard at top left. His hair should reach only to the bottom of the stone bust's plinth. Keep his long mauve coat, long nose, dark messy hair with one grey streak, hunched forward stride and bare throat. Keep all other pixels identical. Soft ordinary lamp just like now. No added marks or writing. Full original view, 1536 by 1024.
```

## [t2-v4.png](source/t2-v4.png)

Rejected. Changing back to the original scene as first reference did little to reduce his height. He is still around 65 px tall.

Inputs in order — [i3-v5.png](../round3/source/i3-v5.png), [t2-v3.png](source/t2-v3.png).

```text
Reproduce the FIRST painting with a tiny costume change. Keep the first image exactly including the size of every single character, and the absolute top of the head and bottom of the shoes of that tiny red-scarfed figure. In its place is the very same walking man from the upper right of the SECOND picture in mauve coat, stooped, tousled dark hair with a touch of silver, scarf removed, only as tall as the figure in the FIRST painting. His hair no higher than the middle of the top rail next to him, boots at floor level. NO red scarf, NO beam of light. Remove that diagonal beam entirely and instead put the same small ordinary hanging lamp and soft local amber glow above him as in the second painting. Stone masonry and style of second. Keep everything else the same in this view of three stacked galleries. Preserve exact original scale, resolution and 3:2 framing, no type.
```

## [t2-v5.png](source/t2-v5.png)

Rejected. Smoother walls than the new hall, a hint of a hood behind him, still a little over 60 px.

Inputs in order — [i3-v5.png](../round3/source/i3-v5.png).

```text
Please change only the upper right corner of this exact picture. Take off the tiny red-scarved character's scarf. Keep their height EXACTLY. Paint over them within their tiny footprint as an even smaller stooped, lanky man walking to the right with a long nose, dark wavy hair with one silver streak, slight stubble and bare neck, hands in pockets of a rosy mauve long tattered coat, tan pants, brown shoes. He is the height of the small guard at far left. He is smaller than the pedestal with the shell. Give him a forward lean and a crisp outline. Remove the entire cone of light above him and continue the stone wall, adding one regular little brass lamp on a chain at the same level as the top left lamp, identical, casting the same soft warm glow on the man and ground. Absolutely no spotlight or beam or scarf. Otherwise all details stay the same, full uncropped painted 3:2 view, no lettering.
```

## [t2-v6.png](source/t2-v6.png)

Rejected. Now too small at roughly 38 px. His dark hair merges with the wall.

Inputs in order — [t2-v3.png](source/t2-v3.png).

```text
Change exactly one thing: replace the lone mauve-coated walking man up at the right by a tiny miniature of himself, about two thirds his present height so his whole body is smaller than the statue plinths. His hair must be LOWER than the tops of the handrails with his feet still planted on the stone in the same pool of ordinary lamplight. Same lean stooped profile, bare neck, same clothes, long nose and walking pose, even smaller, an almost microscopic detail. All the rest exactly as in this reference, do not zoom in. No text, no markings, no scarf, same 3:2 painting.
```

## [t2-v7.png](source/t2-v7.png)

Kept. About 51 px from hair to boots, in an open span between rails. He has a narrow sloping outline in the same kind of amber light as the other bays.

Inputs in order — [t2-v6.png](source/t2-v6.png), [t2-v3.png](source/t2-v3.png).

```text
Reproduce the first picture. Only change is the tiny hunched man in the upper right. He is too small in the first picture and a little too tall in the second. Make him exactly halfway in between his two heights, so his crown sits 12 pixels ABOVE the horizontal handrail. His shoes stay in place. Make him that tiny tired figure with windswept silver-streaked dark hair, warm mauve coat and straw trousers. He's walking under the same ordinary warm hanging brass lamp, no scarf. Keep all the distant guards, the structure, placement, light, painterly shadows, stone textures, edges, whole field of view and everything else exactly like supplied. No text or indicators. Landscape 3:2.
```

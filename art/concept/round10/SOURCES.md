# ART.C1 round 10 • Sources and build record

[Comparison sheet](pick-kit2.png) · [Screen size](checks/preview.png) · [Brief and results](../../../docs/stages/ART.C1/ROUND-10.md#results) · [Kit](kit.json)

## Origin and limits

I merged the planner’s 1b5cc6c and carried forward the approved kit, six sheets and scripts at fc1ae51. That commit includes the placement, opening, owner, group, stack and architecture definitions before any new image generation. The final dimensions reflect the assembly checks. The six new images are in 901e1ef.

Six calls to the built-in `image_gen.imagegen`, one per sheet. Each used the five listed reference images through `referenced_image_paths` and `transparent_background: false`. All six are unchanged 1536 × 1024 PNGs. No retries or rejected whole generations. No room generation, repaint, hand retouching, new cast, filter for detail targets or extra generation for the barracks. I checked both sets of six PNGs by hash against their originals.

## Existing work used

- The [round 9 sources](../round9/SOURCES.md) document [timber](source/timber.png), [reveals](source/reveals.png), [irons](source/irons.png), [returns9](source/returns9.png), [repairs9](source/repairs9.png) and [returnsill](source/returnsill.png). The original AB1 and AB2 are comparison images only.
- [The stone hall](../round4/source/m3-v3.png) and [W1](../round6/source/w1.png) set the finish. [W2](../round6/source/w2-v3.png) also supplies the bunk, pennant, chest and weapon stand. [V1](../round6/source/v1.png) and [V2](../round6/source/v2.png) supply all occupants. [Tenants](../round8/source/tenants.png) supplies the laundry, bedding, kettle and tied cargo.
- [Hall cut](../round6/layout/plan-x2.png) and [barracks cut](../round6/layout/plan-x1.png). [layout.mjs](layout.mjs) reads the original lines, spaces, sizes and solids from [provingFloor.ts](../../../src/sim/provingFloor.ts), blob `40d23c336a832cb260c10fa6e1b71439ef2d86a2`. It retains the bottom hatch in the margin of the second cut.
- The proposed floating arched view is gone. A single barred passage meets a threshold behind the stair. The smaller window in AC2 still gets the far view. The small unlit niches have visible, solid masonry backs.

## New sheets and complete prompts

### 1. [courses](source/courses.png)

Kept all four treatments. The damp and scorched fields give a location to wear. The individual stone joints are more regular than I wanted. The old quiet pieces still serve as patches, away from the meal and bed.

References in input order

1. [m3-v3](../round4/source/m3-v3.png)
2. [w1](../round6/source/w1.png)
3. [w2-v3](../round6/source/w2-v3.png)
4. [timber](source/timber.png)
5. [reveals](source/reveals.png)

```text
Create ONE new 3:2 landscape sheet of separated modular cutouts for the very same painted cutaway world. First image sets the hand, the next two the object drawing and presentation. The last references are the existing kit. Match that specific drawing with confident irregular dark contour, chamfered chipped blue slate, violet in the shadows, dark oak with a few amber wear marks, dense iron, restrained highlights, opaque angular brush shapes, lived-in repairs. Orthographic straight-on elevation. Flat even neutral studio light for later lighting. Entire silhouettes separated on solid neutral medium gray #808080, same flat gray in holes, no cast shadows on gray, no ground line, no stands. No lettering or labels, no people, no new decorative motif, no gilt. Four BIG horizontal rectangular samples, in a strict 2 by 2 layout with a small gutter. Each is a flat wall tile seen head on right to its rectangular cut edges. Draw the back wall with the decisive ink and local detail of the front timber in reference four. The last reference is too soft and plain, so increase joint definition, edge facets and stroke variety. Each tile exactly five level courses of bonded blocks, three to five long pieces per course, varying lengths staggered, dark ink in mortar joints. Broad low-contrast cool blue-grey faces and deep blue lower bevels. ONE clean dry dressed stone with narrow worn warm edges. TWO old masonry with patches of warm faded limewash occluding some joints, one iron butterfly repair. THREE dark damp course, subdued blue mineral bloom collecting in joints down one side, quiet broad midtones. FOUR stone with a tapered upward stain of old soot above a missing lamp and warm baked ochre residue. Same block size. No arches, columns, timbers, lights, props or holes. No speckle or overall scratches. These should fit together in a single room.
```

### 2. [vaults](source/vaults.png)

Kept the separate rib, shaft, plinth, solid-backed niche and socket. The shaft repeats in sections on the high wall. The widest ribs lose some of the arch stones’ taper when flattened to the available rise.

References in input order

1. [m3-v3](../round4/source/m3-v3.png)
2. [w1](../round6/source/w1.png)
3. [w2-v3](../round6/source/w2-v3.png)
4. [timber](source/timber.png)
5. [returnsill](source/returnsill.png)

```text
Create ONE new 3:2 landscape sheet of separated modular cutouts for the very same painted cutaway world. First image sets the hand, the next two the object drawing and presentation. The last references are the existing kit. Match that specific drawing with confident irregular dark contour, chamfered chipped blue slate, violet in the shadows, dark oak with a few amber wear marks, dense iron, restrained highlights, opaque angular brush shapes, lived-in repairs. Orthographic straight-on elevation. Flat even neutral studio light for later lighting. Entire silhouettes separated on solid neutral medium gray #808080, same flat gray in holes, no cast shadows on gray, no ground line, no stands. No lettering or labels, no people, no new decorative motif, no gilt. Sheet of separate architectural COMPONENTS in blue slate stone, all edges fully drawn. Across top LEFT two thirds of canvas: one freestanding semicircular arch RIB ONLY, the upper curved rainbow band of jointed stone voussoirs with one simple chipped keystone. Both spring ends horizontal and level. No legs, no side supports, no sill, gray through it. Far right edge: one tall lean vertical shaft of big blue blocks, simple dark bedding joints at uneven intervals, flat rectangular foot and an expanded square capital at the top. No base. The shaft spans almost the full height of the sheet. Lower left: a broad stepped stone plinth with a bevel and flat top on which a shaft could stand. Lower middle: one very dark deep recessed BLIND wall niche, stone frame, arched top and solid back of dark masonry with deep interior shadow and short inset lip, no sky or light. Lower right: one separate square socket of dark masonry around the square end grain of a mortised dark oak beam, iron cramp and two pins. Gap between every item. Restrained wear, crisp, no ornament or faces.
```

### 3. [forgings](source/forgings.png)

Kept the three different knees, two ceiling plates, timber, worn and repaired chains. Five suspension points in AC1 use a mix of these and the original fittings. A repeat is still visible at the ends.

References in input order

1. [m3-v3](../round4/source/m3-v3.png)
2. [w1](../round6/source/w1.png)
3. [w2-v3](../round6/source/w2-v3.png)
4. [timber](source/timber.png)
5. [irons](source/irons.png)

```text
Create ONE new 3:2 landscape sheet of separated modular cutouts for the very same painted cutaway world. First image sets the hand, the next two the object drawing and presentation. The last references are the existing kit. Match that specific drawing with confident irregular dark contour, chamfered chipped blue slate, violet in the shadows, dark oak with a few amber wear marks, dense iron, restrained highlights, opaque angular brush shapes, lived-in repairs. Orthographic straight-on elevation. Flat even neutral studio light for later lighting. Entire silhouettes separated on solid neutral medium gray #808080, same flat gray in holes, no cast shadows on gray, no ground line, no stands. No lettering or labels, no people, no new decorative motif, no gilt. New family of working supports. Three entirely different knee brackets across the upper left two thirds, wide level top, each stands out from a backplate on the LEFT, viewed in side elevation. First a compact solid blue stone corbel with a shallow concave underside, second a slender curved blacksmith's wrought iron strap brace with a tidy mended split and bolts, third a dark oak wedge with a diagonal scarf joint bound by two iron staples. Across the lower left: two different ceiling plates with a large integral eye projecting BELOW each, one a bolted hammered iron rectangle, one weathered pegged timber block with iron hoop. Below those a long flat timber lintel with pegged joints and one broad wall plate with a rectangular beam socket. Along rightmost third THREE isolated long thin vertical iron chains, full height, rings at top and bottom. Each one different. Old pitted dark oval iron links, broader chain with two bright replacement links, worn chain with a red cloth splice. Clearly open link holes. No lamp. Shape and use are more important than decoration.
```

### 4. [portals](source/portals.png)

Kept the receding paving, portcullis and three views into doorways. Both large parts arrived with masonry surrounds. Rejected the doubled surround and cut only the inside passage behind the framed grille. The big lock is very legible, possibly too legible.

References in input order

1. [m3-v3](../round4/source/m3-v3.png)
2. [w1](../round6/source/w1.png)
3. [w2-v3](../round6/source/w2-v3.png)
4. [returnsill](source/returnsill.png)
5. [returns9](source/returns9.png)

```text
Create ONE new 3:2 landscape sheet of separated modular cutouts for the very same painted cutaway world. First image sets the hand, the next two the object drawing and presentation. The last references are the existing kit. Match that specific drawing with confident irregular dark contour, chamfered chipped blue slate, violet in the shadows, dark oak with a few amber wear marks, dense iron, restrained highlights, opaque angular brush shapes, lived-in repairs. Orthographic straight-on elevation. Flat even neutral studio light for later lighting. Entire silhouettes separated on solid neutral medium gray #808080, same flat gray in holes, no cast shadows on gray, no ground line, no stands. No lettering or labels, no people, no new decorative motif, no gilt. Sheet of architectural wall insets. On LEFT large near-square straight-on deep receding view through a high round arch, a paved GROUND LEVEL stone passage disappearing around a bend through three much taller vaults, dark muted violet-blue beyond. A narrow stripe of reflected cool light on the worn flags. Floor visible in the lower quarter, comes right through the threshold down to the bottom edge. NO ledge, chasm or step. No lights, furniture or stair. On its RIGHT a completely separate arched PORTCULLIS grate of exactly that size and proportion on flat grey ground, black wrought iron with vertical bars, locking cross straps, padlock and one small torn crimson strip knotted to a bar, gaps open grey. Do NOT fit it over the view, two separate parts. Along the lower quarter across the sheet: a set of THREE separate tall slim rectangular views of the INSIDE depth of a walk-through passage in a thick stone wall seen in cutaway, opening ratio 1 wide to 3 high. Dark wood timber jamb along one side, inky interior, floor tiles at bottom in perspective visible continuing inward to a worn flush sill. Blue edge of an open door on one, no door on second, oak hinge edge on third. No other parts or backgrounds.
```

### 5. [stonework](source/stonework.png)

Kept the wash trough, hearth, iron pot, bucket, low stand and treads. These carry the masonry and iron into the occupied plane. The top of the stand serves the kettle. The hearth has no added light source.

References in input order

1. [m3-v3](../round4/source/m3-v3.png)
2. [w1](../round6/source/w1.png)
3. [w2-v3](../round6/source/w2-v3.png)
4. [timber](source/timber.png)
5. [irons](source/irons.png)

```text
Create ONE new 3:2 landscape sheet of separated modular cutouts for the very same painted cutaway world. First image sets the hand, the next two the object drawing and presentation. The last references are the existing kit. Match that specific drawing with confident irregular dark contour, chamfered chipped blue slate, violet in the shadows, dark oak with a few amber wear marks, dense iron, restrained highlights, opaque angular brush shapes, lived-in repairs. Orthographic straight-on elevation. Flat even neutral studio light for later lighting. Entire silhouettes separated on solid neutral medium gray #808080, same flat gray in holes, no cast shadows on gray, no ground line, no stands. No lettering or labels, no people, no new decorative motif, no gilt. New stone and iron household equipment. Broad grey gaps all round each part. Top left: ONE low long oblong blue slate wash trough with an iron band near one end and two distinct chunky stone feet on exactly the same baseline. A little water visible. Top right: a low rectangular dressed stone hearth, a heavy flat block with a wrought iron frame, sits flat, no fire or glow. Middle row: squat square blue-grey stone stool or plinth with level top and bottom and one iron tie. Then a separate matte dark iron cooking pot with lid, side ears, warm iron rivet and dead flat bottom. Then a separate little iron-bound wooden bucket with loop handle. Bottom row: three separated short single stone stair treads viewed directly from the side. Each a level chunky rectangle about four times as wide as high, clean square bearing ends, worn lighter front nose, one with an iron cleat, one chipped. No whole staircases. IMPORTANT all items square frontal elevations, absolutely bare gray immediately under their bases or feet, no skid, slab, foot line, grounding stroke or shadow underneath them.
```

### 6. [joinery](source/joinery.png)

Kept the separate bench, table, crates and cask. Rejected the old combined meal furniture and the painted strip under the old crates. A single cut could not untangle the legs. The new wall strip served as a drawing comparison. The jug and bread are part of the table cut.

References in input order

1. [m3-v3](../round4/source/m3-v3.png)
2. [w1](../round6/source/w1.png)
3. [w2-v3](../round6/source/w2-v3.png)
4. [timber](source/timber.png)
5. [courses](source/courses.png)

```text
Create ONE new 3:2 landscape sheet of separated modular cutouts for the very same painted cutaway world. First image sets the hand, the next two the object drawing and presentation. The last references are the existing kit. Match that specific drawing with confident irregular dark contour, chamfered chipped blue slate, violet in the shadows, dark oak with a few amber wear marks, dense iron, restrained highlights, opaque angular brush shapes, lived-in repairs. Orthographic straight-on elevation. Flat even neutral studio light for later lighting. Entire silhouettes separated on solid neutral medium gray #808080, same flat gray in holes, no cast shadows on gray, no ground line, no stands. No lettering or labels, no people, no new decorative motif, no gilt. Replace the dining furniture in reference three. Arrange distinctly SEPARATE objects with empty gray all the way round. Across the top a sample strip of the new outlined wall from image five. Middle left, one sturdy dining table in strict front elevation, two square legs with the bottoms both resting at EXACTLY the same level, full air under the tabletop, dark iron corner repairs, blue jug and bread on top. Absolutely no bench or other furniture touching it or passing behind or under it. Middle right, set well apart from table, one low short oak bench, two feet on one common level, no back. In the bottom row two different single freestanding crates, one with a diagonal batten and one with iron corner plates. Then a separate upright cask with flat base, repaired iron hoops and one bung. Every object square to the viewer. Nothing whatsoever under the items, not even a thin line or base, no floor strips, no footing slabs, no shadows. All feet touch the same imaginary baseline. Exact joint clarity, confidently dark silhouette.
```

## Rebuild

Run from the repository root with Node 24, the existing dependencies and Chrome. Set `CHROME` if its executable is outside the usual location.

```sh
node art/concept/round10/assemble.mjs
node art/concept/round10/world.mjs
node art/concept/round10/checks.mjs
node art/concept/round10/pick.mjs
npm run docs:check
```

1. [Assembly](assemble.mjs) keys the neutral grounds and crops parts by script. It draws far, wall, structure and front from the same transforms as the joint checks. Under edges get shade. Multiple projections of the cut silhouette and small foot contacts replace the rectangular grounding marks. A one-pixel silhouette surrounds each person. The pre-light picture includes these contacts. One field in room coordinates supplies the cool window, meal pendant, door sconce and ambient shade to every visible pixel. No plane gets its own colour grade.
2. [Light comparison](world.mjs) uses the same visible receiver and light masks for both readings. In each map red is 50 times the foremost layer index with alpha above 127, green is 100 times zone index (shade 0, daylight 1, lamp 2). Daylight or lamp contribution above 0.15 defines the lit zones, daylight first. Margins with no receiver are omitted. Brightness is (0.299R + 0.587G + 0.114B) / 255. Warm means R ≥ G ≥ B with R > B. The broad cold check uses B ≥ G and B > R. For detail, average the population standard deviation of brightness in native 8 × 8 squares, within the visible plane, with ≥32 samples of that plane. Ignore incomplete squares. Report the range of plane means in each light zone, excluding absent planes. A zone contains differing intensities. The planner sampled six small areas of AB1. These whole-plane results use a different population.
3. [Placement](placement.mjs) checks named receivers, butt seams, brackets, ladder spacing, piers, types, uses and owner records, overlaps and stacks. Each furniture foot samples the lowest painted alpha above 155 in its declared band. A solid base or character gets one full-width sole sample. Tolerance is 2 px. This tests a cut at its transform. It cannot prove the weight of a shadow or the depth of a painted passage. [Checks](checks.mjs) also injects faults into disposable copies to test a shifted knee, missing bearing, wrong plane, extra wall column, displaced ladder, oversize window and bracket, crossed bench and lifted foot.
4. In [checks](checks/) green means a pass, red a failure. On plan overlays cyan traces walks and steps, pink marks doors and climbs, yellow marks the margin hatch. Feet overlays isolate the opening and contact subset of the placement drawings. Each room JSON contains the transforms, socket partners, measured values and pass flags. [pick.mjs](pick.mjs) lays out the six sources and both comparisons at 1:1 and 1:4. A rebuild matched all 38 PNG and JSON files byte for byte on this machine after switching the placement overlay to a software canvas.

## Assembly decisions and rejected arrangements

The first assembly had a busy crown and too little rest in the hall. Its quiet / busy / black / mirror readings were 1.0% / 54.3% / 25.0% / 0.046 in AC1 and 12.5% / 48.0% / 25.6% / 0.371 in AC2. I changed masonry distribution, roof shade, the fields of plaster and the light falloff. The next readings were 8.3% / 61.7% / 21.2% / 0.130 and 12.5% / 54.5% / 23.7% / 0.408. The later hall at 11.7% / 54.7% / 21.8% / 0.131 still had a bunk foot over a splice and a rib inside the climb clearance. I moved the bunk onto a single span and raised the spring line. That hall measured 10.7% / 57.0% / 21.1% / 0.140. The mounting plate and pennant then moved together to clear the bunk. These were script layout trials using the same assets. The final comparisons are below.

## Final readings

[measure.mjs](measure.mjs) is the round 9 judge. The room window applies to the rooms only. The six neutral sheet grounds are included for provenance.

| Picture | Quiet | Busy | Black | Mirror |
| --- | ---: | ---: | ---: | ---: |
| [courses](source/courses.png) | 0.8% | 35.8% | 1.0% | 0.643 |
| [vaults](source/vaults.png) | 42.3% | 32.3% | 1.1% | 0.333 |
| [forgings](source/forgings.png) | 20.8% | 61.3% | 2.2% | 0.242 |
| [portals](source/portals.png) | 17.8% | 43.3% | 7.4% | 0.250 |
| [stonework](source/stonework.png) | 31.5% | 33.5% | 1.0% | 0.651 |
| [joinery](source/joinery.png) | 38.5% | 43.5% | 2.0% | 0.473 |
| [ac1](source/ac1.png) | 10.7% | 57.0% | 21.1% | 0.139 |
| [ac2](source/ac2.png) | 12.5% | 50.5% | 23.0% | 0.439 |
| [ab1](../round9/source/ab1.png) | 17.0% | 41.3% | 17.7% | 0.197 |
| [ab2](../round9/source/ab2.png) | 11.5% | 43.0% | 21.9% | 0.407 |

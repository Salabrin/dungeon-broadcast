# ART.C1 round 11 • Sources and assembly

[Comparison](pick-kit3.png) · [Screen size](checks/preview.png) · [AD1](source/ad1.png) · [AD2](source/ad2.png) · [Report and all checks](../../../docs/stages/ART.C1/ROUND-11.md#results)

## Provenance

I started at c96ec97, merged the planner’s 7c81380 and committed the [kit](kit.json), rules, transform recorder and checks at 92ef319 before generating. The four sheets are in e9b88ff. I used the built-in `image_gen.imagegen` with `referenced_image_paths` in the order below and `transparent_background: false`. All four original 1536 × 1024 PNGs matched their tool outputs by SHA-256. Four attempts, one per sheet, no retries or whole-sheet rejections. There was no generation of a room or person, paid service, hand retouch or repaint.

- The twelve [round 10 sources](../round10/SOURCES.md) and [round 10 kit](../round10/kit.json) carry forward the approved work. The old room images [AC1](../round10/source/ac1.png) and [AC2](../round10/source/ac2.png) appear unaltered on the board.
- [V1](../round6/source/v1.png) and [V2](../round6/source/v2.png) supply the occupants, [W2](../round6/source/w2-v3.png) supplies the red banner and weapon rack, and [Tenants](../round8/source/tenants.png) supplies the tied cargo, kettle, bedding and laundry. Original generation records are in [round 6](../round6/SOURCES.md) and [round 8](../round8/SOURCES.md).
- [The hall](../round6/layout/plan-x2.png) and [the barracks](../round6/layout/plan-x1.png) use the same crops of [provingFloor.ts](../../../src/sim/provingFloor.ts) as before. The file is read only. [layout.mjs](layout.mjs) reads the hall ceiling and floor through the visible cut margin so the last ceiling plate bears on the actual continuation of the slab.

## Four generation calls

### 1. [Rib spans and springers](source/springers.png)

Used the long arc above the bridge, shorter arcs over the living bays and a round head above the gate. The new long rib has many more joints than the old short one. The separate wedge samples were unnecessary. The cuts span the centres of the end pads, preserving each drawing’s rise.

References in input order

1. [m3-v3](../round4/source/m3-v3.png)
2. [vaults](../round10/source/vaults.png)
3. [courses](../round10/source/courses.png)
4. [timber](../round10/source/timber.png)

```text
Make ONE 3:2 landscape sheet of separate cutout parts for the very same painted underground cutaway as the references. First reference sets the approved hand. Match the remaining actual parts for proportion of wear, confident thin near-black contours, angular broad opaque strokes, stepped bevels and quiet shadow faces. Blue slate, charcoal iron, oak, sparse warm chipped edges. Orthographic perfectly straight-on elevation. Flat even light, no cast shadows or markings on ground. Each isolated part has plain solid neutral grey #808080 all around it and through its holes, generous empty gaps between parts. No words, labels, ground lines, characters or extraneous objects, no noise or ornament. This is a shape study of MASONRY ARCH RIBS ONLY. Each is just the curved band of individually fitted wedge stones of near constant size with a slightly larger keystone and a level horizontal bearing pad at each end. Each stone has a dark underside, joints pointing radially. Do not pull the stones out of shape. No columns or side walls. Upper row stretches the entire sheet width: ONE extremely long very shallow segmental relieving arch, span about six times the rise, made of about TWENTY FOUR narrow blocks, a deliberate long gentle low curve. Next row: two shallower ribs side by side, one half-width arch with span four times rise, one half-width arch span five times rise. Bottom row: left a half-round rib, width twice its height, and right a group of six individual separate wedge-shaped blue slate voussoirs for building the other ribs by hand, some stout and short, one keystone and several gently tapered rectangles. Very important that each of the arches has different span and curvature, and a separate, open grey interior.
```

### 2. [Barred arch, passages and snow window](source/weather.png)

Used the iron gate and its own corridor, the shuttered opening’s snow view, the narrow glass and the two unobstructed doorway interiors. The spare rectangular view was unnecessary. The outer two jambs on the narrow cuts are supplied by the partition. The window and gate have separate depth masks registered to the original drawings. The mask inside a frame includes the painted bars or mullions. Those pixels are counted with the far inset in the light comparison.

References in input order

1. [m3-v3](../round4/source/m3-v3.png)
2. [portals](../round10/source/portals.png)
3. [vaults](../round10/source/vaults.png)
4. [courses](../round10/source/courses.png)

```text
Make ONE 3:2 landscape sheet of separate cutout parts for the very same painted underground cutaway as the references. First reference sets the approved hand. Match the remaining actual parts for proportion of wear, confident thin near-black contours, angular broad opaque strokes, stepped bevels and quiet shadow faces. Blue slate, charcoal iron, oak, sparse warm chipped edges. Orthographic perfectly straight-on elevation. Flat even light, no cast shadows or markings on ground. Each isolated part has plain solid neutral grey #808080 all around it and through its holes, generous empty gaps between parts. No words, labels, ground lines, characters or extraneous objects, no noise or ornament. Portal sheet. LEFT THIRD: one tall narrow round-headed stone gatehouse arch, height nearly twice width, floor level. Within the single centered stone casing sits a closed portcullis of heavy charcoal vertical iron bars all the way to threshold. Two cross straps. No padlock. Through the bars see a deeply receding dark blue stone corridor continuing on the same floor, cool paving. One complete object. RIGHT TWO THIRDS: Top row, left a small horizontal window with an arched stone casing, ratio width to height 1.3 to 1. Within is an unmistakable high window with upright iron mullion and a view of a cold blue-grey sky with distant pointed silhouettes, mist and blowing flakes. NO floor, NO path, no portal, no view into a room, no glow. Top right, a tall slender window with diamond leaded bluish frosted glass, width two thirds height, matching the earlier wall. Bottom row: a separate broad landscape swatch of misty cold distant peaks and snowy sky only, for the view through a small window. Beside it two very skinny vertical openings into a dark corridor, height four times width, thin wood jamb and tiled floor disappearing into depth, empty open passage, no door in it. Leave the ground between these parts completely bare.
```

### 3. [Timber, shutters and stone ends](source/oakwall.png)

Used the lintel, aged board, straps, shutter pair, stone-ended bench, grey chest and raised lid. The door leaf would make the open cuts look shut. The new projecting socket would put a second foot in front of the original beam pocket. I left both off. The separate stone step and ends are spare. The existing stair nosings and whole stone-ended bench already do those jobs.

References in input order

1. [m3-v3](../round4/source/m3-v3.png)
2. [forgings](../round10/source/forgings.png)
3. [timber](../round10/source/timber.png)
4. [joinery](../round10/source/joinery.png)
5. [stonework](../round10/source/stonework.png)

```text
Make ONE 3:2 landscape sheet of separate cutout parts for the very same painted underground cutaway as the references. First reference sets the approved hand. Match the remaining actual parts for proportion of wear, confident thin near-black contours, angular broad opaque strokes, stepped bevels and quiet shadow faces. Blue slate, charcoal iron, oak, sparse warm chipped edges. Orthographic perfectly straight-on elevation. Flat even light, no cast shadows or markings on ground. Each isolated part has plain solid neutral grey #808080 all around it and through its holes, generous empty gaps between parts. No words, labels, ground lines, characters or extraneous objects, no noise or ornament. Interchangeable wood and stone kit. Across the top TWO long slender weather-beaten golden brown oak wall plates, pegged and scarf-jointed with worn warm edges and iron nails, a pale worn one and a darker one. Next row: a deep simple brown door lintel, a short timber beam end set in a square stone socket, two separate upright open timber shutters with stapled dark iron strap hinges, and a separate door leaf. Next row: very long weathered GREY oak heavy flat walking plank with silvery edges and a strap across one end. Next to it a separate short worn blue-grey stone landing or step, a thick rectangle with a chipped nose. Bottom row: a small simple backless bench with wide greyed oak seat bridging between two blue stone block legs with flat feet, no plinth or floor line. Two detached blue slate stone bench ends. A flat open iron framed wooden hatch LID only, like a trapdoor propped upright with two clear large strap hinges along the very bottom and a small ring near the top. A low wide thin charcoal-blue iron bound GREY timber storage chest. All seen head on and fully separated, each item usable on its own.
```

### 4. [Warm masonry, stone table and silvered timber](source/ash.png)

Used both varieties of ashlar, the table, the crate, bunk and cask. The rear feet of the new bunk were drawn shorter. I rejected that first placement. I tried the earlier bunk, which put the front below its cold-colour target. The final script makes one level horizontal cut across the five visible timber feet of the new bunk and checks them separately. No independent stretching or painted extensions.

References in input order

1. [m3-v3](../round4/source/m3-v3.png)
2. [courses](../round10/source/courses.png)
3. [joinery](../round10/source/joinery.png)
4. [w2-v3](../round6/source/w2-v3.png)
5. [stonework](../round10/source/stonework.png)

```text
Make ONE 3:2 landscape sheet of separate cutout parts for the very same painted underground cutaway as the references. First reference sets the approved hand. Match the remaining actual parts for proportion of wear, confident thin near-black contours, angular broad opaque strokes, stepped bevels and quiet shadow faces. Blue slate, charcoal iron, oak, sparse warm chipped edges. Orthographic perfectly straight-on elevation. Flat even light, no cast shadows or markings on ground. Each isolated part has plain solid neutral grey #808080 all around it and through its holes, generous empty gaps between parts. No words, labels, ground lines, characters or extraneous objects, no noise or ornament. VERY IMPORTANT material exchange: use the warm lit grey-brown of hearth stone and pale old slate grey of silvered wood already in these paintings. TOP HALF: two large adjacent but separate wall tiles EXACTLY like the masonry samples in reference two. Five staggered level courses of narrow mortar beds. Left tile subdued WARM smoke-brown limestone with hints of worn ochre in the bevels and blue-grey shadows, right tile dark old taupe grey-brown soot-stained stone from above a cooking place, warm edges. No flames, flat light. LOWER HALF: four objects separate on bare grey. Lower left, a straight frontal two-storey wooden bunk exactly like the reference bunk with little ladder attached, rumpled striped blue wool bedrolls. Greyed cold slate wood, dark iron fittings. No line beneath it. Next a separate small SILVERY BLUE GREY weathered timber crate with dark grey iron corners. Next, a short dining table on two slate BLUE STONE pedestal legs with a pale old silver-grey oak top, blue jug and bread, both feet on one level, blank space below, absolutely no bench. At far right a little upright grey oak cask with dark blue iron bands. Use cool blue grey for ALL the wood on these four objects. No ground below them.
```

## Assembly trials

These are discarded placements of the same cuts. The four figures in each cell are quiet %, busy %, black % and mirror. I kept the numeric limits fixed throughout.

| Trial | AD1 | AD2 | What changed after review |
| --- | --- | --- | --- |
| First fit | 13.0 / 49.7 / 19.3 / .257 | 12.5 / 61.5 / 22.1 / .511 | The left glass touched a rib. The hall flag and bunk collided. The bunk’s short rear foot missed by 7.46 and 9.11 px. The ceiling ended at the crop in the data. The far snow was much too bright. Adjusted the springs, openings, fixings, margins and local reveal shadow. Separated the vista record from its opening. |
| Original bunk | 10.7 / 51.7 / 19.6 / .259 | 12.5 / 61.0 / 22.1 / .491 | The front fell to 26.4% and 26.3% cold. The right window still touched the rib. The unequal shutters beside the tall hall glass were implausible. Removed that pair, resized the snow opening and set the grey bunk feet level. |
| First timber lining | 9.0 / 57.7 / 19.8 / .251 | 12.5 / 61.0 / 22.1 / .488 | The repeated iron straps above the gate looked like a ladder. The hall was short of warm wall and quiet area. The wash overlapped the bracket. Moved the hooks and used denser wooden lining low on the wall. |
| Upright trial | 12.3 / 54.0 / 20.2 / .264 | 12.5 / 60.5 / 22.1 / .491 | A cut hinge remained at the bottom of the panel and the upper lining suggested an extension of the walk. Recut the uprights from plain stock, stopped the upper run at the bridge start and tightened plate, shoe and pendant seats. |
| Rung check | 11.0 / 54.3 / 20.0 / .260 | 12.5 / 60.0 / 22.1 / .493 | A cut through a red tie left a small scrap on the ladder. Moved the joint between rungs, framed the hatch, eased the snow reveal shadow and checked the inlaid plates and door heads too. |
| Delivered | 11.0 / 54.3 / 20.0 / .260 | 12.5 / 60.5 / 22.2 / .498 | [Measurements](checks/measurements.json) and [marked pictures](checks/). |

## Reproduction

Use Node 24 with the existing dependencies and Chrome. Set `CHROME` if necessary. From the repository root in PowerShell, with logs kept under the ignored artifacts directory, run

```powershell
New-Item -ItemType Directory -Force artifacts | Out-Null
foreach ($name in 'assemble','world','checks','pick') {
  node "art/concept/round11/$name.mjs" *> "artifacts/r11-$name.log"
  if ($LASTEXITCODE) { throw "$name failed" }
}
npm run docs:check *> artifacts/r11-docs.log
```

[Assembly](assemble.mjs) cuts the sheets, fits each object uniformly, clips stock to length and records every unprojected art draw. The two axes of each transform are checked by their principal scales, including rotated and reflected stock. The stretch overlay shows the full source extents before trimming. It can extend outside the visible cut. Repeated shadow projections and light falloff are separate. The spatial lighting function and [detail judge](measure.mjs) are unchanged from round 10.

[Placement](placement.mjs) checks the receiving lines, feet, gaps, owners and stacks. [Construction checks](craft.mjs) use the sockets, source assignments, painted arch silhouettes and traces. The timber test samples three rows through each walking beam before drawing a ladder. It checks continuity together with the plan and both hook seats. Material type and view content are tagged from the reviewed sheets. The script detects use of a wrong cut, while the viewer judges what its drawing conveys. [Checks](checks.mjs) tests deliberately broken copies in memory before writing the overlays. The [light report](world.mjs) uses the round 10 visible-plane masks and native 8 × 8 detail method. [Pick](pick.mjs) places the rooms at native and quarter size with the four source sheets above.

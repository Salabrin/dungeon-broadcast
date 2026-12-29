# ART.C1 • Round 12 sources

Two built-in image generations out of three available. Both used references and opaque output. Both first attempts were kept. No discarded generation, furniture generation, room repaint or hand retouch. The new sources are original tool PNGs. [Assembly](assemble.mjs) does the cutting, fitting and lighting. The [review sheet](pick-kit4.png) uses crops of those final rooms.

## 1 · [Continuous slate](source/slate.png)

Used in all three pictures. This replaces the mixed wall coverings with a single drawing across each view. The stones came out larger and the courses straighter than requested. They still gave us one even surface. Wear, stagger and the small facets are in the drawing.

References in order were [stone hall](../round4/source/m3-v3.png), [courses](../round10/source/courses.png) and [vaults](../round10/source/vaults.png).

> Create a single landscape painting, very wide aspect ratio about 2.3:1, edge to edge, of ONLY the uninterrupted bare back wall for the room in reference one. The first painting defines the exact hand. Look into the shadow behind the table and under the three arches. Imagine that slate masonry wall, facing straight on, stripped of everything in front of it, extended to the full width of a great hall. This picture is just one large sheet of dark, slightly cool charcoal grey masonry. From the very top to the very bottom, one continuous material and the same even, diffuse, moderate value. No vignette, no light sources or lighting patterns. No frame, no margins. Keep the same scale of stone across the entire painting. Approximately 22 staggered, close-fitting stones across the width, around 17 low courses high. Irregular hand dressed faces with broad, confident opaque angular paint strokes and deliberate patches of rest within each block. Bonded, with broken faint mortar lines which die away into similar values. Some edges lost, some carefully chipped, no long ruler lines. A few understated bevels, slight dents, quiet accents of wear in the same stone. The wall should recede behind the brighter dressed stone of the example arches. Muted low contrast. The other references only indicate the family of cuts; DO NOT divide the image into samples. No colour patches or changes of finish. No speckled noise, grain overlay, tiny repeated scratches, realistic photography or thick oily textures. No piers, arches, openings, lintels, timber, plaster, boards, repairs, metal, marks, props, furniture, lamps, people, floor, ceiling, text or graphics. Simply the flush face of one old wall, lovingly painted.

SHA-256 `8068dfcc585550d6ebfda8dfbf6de6a6bcf7976661956b38c7584dea09117e83`

## 2 · [Oak ladders](source/rails.png)

The old ladder ended in iron hooks above the wood. This sheet has exposed wooden tips and a pin through each stile. The two short ladders are very similar, with a few changes in the grain. Each is used once per hall. The long one serves the barracks. Between rungs, the script takes the same short length out of both rails, keeping rung, pin and grain proportions. The dimensions and actual raster measurements are in the assembly and trace files.

References in order were [stone hall](../round4/source/m3-v3.png), [timber](../round10/source/timber.png) and [furnishings](../round6/source/w2-v3.png).

> Paint an isolated prop sheet in a landscape 3:2 frame, three whole wooden ladders side by side, nothing else. Match the hand, golden brown natural oak, chipped edges and ink lines of the ladder in the first reference and the timber in the second. The first picture shows exactly how the plain wooden ends must rise above the last rung, ready to pin against the edge of a platform. Do NOT draw the floor or wall. All three ladders perfectly straight, perfectly frontal orthographic elevation, absolutely parallel wooden sides of constant width. Loose yet precise hand painted brush cuts, pale nicks on edges, handsome dark outlines, neutral flat diffuse light. Two stout oak side rails and evenly spaced wooden rungs per ladder. Square flat plain wooden feet flush with each other. Solid timber up to BOTH square flat top ends. A single small dark forged nail head through each rail a short distance below the wooden tip, in the space above the highest rung. No metal cap, no hook, no fittings at the feet, no ropes. Left and centre ladders have eight rungs each and are three times as tall as their outside width, the right hand one ten rungs and a little taller. Keep all three bottoms aligned. Slight individual differences in the wood and wear. Large clear empty gaps between the three objects, all tips entirely visible. Flat solid neutral medium grey background RGB 128,128,128 around and between all the rungs, absolutely no cast shadows, no ground lines, no divisions, no lettering, no border, no other objects or scenery.

SHA-256 `f01e705db36d977cb52a5eedf614fc878764e3e140f042800b732c85de944997`

## Reused drawings

The earlier source records contain the original prompts. Paths below are PNG stems under each round's source directory.

- [Round 6](../round6/SOURCES.md) supplied `w2-v3` for the bunks, chest, weapons and pennant, and `v1` and `v2` for the six occupants. [W1](../round6/source/w1.png) was a visual reference.
- [Round 8](../round8/SOURCES.md) supplied `tenants` for bundles, laundry, tea and roped cargo.
- [Round 10](../round10/SOURCES.md) supplied `timber`, `irons`, `repairs9`, `vaults`, `forgings`, `stonework` and `joinery`. These include oak walks and stairs, straps, chains, lamps, dressed returns, hearths, troughs, natural oak storage and the food, tabletop and seat.
- [Round 11](../round11/SOURCES.md) supplied `springers` fitted to each span and `weather` for the gate, glass, sky and passages. Only the stone table supports from `ash` are sampled. From `oakwall` the script takes the stone bench supports, shutters and functional wood fittings. The grey furniture and wall coverings are gone.
- [Round 11 layout and checks](../round11/) are the starting point. [Proving floor](../../../src/sim/provingFloor.ts) provides the same two cuts. No simulation change. [Round 5 canvas](../round5/canvas.mjs) exports the boards.

## Assembly decisions

The first wall test left the grey masonry too close to black beside the reference. The final backing keeps more of the source value. The original blue comparison was too saturated in the bevels. Both variants use the same stone finishes, identical contact shadows and the same light field. Niches show the underlying masonry in shade. The warm wood, sky and people retain their own paint.

The first barracks cut put the pin centre 4.55 pixels below the walking line. Keeping one more source pixel in each of nine intervals raised both pins. Stock lengths were adjusted to move a mortar joint off the right foot. The first hall assembly used beams with empty mortises and a visible scarf joint at a ladder. The final assembly uses unbroken oak at the climb. These were script revisions using the same sheets.

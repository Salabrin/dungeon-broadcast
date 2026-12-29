# ART.C1 round 9 — Kit and rooms

[Pick sheet](pick-kit.png) · [Half-size board](checks/preview.png) · [Brief and results](../../../docs/stages/ART.C1/ROUND-9.md#results) · [Standing rules](../../../docs/stages/ART.C1/ROOM-RULES.md)

I used the built-in image generator with local PNG references and an opaque background for every call. Six shared kit sheet calls and one comparison repaint returned seven images. No separate room generation for the barracks. The six sheets and repaint under `source/` are unchanged outputs, checked against the returned files by SHA-256. AB1 and AB2 are script composites. No manual retouch, filters, added noise or blur.

## Inputs and method

- The plane and joint plan predates generation at `e2ee929`. After cutting the sheets I located the actual bearing on the narrow end of each knee, measured the eyes, joined the chain to a separate saddle and checked both sides of each step. [kit.json](kit.json) includes these refinements.
- [Game data](../../../src/sim/provingFloor.ts) matched main at `eadf111` byte for byte. [The hall](../round6/layout/plan-x2.png) and [the barracks](../round6/layout/plan-x1.png) set the cuts. [layout.mjs](layout.mjs) reads spaces, lines, solids and body sizes. Openings on the rear wall, the arrangement of objects and the particular cast positions are concept choices. The two scenes are static.
- [W2](../round6/source/w2-v3.png) supplied the furniture, flag and stores. [Tenants](../round8/source/tenants.png) supplied cooking, bedding, laundry and tied cargo. [V1](../round6/source/v1.png) and [V2](../round6/source/v2.png) supplied the people. [W1](../round6/source/w1.png) informed every sheet. Its shelf has a patch of wall and its ladder leans, so I left both out. The lamps come from the new fittings sheet.
- [assemble.mjs](assemble.mjs) selects source rectangles and keys the neutral ground, preserving enclosed areas of the stone. It removes the green aperture in the sixth sheet to expose the distant vault. It scales the cutouts at composition time and adds occlusion, contact shadows, dark undersides, cold daylight and two local warm pools. The barracks puts daylight in the upper left cell, the sconce beside the lower left passage and supper downstairs on the right. The far recess stays unlit.
- I rejected the first script arrangement for missing stone paint, an open-ended surround, shadows above the furniture and a stair profile one riser high. The first quiet readings were 16.7% in AB1 and 6.0% in AB2. The first pass with the closed surround still had only 7.5% quiet in AB2. The dark roof treatment suited the low cells but left the tall hall at 36.0% busy. I kept the exposed crown of the hall, grouped supplies by the stair and used the tally plaster there. These were rebuilds with the shared kit. The only generated room pass is AB1-U below.

## Rebuild

From the repository root with Node 24, the existing dependencies and Chrome, run these in order. Set `CHROME` if needed.

```sh
node art/concept/round9/assemble.mjs
node art/concept/round9/checks.mjs
node art/concept/round9/pick.mjs
```

The drawing scripts use [the existing Canvas helper](../round5/canvas.mjs). [measure.mjs](measure.mjs) keeps round 8's exact area averaging and adds the lower limit for black. The room window applies to AB1, AB2 and AB1-U. The sheets are deliberately evenly lit. I include their numbers and those of the two comparisons for scale.

| Image | Native px | Quiet | Busy | Black | Mirror |
| --- | --- | --- | --- | --- | --- |
| [timber](source/timber.png) | 1536 × 1024 | 29.5% | 43.3% | 0.6% | 0.534 |
| [reveals](source/reveals.png) | 1536 × 1024 | 20.5% | 14.3% | 0.5% | 0.037 |
| [irons](source/irons.png) | 1536 × 1024 | 46.3% | 41.5% | 1.1% | 0.235 |
| [returns9](source/returns9.png) | 1536 × 1024 | 24.5% | 8.3% | 10.9% | 0.404 |
| [repairs9](source/repairs9.png) | 1536 × 1024 | 20.8% | 48.5% | 0.5% | 0.117 |
| [returnsill](source/returnsill.png) | 1536 × 1024 | 37.5% | 19.5% | 0.0% | -0.350 |
| [ab1](source/ab1.png) | 1920 × 960 | 17.0% | 41.3% | 17.7% | 0.197 |
| [ab2](source/ab2.png) | 2172 × 724 | 11.5% | 43.0% | 21.9% | 0.407 |
| [ab1-u](source/ab1-u.png) | 1774 × 887 | 17.0% | 48.3% | 20.1% | 0.130 |
| [m3-v3](../round4/source/m3-v3.png) | 1536 × 1024 | 10.0% | 54.0% | 12.1% | 0.299 |
| [aa1](../round8/source/aa1.png) | 1920 × 960 | 13.3% | 57.0% | 2.0% | -0.155 |

The wide crop showed tiny colour differences between repeated Chrome exports. I requested software canvases throughout that drawing job. This changed the barracks measures slightly, from 13.0 / 43.5 / 22.1 / 0.409. The table above uses the final export. The final local rebuild reproduced all 22 PNG and JSON files byte for byte.

## Reading the checks

[checks.mjs](checks.mjs) checks sockets in the final placement data at plan resolution. Each joint has a source and a destination. Wall pins must land in continuous backing, outside the openings. Floor and ceiling beds must land on solids. Each stair tread gets two points on a sawtooth seat, the last on the slab. Front contacts check the centre of the sole or object's base at the edge of its carrier and are listed separately. A shared bearing can have two concentric dots. These are attachment tests on declared geometry. They cannot certify the painted edge of a hook or the stability of a building.

- [AB1 data](checks/ab1.json) · [Joints](checks/joints-ab1.png) · [Plan](checks/plan-ab1.png)
- [AB2 data](checks/ab2.json) · [Joints](checks/joints-ab2.png) · [Plan](checks/plan-ab2.png)
- [AB1-U matches](checks/ab1-u.json) · [Registration](checks/joints-ab1-u.png) · [Plan](checks/plan-ab1-u.png)

Cyan follows walking lines. Pink shows doors, climbs and through cuts. The extra yellow cut touches the bottom edge of the old barracks window and continues into the margin. The game leaves a half-body offset for foot centres at blind walls, so a supporting part reaches past the guide to meet masonry.

AB1-U is a flat image. For its separate visual test I mapped it onto AB1's 1920 × 960 coordinates, then looked for the closest match of each 25 × 25 patch up to 16 px each way. Green requires correlation of at least 0.65 within 4 px. Six red flags are all front contacts. Chest, bunk, pot and the cook on the right have weak matches. The table and weapon rack matched farther away, the latter on the search boundary. Those shifts are uncertain estimates. No load path is certified in the repaint.

## Full prompts by output

The numbered order groups the initial three calls, two companion sheets, the final shared wall sheet and the repaint. Reference links are in input order. All calls used `image_gen.imagegen` with `transparent_background: false`.

### 1. [timber.png](source/timber.png)

Kept the two stone courses, oak beams, two tread ends and straight ladder. This ladder's hooks both turn the same way. I used it only at the hatch with two separate rim irons. The bridge uses the red cloth once.

1. [m3-v3](../round4/source/m3-v3.png)
2. [w1](../round6/source/w1.png)
3. [w2-v3](../round6/source/w2-v3.png)

```text
Make one wide 3:2 production sheet of modular cutout parts. Use reference 1 for the specific hand-painted look, depths of blue slate and honey-worn dark oak, clear shapes, deep violet in the shadows, small irregular angled brush planes that describe a material, a slim ink-dark contour. Use references 2 and 3 for the very exact scale of brush marks, material handling and manner of laying out isolated objects. Everything seen square on from the side like that room cutaway, orthographic elevation with no perspective convergence. All items fully separate, large, with generous clear gaps on a perfectly solid medium neutral grey #808080 background even in the holes. No ground line, no cast shadow outside an object, no border, numbers or lettering. Flat even diffuse light, no directional colour cast or glows. Convey use, chipped corners, one repair, restrained hardware, avoid ornaments and gold. Structure sheet. Left two thirds of canvas is a stack of FIVE separate long thin completely horizontal building lengths, their cross sections square with plumb butt ends. TOP a long single course of five differently sized massive blue-grey dressed stone blocks fitted into one straight floor strip. SECOND a different long continuous solid stone strip in darker slate with one replaced block. THIRD a long straight dark oak landing edge beam with slim planking along its top and two black wrought iron strap bolts. FOURTH a different long straight oak bridge fascia, one side spliced with an iron fishplate and a single red tied scrap at one end. FIFTH a plain heavy oak stringer, level, one long exposed length cut off square at both ends. Absolutely no pillars, chains, rails, legs, braces or supports on these five strips. RIGHT third, a single tall plumb ladder, straight parallel oak rails left and right, eight evenly spaced rungs, two separate iron hooks wrapping forwards at the top, iron feet both at the same level. No hanging bar. Under ladder two separate short chunky oak tread blocks seen in side section. No whole stairs or building. Keep everything useful as an individual modular component.
```

### 2. [reveals.png](source/reveals.png)

Kept the fitted stone fields, glazed window and distant cavern. Rejected the blue door for this cut because a full front elevation squeezed through a 0.6 step partition would read as a closed wall. Rejected the arch after the first assembly because both sides stopped in midair above the stair.

1. [m3-v3](../round4/source/m3-v3.png)
2. [w1](../round6/source/w1.png)
3. [w2-v3](../round6/source/w2-v3.png)

```text
Make one wide 3:2 production sheet of modular cutout parts. Use reference 1 for the specific hand-painted look, depths of blue slate and honey-worn dark oak, clear shapes, deep violet in the shadows, small irregular angled brush planes that describe a material, a slim ink-dark contour. Use references 2 and 3 for the very exact scale of brush marks, material handling and manner of laying out isolated objects. Everything seen square on from the side like that room cutaway, orthographic elevation with no perspective convergence. All items fully separate, large, with generous clear gaps on a perfectly solid medium neutral grey #808080 background even in the holes. No ground line, no cast shadow outside an object, no border, numbers or lettering. Flat even diffuse light, no directional colour cast or glows. Convey use, chipped corners, one repair, restrained hardware, avoid ornaments and gold. Wall sheet, six separated cutouts, two rows of three. TOP LEFT and TOP MIDDLE two large different rectangular seamless wall samples of cold blue-grey masonry, completely flat, broad quiet blocks with subdued grout, faint worn plaster across most joints, much less contrast than the props. No piers or moulding. TOP RIGHT a tall narrow arched lancet window, pale cold frosted glass, uneven simple dark iron leading and one replaced pane, edge of fitted blue stone. BOTTOM LEFT one large wide round-headed arched OPENING cut through thick masonry, an uninterrupted hole of pure medium grey all the way down through the middle. Just the narrow ring of stone voussoirs and the dark inner bevel of the wall around a recessed hole. Flush wall inset, absolutely no columns, bases, capitals, pillars, sill or freestanding supports. BOTTOM MIDDLE a narrow open blue plank door seen almost edge-on in its very narrow passage of blue-grey stone, dark empty passage and one iron pull ring. BOTTOM RIGHT a rectangular painted view through a distant cavern in dark blue and muted slate violet, receding soft silhouettes of huge underground ribbed vaults disappearing far away over a chasm, subtle depth, absolutely no light sources, no floor visible. No furniture. No other architecture.
```

### 3. [irons.png](source/irons.png)

Kept the knees, eyes, plates, chain, saddles, two lamp forms and hatch angles. The square cap has no load here and stays off the walks. The three knees have very similar proportions. Turning them helps the end bearings but leaves a recognisable repeat.

1. [m3-v3](../round4/source/m3-v3.png)
2. [w1](../round6/source/w1.png)
3. [w2-v3](../round6/source/w2-v3.png)

```text
Make one wide 3:2 production sheet of modular cutout parts. Use reference 1 for the specific hand-painted look, depths of blue slate and honey-worn dark oak, clear shapes, deep violet in the shadows, small irregular angled brush planes that describe a material, a slim ink-dark contour. Use references 2 and 3 for the very exact scale of brush marks, material handling and manner of laying out isolated objects. Everything seen square on from the side like that room cutaway, orthographic elevation with no perspective convergence. All items fully separate, large, with generous clear gaps on a perfectly solid medium neutral grey #808080 background even in the holes. No ground line, no cast shadow outside an object, no border, numbers or lettering. Flat even diffuse light, no directional colour cast or glows. Convey use, chipped corners, one repair, restrained hardware, avoid ornaments and gold. Fittings sheet. Arrange three loose horizontal rows. In the upper row THREE different heavy triangular knees for supporting a timber floor, each FRONT view, fat dark worn oak corbel on a bolted vertical backplate, wide completely level square cut bearing face at the very top, tapering down to a root which bolts flat against the wall. Broad shoulders, plain forged iron strap and pins, one has been repaired with a timber wedge. Second row: one flat horizontal iron ceiling plate with a projecting eye below, one U-shaped forged saddle to wrap the end of a bridge beam with an eye at its top, one small square timber cap, one iron L-shaped rim for lining one side of a hatch opening. Each object isolated. Bottom row: one short, wide bell-shaped old copper pendant lamp with a pale cream bulb, short vertical chain ending at ceiling plate, and separately a little closed amber glass cage lantern on a short side arm fixed to a two-bolt backplate. Both unlit, no halo. Also along the far right edge a very long straight vertical free hanging length of heavy dark wrought iron chain with visible open links, with a ring on top and a hook below. No walls, no masonry blocks, no other building pieces.
```

### 4. [returns9.png](source/returns9.png)

Kept both quiet plaster samples and the side passages. These show the wall thickness better than the first door. One aperture lost the blue leaf entirely, useful for an open passage. At quarter size their shadow can look like solid infill.

1. [m3-v3](../round4/source/m3-v3.png)
2. [w1](../round6/source/w1.png)
3. [w2-v3](../round6/source/w2-v3.png)
4. [reveals](source/reveals.png)

```text
Make one wide 3:2 production sheet of modular cutout parts. Use reference 1 for the specific hand-painted look, depths of blue slate and honey-worn dark oak, clear shapes, deep violet in the shadows, small irregular angled brush planes that describe a material, a slim ink-dark contour. Use references 2 and 3 for the very exact scale of brush marks, material handling and manner of laying out isolated objects. Everything seen square on from the side like that room cutaway, orthographic elevation with no perspective convergence. All items fully separate, large, with generous clear gaps on a perfectly solid medium neutral grey #808080 background even in the holes. No ground line, no cast shadow outside an object, no border, numbers or lettering. Flat even diffuse light, no directional colour cast or glows. Convey use, chipped corners, one repair, restrained hardware, avoid ornaments and gold. Make a companion cutout sheet for reference 4. Match its pigments. LEFT two thirds of the page are two big wide rectangles stacked, different stretches of worn plastered stone wall, for quiet areas behind furniture. The exact cool dim slate blue colour behind the table in reference 1. One nearly plain dark surface with a few broad cut planes across rubbed limewash and a patch of two exposed rocks at one end only. Second is slightly warmer grey with a single hairline crack over one corner and subtle repair, no other detail. No bright edges, outline, oil streaks, floor, supports, arch or objects in these wall samples. RIGHT third of page: THREE isolated extremely slender upright door openings drawn in SIDE CUTAWAY looking through the THICKNESS of a wall, each separate, height four times its own width. Pure rectangular dark passage from top to bottom, with one very narrow edge of a partly opened wooden door facing us along one side of it, one old iron pull and hinges on that narrow edge, the remaining majority is a gap of empty dark air in deep shadow. First door is blue oak on left with a patch repair. Second a dark open passage with just two iron pintles on a dark grey stone reveal and no leaf. Third a worn russet oak edge with black bar and handle on right. Only the aperture and contents. NO frames, tracery, rounded tops, stairs, lintels, thresholds or archways, no columns. There must be air between the items.
```

### 5. [repairs9.png](source/repairs9.png)

Kept the replacement rung and lashed ladders, open hatch lid, mortised beam, stone and repaired course. The repaired rung is small once reduced. These hooks point outward over a real cut.

1. [m3-v3](../round4/source/m3-v3.png)
2. [w1](../round6/source/w1.png)
3. [w2-v3](../round6/source/w2-v3.png)
4. [timber](source/timber.png)
5. [irons](source/irons.png)

```text
Make one wide 3:2 production sheet of modular cutout parts. Use reference 1 for the specific hand-painted look, depths of blue slate and honey-worn dark oak, clear shapes, deep violet in the shadows, small irregular angled brush planes that describe a material, a slim ink-dark contour. Use references 2 and 3 for the very exact scale of brush marks, material handling and manner of laying out isolated objects. Everything seen square on from the side like that room cutaway, orthographic elevation with no perspective convergence. All items fully separate, large, with generous clear gaps on a perfectly solid medium neutral grey #808080 background even in the holes. No ground line, no cast shadow outside an object, no border, numbers or lettering. Flat even diffuse light, no directional colour cast or glows. Convey use, chipped corners, one repair, restrained hardware, avoid ornaments and gold. A companion STRUCTURE cutout sheet in the precise style and hues of references 4 and 5 with extra ways of making the same parts by other hands. On the left half TWO distinct long straight vertical ladders side by side, each with eight evenly spaced rungs, orthographic projection, parallel side rails and two iron hooks at the top overhanging to LEFT AND RIGHT. One has dark square cut oak rails with one replacement pale rung lashed in place, worn iron toes. The second is made of round poles with rope lashing at some joins and little red cloth repair. No bars above them. On the right half of page STACK four separated horizontal elements. Top, a single long low strip of three large dark slate blue floor slabs with a clean underside. Second a single long solid running course of dark cut blue-grey stone with a join mended with a butterfly iron cramp. Third a long timber beam with mortises, only one iron band at one end. Bottom a little open hatch lid facing us square-on, plain old dark oak boards, black hinges and iron ring pull at top, completely vertical rectangular lid WITHOUT frame or floor or hole. Leave space all round each piece, show no backgrounds.
```

### 6. [returnsill.png](source/returnsill.png)

Kept the closed stone surround with a continuous bottom reveal, dim plaster and rubbed wall. The flat green in the sheet marks the hole for the scripted cut. The far cavern comes from the earlier wall sheet. The surround fixes the floating ends but its lower edge can look like a ledge.

1. [m3-v3](../round4/source/m3-v3.png)
2. [w1](../round6/source/w1.png)
3. [w2-v3](../round6/source/w2-v3.png)
4. [reveals](source/reveals.png)
5. [returns9](source/returns9.png)

```text
Make one wide 3:2 production sheet of modular cutout parts. Use reference 1 for the specific hand-painted look, depths of blue slate and honey-worn dark oak, clear shapes, deep violet in the shadows, small irregular angled brush planes that describe a material, a slim ink-dark contour. Use references 2 and 3 for the very exact scale of brush marks, material handling and manner of laying out isolated objects. Everything seen square on from the side like that room cutaway, orthographic elevation with no perspective convergence. All items fully separate, large, with generous clear gaps on a perfectly solid medium neutral grey #808080 background even in the holes. No ground line, no cast shadow outside an object, no border, numbers or lettering. Flat even diffuse light, no directional colour cast or glows. Convey use, chipped corners, one repair, restrained hardware, avoid ornaments and gold. One companion wall sheet, matching references 4 and 5, correct an issue with the large recess in 4. LEFT HALF of page: one monumental round-headed broad high recessed viewing window ABOVE THE GROUND, an empty opening for a distant view, like the lower left of reference 4. I need the whole continuous flush frame, including a stone bottom reveal FITTED BETWEEN both lower corners. Deep cut into the wall showing underside of the arch and inside bevels, NO projecting sill or ledge, NO freestanding columns or capitals, no supports. Build the uneven rim out of cold blue grey stone keyed blocks, dark indigo inner cuts and a chip or two. No ornament. Entire hole filled with solid bright chroma green #00ff00 as a cutout mask. No green reflection. RIGHT HALF two separate large landscape rectangular flat wall samples. Upper one: very quiet undisturbed cool dark blue plaster over stone, like a shadowed surface behind a bunk, a few subtle broad facets, no chips. Lower one: a once washed slate blue wall with an irregular rubbed-off band revealing old stone in the corner, a couple of sparse clusters of scratched chalk tally marks left by inhabitants, one faded little handprint in clan red. No object, text, arches or columns on these two wall samples. No other objects.
```

### 7. [ab1-u.png](source/ab1-u.png)

Only repaint attempt, retained as a comparison. The warmer contacts around supper help. The people lost some facial drawing and the thickening around the fittings makes the kit look more manufactured. No second pass.

1. [ab1](source/ab1.png)

```text
Make exactly one very light paint pass over this supplied 2:1 panoramic cutaway. Keep the entire image, all four edges and dark margins unchanged, same exact composition at every point. This is a materials and shadows pass ONLY. Preserve the very specific angular hand-painted blue grey stone, dark oak, sharp outline and localized brush detail. Join the contact shadows at fittings, feet and stair nosings, give the people and the things a little of the local light on their edges and marry the timbers where they touch. Leave most of the picture untouched. Keep exactly these three light sources and their strengths: one cold window upper left, one lamp over the two little cooks and one door sconce at the bottom left. The right arched recess is unlit. Keep the quiet walls quiet, the colour accents and the dark corners. Every hanger, bracket, hook, stair tread, ladder and door must remain in exactly the same position with the same silhouette; keep both real gaps through the timber for the ladders and both ends of the stair on their precise marks. No new or removed objects or people, no new detailing, no added supports, no pillars or decoration, no atmospheric effects, no extra texture, no lettering or labels. Preserve the original width and height ratio.
```

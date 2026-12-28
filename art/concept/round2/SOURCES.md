# ART.C1   /   Round 2 sources

The built-in `image_gen.imagegen` tool made every picture. Each entry below records one call, its ordered image inputs, complete submitted prompt and disposition. Opaque output throughout (`transparent_background: false`). No seed, model version or quality setting was reported. The [source](source/) files are byte copies of the generator outputs. No hand edits.

## Reading and rebuilding the sheets

Run `node art/concept/round2/pick.mjs` from the repository root after `npm ci`. This extends the Round 1 script locally. Tested with Node 24.22.1, the repository’s locked puppeteer-core and local Chrome on Windows. Set `CHROME` to the executable outside the default Windows or Linux locations. All PNGs needed to rebuild are in this round's source folder. No network, regeneration or game build is involved in assembly.

- [C · Leads](pick-lead.png) uses the starting outfit for the 12 px test. View at 100%. The script keeps the Round 1 method. It ignores pixels within 18 of mid-grey in each channel for the small copies only, fits the full remaining outline with hair and props to 12 rows, averages colour and coverage, and repeats each pixel four times per axis for inspection. Grey marks inside the figure can disappear too. All six little figures share the same ground. The gear labels describe the lower row of each generated silhouette sheet. White seams and occasional internal gaps come from the generator.
- [D · Biomes](pick-biomes.png) shows each room at 648 × 432 and 162 × 108. The first input to each initial generation was B5. B7 also informed the forge and B8 the cellar.
- [E · Cast](pick-cast.png) places two full 1080 × 720 views side by side. I used the original B5 room for both. E2 takes the selected E1 as its first input. Both are full generated paintings, so texture and edge details also vary.
- [Review and limitations](../../../docs/stages/ART.C1/ROUND-2.md) are in the stage brief. No character or style is approved by inclusion here.

## Generation record

2026-12-28. There are 24 outputs, 18 used and six rejected. Unversioned files are the first attempt for that study. Later attempts have a version suffix. Each lead's colour sketch used A1, A2 and A4 together. Each silhouette pass used the corresponding new design or a previous generated sheet. I added the asymmetric horns to C6 so she would have a permanent outline if her gloves or light changed.

## [c1.png](source/c1.png)

Kept. The triple crest, long low fist and missing tooth make a brawler who looks back at you. The wraps almost match the brightness of her hair.

Inputs in order — [a1.png](../round1/source/a1.png), [a2.png](../round1/source/a2.png), [a4.png](../round1/source/a4.png).

```text
One rough full-body colour sketch for an original lead character. Square canvas, one person only, on uniform solid mid-grey (#808080) edge to edge. No ground line, cast shadow, scenery, graphics, captions or lettering. Full head to toes and all gear with a margin. The three reference pictures are strictly for the way people are drawn. Take the first's chunky anatomy, the second and third's expressive acting and bold mixed colours. Do not include any of those people or their props. Draw in that same hand: exaggerated compact cartoon proportions about three heads tall, large expressive face, emphatic hands, compressed legs, confident searching dark lines, broken dry brush strokes of colour over the drawing, visible scribbles, strong soft light against deep coloured shadow. Unfinished and lively, never smooth or glossy. An adult woman we'd want to follow into a dangerous dungeon, a real motive behind her expression. No armour. The scrapper. A low, forward rhombus of a woman. Muscular round shoulders, a very short waist, massive bare forearms, enormous square bandage-wrapped fists nearly the size of her head, braced stubby legs and chunky red work boots. Distinct head shape: a great explosive shock of pale butter-white hair rising in THREE jagged uneven peaks swept up and back like a breaking wave, shaved tight at the temple, one dark eyebrow split by an old nick. Warm umber skin, wide cheekbones, slightly crooked nose and a cocky lopsided grin with a missing tooth. Three-quarter toward the right. Already stepping between us and danger, she looks back to check we're still with her. Low near fist, far fist up by chin. Short petrol teal sleeveless work shirt over a deep purple undershirt, dark plum baggy trousers, a little vermilion sash and warm ivory wraps. Brightest mass is that white crest. Keep her sturdy, approachable and a little bruised, no weapon, no pinup.
```

## [c1-ink.png](source/c1-ink.png)

Kept. Three stances and three wardrobe changes. The hair keeps two clear points even when the pack covers the back one. The generated gear has white seams, particularly on the helmet.

Inputs in order — [c1.png](source/c1.png).

```text
Use the attached colour study as the exact identity reference. A ROUGH black silhouette test on a white landscape 3:2 page, exactly SIX separate full-body figures in a perfectly aligned 3 column x 2 row grid. Centre one in each equal cell, white margin on all sides. NO TEXT, no numbers, no dividers, no ground, no shadows. Six SOLID BLACK ink silhouettes of that same woman in profile or three-quarter view. Every part including face and hair is opaque black, no interior lines or shaded areas. Only sparing white negative space between limbs, props and straps. Keep all six complete from toe to hair. Preserve the reference's wildly compact proportions, tiny legs and signature outline in all SIX. TOP ROW: three different stances in her regular clothes, no added gear. First striding right with one giant wrapped fist high and one low like the reference, next loose stance hands at hips, then dropping to one knee to offer someone a hand up. Her mammoth fists, little wide boots, and THREE jagged sweeping peaks of hair must stand out in every pose. BOTTOM ROW: repeat her first standing or walking pose in three very different OUTFITS. Read the changes entirely from outer shape. BOTTOM LEFT: heavy mismatched armour with one gigantic spiky pauldron, one small pauldron, layered plate skirt and slab greaves, head bare. BOTTOM CENTRE: ridiculous bathrobe with sash ends, slippers and an upside-down metal colander as helmet, visible side handles and a few holes. Leave signature hair or head shape sticking out below or through it. BOTTOM RIGHT: a huge, unmistakable tall camping backpack with rolled bedroll lashed on top, no armour or helmet. Keep the head in front of the pack against white. Clear separation between neighbours.
```

## [c2.png](source/c2.png)

Kept. Even her first step feels heavy. The expression suggests she knows precisely how bad this is. The scarf is doing much of the visual work.

Inputs in order — [a1.png](../round1/source/a1.png), [a2.png](../round1/source/a2.png), [a4.png](../round1/source/a4.png).

```text
One rough full-body colour sketch for an original lead character. Square canvas, one person only, on uniform solid mid-grey (#808080) edge to edge. No ground line, cast shadow, scenery, graphics, captions or lettering. Full head to toes and all gear with a margin. The three reference pictures are strictly for the way people are drawn. Take the first's chunky anatomy, the second and third's expressive acting and bold mixed colours. Do not include any of those people or their props. Draw in that same hand: exaggerated compact cartoon proportions about three heads tall, large expressive face, emphatic hands, compressed legs, confident searching dark lines, broken dry brush strokes of colour over the drawing, visible scribbles, strong soft light against deep coloured shadow. Unfinished and lively, never smooth or glossy. An adult woman we'd want to follow into a dangerous dungeon, a real motive behind her expression. No armour. The tired professional. Build her like a very short soft pear that has settled into its boots. Narrow heavily sloping shoulders, bottom-heavy, huge trouser knees, big flat feet and a deep C-shaped slouch. Dark copper skin, heavy lids over kind eyes, long heavy nose, deep laugh lines. A big black coiled rope of hair knotted in one low heavy loop behind the head, grey streak, a few curls falling onto her forehead. Both hands sunk deep into the pockets of a worn blue-green jacket. Marigold yellow patched trousers and broad black clogs. A BRILLIANT scarlet knitted scarf wrapped high up to her chin, one very wide long notched tail streaming in a low gentle S to the left. Full profile heading right, she wearily takes the first step onto something dangerous so the rest of us don't have to. Looking down at the way ahead with a tired half smile. Her own stooped outline and deliberate weight tell her story. No weapon.
```

## [c2-ink.png](source/c2-ink.png)

Kept. The forked scarf and slouch carry, though the bedroll and hair merge and the scarf is almost lost behind the pack.

Inputs in order — [c2.png](source/c2.png).

```text
Use the attached colour study as the exact identity reference. A ROUGH black silhouette test on a white landscape 3:2 page, exactly SIX separate full-body figures in a perfectly aligned 3 column x 2 row grid. Centre one in each equal cell, white margin on all sides. NO TEXT, no numbers, no dividers, no ground, no shadows. Six SOLID BLACK ink silhouettes of that same woman in profile or three-quarter view. Every part including face and hair is opaque black, no interior lines or shaded areas. Only sparing white negative space between limbs, props and straps. Keep all six complete from toe to hair. Preserve the reference's wildly compact proportions, tiny legs and signature outline in all SIX. TOP ROW: three different stances in her regular clothes, no added gear. First slouched walking right with hands in pockets, next straightening for a tired stretch, then kneeling to check the ground. Heavy low loop of tied-back hair, long nose jutting out above chin and one thick scarf with a forked flowing end out behind her, round big bottom and sloping shoulders throughout. Keep the scarf in the three changes and let it trail out behind the pack. BOTTOM ROW: repeat her first standing or walking pose in three very different OUTFITS. Read the changes entirely from outer shape. BOTTOM LEFT: heavy mismatched armour with one gigantic spiky pauldron, one small pauldron, layered plate skirt and slab greaves, head bare. BOTTOM CENTRE: ridiculous bathrobe with sash ends, slippers and an upside-down metal colander as helmet, visible side handles and a few holes. Leave signature hair or head shape sticking out below or through it. BOTTOM RIGHT: a huge, unmistakable tall camping backpack with rolled bedroll lashed on top, no armour or helmet. Keep the head in front of the pack against white. Clear separation between neighbours. Keep all forms boldly filled in black, avoid interior decoration.
```

## [c3.png](source/c3.png)

Kept. Lanyard, jumper and white knuckles are incongruous with the axe. Her stance says she has made up her mind. The badge falls across the axe shaft.

Inputs in order — [a1.png](../round1/source/a1.png), [a2.png](../round1/source/a2.png), [a4.png](../round1/source/a4.png).

```text
One rough full-body colour sketch for an original lead character. Square canvas, one person only, on uniform solid mid-grey (#808080) edge to edge. No ground line, cast shadow, scenery, graphics, captions or lettering. Full head to toes and all gear with a margin. The three reference pictures are strictly for the way people are drawn. Take the first's chunky anatomy, the second and third's expressive acting and bold mixed colours. Do not include any of those people or their props. Draw in that same hand: exaggerated compact cartoon proportions about three heads tall, large expressive face, emphatic hands, compressed legs, confident searching dark lines, broken dry brush strokes of colour over the drawing, visible scribbles, strong soft light against deep coloured shadow. Unfinished and lively, never smooth or glossy. An adult woman we'd want to follow into a dangerous dungeon, a real motive behind her expression. No armour. The ordinary person out of her depth. A dense upright rectangle of a woman, all head, round knuckles and solid little legs with battered sensible loafers pointing determinedly apart. Head practically the width of her torso. Huge blunt flat-topped blueberry-black bob with a very wide FLIPPED OUT curl on either side at jaw height like a pair of sweeping wings, short crooked bangs. Big round tortoiseshell glasses magnify wide brown eyes, warm tan freckled face, clenched jaw and one brave set eyebrow. She swallowed her fear a second ago. Knobbly mustard yellow cardigan, teal blouse, violet cropped work trousers, a distinctive hot pink office lanyard and blank white badge. Three-quarter right. Gripping a red fire axe which feels new to her, both hands clearly wrapped around ONE diagonal wooden shaft, close at her waist. Blade beyond her right shoulder out in clear space, not blocking her face. No hat or other equipment. Emphasise her determination to go back for someone.
```

## [c3-ink.png](source/c3-ink.png)

Rejected. The axe and curls are clear but the head stays square to us even in the march. Tried a turn to expose the glasses in profile and a lower crouch.

Inputs in order — [c3.png](source/c3.png).

```text
Use the attached colour study as the exact identity reference. A ROUGH black silhouette test on a white landscape 3:2 page, exactly SIX separate full-body figures in a perfectly aligned 3 column x 2 row grid. Centre one in each equal cell, white margin on all sides. NO TEXT, no numbers, no dividers, no ground, no shadows. Six SOLID BLACK ink silhouettes of that same woman in profile or three-quarter view. Every part including face and hair is opaque black, no interior lines or shaded areas. Only sparing white negative space between limbs, props and straps. Keep all six complete from toe to hair. Preserve the reference's wildly compact proportions, tiny legs and signature outline in all SIX. TOP ROW: three different stances in her regular clothes, no added gear. First square and braced holding the fire axe with both hands, next warily peering around a corner with axe raised, then a determined march with it over one shoulder. Big angular bob with two hair wings curling UP at the ends, distinctive glasses, big head and wide little body. Keep BOTH big flared hair wings and projecting round glasses in all six. Leave the axe behind for the bottom row to test recognition. BOTTOM ROW: repeat her first standing or walking pose in three very different OUTFITS. Read the changes entirely from outer shape. BOTTOM LEFT: heavy mismatched armour with one gigantic spiky pauldron, one small pauldron, layered plate skirt and slab greaves, head bare. BOTTOM CENTRE: ridiculous bathrobe with sash ends, slippers and an upside-down metal colander as helmet, visible side handles and a few holes. Leave signature hair or head shape sticking out below or through it. BOTTOM RIGHT: a huge, unmistakable tall camping backpack with rolled bedroll lashed on top, no armour or helmet. Keep the head in front of the pack against white. Clear separation between neighbours. Keep all forms boldly filled in black, avoid interior decoration.
```

## [c3-ink-v2.png](source/c3-ink-v2.png)

Rejected. The crouch is good, but adding big white glasses and teeth to all six faces gives away who she is.

Inputs in order — [c3-ink.png](source/c3-ink.png), [c3.png](source/c3.png).

```text
Adjust the angles on the first rough silhouette sheet using the second image as the woman's design. Preserve six BLACK full-body silhouettes, two rows of three on white, each in its own equal cell, no lines between. Change the top middle, top right, lower left and lower right poses into a definite three-quarter view facing right so we see the outline of her nose, big glasses bulging past her forehead and her jutting determined chin. Preserve the thick black bob with the enormous kicked-out curls on both ends, chunky square torso and short wide legs. Keep the first row's three stances distinct: standing defiantly braced gripping axe in two hands, squatting low ready to spring with axe angled down to the ground, striding with the axe on one shoulder. Hold axe proud of the outline as much as possible. On the second row keep heavy mismatched armour, robe with colander and huge pack respectively and no axe. Keep the silhouettes simple, filled black with just a few narrow white separations for gear and glasses. Landscape 3:2 no lettering, no border.
```

## [c3-ink-v3.png](source/c3-ink-v3.png)

Kept. Clearer change of stance without face markings. The two wing tips survive all three changes even after the axe goes. In silhouette the bob can read as a pair of horns.

Inputs in order — [c3-ink-v2.png](source/c3-ink-v2.png).

```text
Fill all six faces entirely black. Remove the white teeth, all white glasses and all face details. Hair, glasses and faces must be seamless black silhouettes with NO interior marks inside the head at all. Keep the curl of the bob sticking up and out on either side exactly as it is. Keep colander holes on the helmet and the thin white negative spaces between the equipment, otherwise everything solid black ink. Do not change any poses, body types or the layout of these six rough silhouettes. Exact same six different full-body figures, three with axes in the top row and bottom row the armour, bathrobe with colander and giant pack. Pure black on white. No text, no grid lines. Same 3:2 page.
```

## [c4.png](source/c4.png)

Kept. Her pointing glove and gaze give her a destination. The two puffs, small wrench and more lightly built frame separate her from A1.

Inputs in order — [a1.png](../round1/source/a1.png), [a2.png](../round1/source/a2.png), [a4.png](../round1/source/a4.png).

```text
One rough full-body colour sketch for an original lead character. Square canvas, one person only, on uniform solid mid-grey (#808080) edge to edge. No ground line, cast shadow, scenery, graphics, captions or lettering. Full head to toes and all gear with a margin. The three reference pictures are strictly for the way people are drawn. Take the first's chunky anatomy, the second and third's expressive acting and bold mixed colours. Do not include any of those people or their props. Draw in that same hand: exaggerated compact cartoon proportions about three heads tall, large expressive face, emphatic hands, compressed legs, confident searching dark lines, broken dry brush strokes of colour over the drawing, visible scribbles, strong soft light against deep coloured shadow. Unfinished and lively, never smooth or glossy. An adult woman we'd want to follow into a dangerous dungeon, a real motive behind her expression. No armour. The young mechanic. A young adult apprentice who has spotted a way out. Keep the lift worker's powerful build from reference one but give her shorter shoulders, a smaller waist, big springy knees, huge boots and a much younger round face with a dimple and an eager, slightly nervous smile. Two HUGE fluffy round puffs of dark copper curly hair standing out either side of her head at DIFFERENT heights, pushed-up brass goggles with bright aqua lenses between them above her forehead. Deep brown skin. Bright turquoise cropped work jacket with rolled cuffs, deep indigo coveralls, one pink glove holding a single large but usable open-ended wrench low, the other pointing forward with a sudden idea. A fat glowing golden work lamp ON HER BELT at her hip, yellow underlight on chin. Right-facing energetic three-quarter profile leaning into a first step. No headlamp, no chin block and no giant wrench.
```

## [c4-ink.png](source/c4-ink.png)

Kept. The two puffs still bracket the colander and one remains above the bedroll. The repeated pointing pose helps the comparison but also gives away her identity.

Inputs in order — [c4.png](source/c4.png).

```text
Use the attached colour study as the exact identity reference. A ROUGH black silhouette test on a white landscape 3:2 page, exactly SIX separate full-body figures in a perfectly aligned 3 column x 2 row grid. Centre one in each equal cell, white margin on all sides. NO TEXT, no numbers, no dividers, no ground, no shadows. Six SOLID BLACK ink silhouettes of that same woman in profile or three-quarter view. Every part including face and hair is opaque black, no interior lines or shaded areas. Only sparing white negative space between limbs, props and straps. Keep all six complete from toe to hair. Preserve the reference's wildly compact proportions, tiny legs and signature outline in all SIX. TOP ROW: three different stances in her regular clothes, no added gear. First walking right pointing ahead, second kneeling to work low with her wrench, third looking back over her shoulder standing with both hands on hips. Very broad twin poofs of frizzy hair, one higher than the other, and low pushed-up goggles. Chunky knees, stubby boots, energetic and squat. Keep both poofs up and OUT either side in every costume. No wrench on the bottom row. BOTTOM ROW: repeat her first standing or walking pose in three very different OUTFITS. Read the changes entirely from outer shape. BOTTOM LEFT: heavy mismatched armour with one gigantic spiky pauldron, one small pauldron, layered plate skirt and slab greaves, head bare. BOTTOM CENTRE: ridiculous bathrobe with sash ends, slippers and an upside-down metal colander as helmet, visible side handles and a few holes. Leave signature hair or head shape sticking out below or through it. BOTTOM RIGHT: a huge, unmistakable tall camping backpack with rolled bedroll lashed on top, no armour or helmet. Keep the head in front of the pack against white. Clear separation between neighbours. Keep all forms boldly filled in black, avoid interior decoration.
```

## [c5.png](source/c5.png)

Kept. The raised eyebrows and sweat undermine the performance. The curl comes very close to the top edge. She shares C1's confident grin.

Inputs in order — [a1.png](../round1/source/a1.png), [a2.png](../round1/source/a2.png), [a4.png](../round1/source/a4.png).

```text
One rough full-body colour sketch for an original lead character. Square canvas, one person only, on uniform solid mid-grey (#808080) edge to edge. No ground line, cast shadow, scenery, graphics, captions or lettering. Full head to toes and all gear with a margin. The three reference pictures are strictly for the way people are drawn. Take the first's chunky anatomy, the second and third's expressive acting and bold mixed colours. Do not include any of those people or their props. Draw in that same hand: exaggerated compact cartoon proportions about three heads tall, large expressive face, emphatic hands, compressed legs, confident searching dark lines, broken dry brush strokes of colour over the drawing, visible scribbles, strong soft light against deep coloured shadow. Unfinished and lively, never smooth or glossy. An adult woman we'd want to follow into a dangerous dungeon, a real motive behind her expression. No armour. The natural on camera. Square planted feet, head tipped with a knowing grin, one eyebrow arched, performing a sweeping bow towards us with one short oversized arm reaching out palm up, other hand pressed to her heart. A strong stout hourglass with wide hips and very short chunky legs in cuffed trousers. Bold profile of the head: a monumental ONE-SIDED curly magenta pompadour, one solid extravagant forward roll like a great crest curling down on one side of her forehead and rising very high, shaved side above one ear. Rich dark plum shadow at the roots. Olive brown skin, strong diamond cheekbones, broad expressive mouth, a little gap between front teeth. Battered ink-blue fitted jacket with ONE flashy gold sunburst shoulder tassel, peacock green trousers, cream spats on ink boots. An old scrape on her cheek. Keeping her friends' spirits up while she is plainly frightened. Make her look at the viewer in a three-quarter stance, no camera, no top hat, no microphone.
```

## [c5-ink.png](source/c5-ink.png)

Rejected. The white hand reads like a cutout and the colander slips behind her hair. Tried to keep the curl and hat legible at once.

Inputs in order — [c5.png](source/c5.png).

```text
Use the attached colour study as the exact identity reference. A ROUGH black silhouette test on a white landscape 3:2 page, exactly SIX separate full-body figures in a perfectly aligned 3 column x 2 row grid. Centre one in each equal cell, white margin on all sides. NO TEXT, no numbers, no dividers, no ground, no shadows. Six SOLID BLACK ink silhouettes of that same woman in profile or three-quarter view. Every part including face and hair is opaque black, no interior lines or shaded areas. Only sparing white negative space between limbs, props and straps. Keep all six complete from toe to hair. Preserve the reference's wildly compact proportions, tiny legs and signature outline in all SIX. TOP ROW: three different stances in her regular clothes, no added gear. First bowing with one big palm outstretched as in the picture, then a broad strut waving, finally low curtsey with a hand behind her back. Keep the gigantic high forward-curling single roll of hair sweeping right over that little forehead, curvy solid stocky body, chunky boots and one splayed hand in all SIX, hair well clear of the hand and escaping from the colander's front edge. BOTTOM ROW: repeat her first standing or walking pose in three very different OUTFITS. Read the changes entirely from outer shape. BOTTOM LEFT: heavy mismatched armour with one gigantic spiky pauldron, one small pauldron, layered plate skirt and slab greaves, head bare. BOTTOM CENTRE: ridiculous bathrobe with sash ends, slippers and an upside-down metal colander as helmet, visible side handles and a few holes. Leave signature hair or head shape sticking out below or through it. BOTTOM RIGHT: a huge, unmistakable tall camping backpack with rolled bedroll lashed on top, no armour or helmet. Keep the head in front of the pack against white. Clear separation between neighbours. Keep all forms boldly filled in black, avoid interior decoration.
```

## [c5-ink-v2.png](source/c5-ink-v2.png)

Kept. The forward curl and lifted chin stand clear even with a pack. The exaggerated hook is more open than the curl in the colour study.

Inputs in order — [c5-ink.png](source/c5-ink.png), [c5.png](source/c5.png).

```text
First image is a rough six-silhouette page to correct, second is the woman's original painted design as a head shape and attitude reference. Keep same exact grid, same stances, all six whole solid-black silhouettes on white, same three outfits in bottom row. Fix these: the big curly crest of hair should visibly CURL out past the forehead and back like a breaking wave, preserve a gap between her face and tip of the curl. Show the bold outline of her nose and chin under the curl. Her chest hand must be BLACK, no white glove: just a tiny white seam to separate it. The kitchen colander on the bottom centre silhouette must be ON TOP of her head, with two handles, upside down bowl with white holes and the crest pouring out from underneath. In the back pack pose ensure a gap of white sky between the hair crest and the roll. Keep the stocky legs and theatrical bow. No lettering, no grey, no rendering, no added figures, no borders. 3:2 landscape.
```

## [c6.png](source/c6.png)

Kept. Broken horn and huge mittens give her a shape without a staff. Her mouth is buried in the collar and one horn is difficult to place in depth.

Inputs in order — [a1.png](../round1/source/a1.png), [a2.png](../round1/source/a2.png), [a4.png](../round1/source/a4.png).

```text
One rough full-body colour sketch for an original lead character. Square canvas, one person only, on uniform solid mid-grey (#808080) edge to edge. No ground line, cast shadow, scenery, graphics, captions or lettering. Full head to toes and all gear with a margin. The three reference pictures are strictly for the way people are drawn. Take the first's chunky anatomy, the second and third's expressive acting and bold mixed colours. Do not include any of those people or their props. Draw in that same hand: exaggerated compact cartoon proportions about three heads tall, large expressive face, emphatic hands, compressed legs, confident searching dark lines, broken dry brush strokes of colour over the drawing, visible scribbles, strong soft light against deep coloured shadow. Unfinished and lively, never smooth or glossy. An adult woman we'd want to follow into a dangerous dungeon, a real motive behind her expression. No armour. The quiet one. Tiny broad woman, a huddled pebble shape on short widely planted feet. A strikingly simple pale oval face with two watchful black eyes and a tiny stubborn mouth in the deep darkness of a very wide midnight-violet hood. Two stout pale, gently curving little horns grow SIDEWAYS from her temples through the hood, the one on our left broken short. Her permanent distinctive head contour. No mask. Enormous carmine red leather gauntlets like great oven mitts, almost knee length, with visible separate thumbs. Dark moss green quilted jacket under the hood and stubby teal boots. Knees bent, stepping out of the dark to the right, looking quietly back over her shoulder. One mitten holds a small intensely glowing golden lamp out ahead by its wire loop, the other reaches back inviting us along. Honey light glances across her cheek and gloves, darkness in the folds. No tall staff, no full length robe, no tail. Spooky but deeply trustworthy.
```

## [c6-ink.png](source/c6-ink.png)

Rejected. The hood acquired pot handles on the top row. A white mark inside the face stands in for a broken horn. Tried to move it to the edge.

Inputs in order — [c6.png](source/c6.png).

```text
Use the attached colour study as the exact identity reference. A ROUGH black silhouette test on a white landscape 3:2 page, exactly SIX separate full-body figures in a perfectly aligned 3 column x 2 row grid. Centre one in each equal cell, white margin on all sides. NO TEXT, no numbers, no dividers, no ground, no shadows. Six SOLID BLACK ink silhouettes of that same woman in profile or three-quarter view. Every part including face and hair is opaque black, no interior lines or shaded areas. Only sparing white negative space between limbs, props and straps. Keep all six complete from toe to hair. Preserve the reference's wildly compact proportions, tiny legs and signature outline in all SIX. TOP ROW: three different stances in her regular clothes, no added gear. First stepping right with the little hanging lamp held out, next crouching and shielding it, third looking back with it stretched up above her. Little broad pebble, huge round hood, one stubby broken horn and one long hooked side horn poking through the hood, two giant mittens as big as her head with a big single thumb each, short thick legs. All six must have both hood and distinctive protruding asymmetrical horns and enormous mittens. The colander sits on the hood between the horns. Put the light aside for the three changes in the lower row. BOTTOM ROW: repeat her first standing or walking pose in three very different OUTFITS. Read the changes entirely from outer shape. BOTTOM LEFT: heavy mismatched armour with one gigantic spiky pauldron, one small pauldron, layered plate skirt and slab greaves, head bare. BOTTOM CENTRE: ridiculous bathrobe with sash ends, slippers and an upside-down metal colander as helmet, visible side handles and a few holes. Leave signature hair or head shape sticking out below or through it. BOTTOM RIGHT: a huge, unmistakable tall camping backpack with rolled bedroll lashed on top, no armour or helmet. Keep the head in front of the pack against white. Clear separation between neighbours. Keep all forms boldly filled in black, avoid interior decoration.
```

## [c6-ink-v2.png](source/c6-ink-v2.png)

Kept. Only the centre gear change has a colander. The projection of the horn stub varies. It disappears into the pack in the last pose.

Inputs in order — [c6-ink.png](source/c6-ink.png), [c6.png](source/c6.png).

```text
Correct the FIRST image, an ink silhouette study of the little hooded woman in the SECOND image. Exactly six solid black silhouettes, same six poses and gear, same order and layout. FIX the heads. Each has the same simple dark fabric HOOD with a smooth dome top, clear point at back and TWO unmistakable black horns in the outer contour like a very uneven pair of parentheses: short broken horn sticking OUT to the left, curved long horn sticking OUT to the right. Absolutely solid black inside the head, no white hole, eye, face marks, tufts or hair. NO helmet, loops or cookware on any head EXCEPT bottom centre. ONLY bottom centre has the perforated colander sitting astride the hood between horns. Keep giant mitten thumbs, huge puffy hands clear of body with white gaps. Keep top row striding, crouching, raising lamp. Lower row armoured, bathrobe with colander, and huge pack respectively. Big black shapes, minimal white gaps for equipment. Page 3:2 landscape, white background, full body, no writing, no borders, same grid as first picture.
```

## [d1.png](source/d1.png)

Kept. A fossil runs along the ice wall. The seated guard and the stove hold their old spot and the socks are still standing. The fish is more prominent than intended.

Inputs in order — [b5.png](../round1/source/b5.png).

```text
A rough 3:2 landscape mood sketch. The FIRST reference is the anchor for drawing, lighting, materials, structure and figure scale. Keep its straight side-on underground guard room, front wall removed, both complete storeys seen at once, one ladder just left of centre through a hatch, weapon racks, one small stocky adult guard with a funny problem. Use the same dry toothy gouache, firm broken ink and chalk hatching, precise silhouettes, rubbed light on rough stone as in that reference. Dark corners but clearly readable middle values, deep overlapping planes and soft reflected light on crisp edges. Details in clusters with quiet space between. No airbrush, wobbly contours, rounded cute mascot, miniature model, isometric view, frame or lettering. Unfinished brushwork, a colour study. Keep this exact frozen barracks arrangement, including clumps of icicles, bunk beds, the comedy of stiff upright frozen socks on the beds, the man in the lower right thawing his boots by the round stove, his breath, his red nose, the unlit hanging lamp and the mess table. Change the WALLS: above and between the bunks a single colossal ancient fish fossil frozen into a striated glacier, long fan of ribs and one gaping skull with a glassy eye socket, following the vault in subtle relief. It is part of the blue wall, no living creature. Lower wall is cracked glacial masonry with glinting frost seams. Ice of desaturated midnight blue, pale glacial turquoise in the cracks, a dull ochre blanket. Let the stove be the one strong vermilion-orange light against the cold, its red bounce grazing the guard's face and bench and shining on the icy floor. The man and his stove are the focal point, leave room around them.
```

## [d2.png](source/d2.png)

Rejected. Frozen socks carried over onto the bunks, and the heat was all in a furnace with no visible lava.

Inputs in order — [b5.png](../round1/source/b5.png), [b7.png](../round1/source/b7.png).

```text
A rough 3:2 landscape mood sketch. The FIRST reference is the anchor for drawing, lighting, materials, structure and figure scale. Keep its straight side-on underground guard room, front wall removed, both complete storeys seen at once, one ladder just left of centre through a hatch, weapon racks, one small stocky adult guard with a funny problem. Use the same dry toothy gouache, firm broken ink and chalk hatching, precise silhouettes, rubbed light on rough stone as in that reference. Dark corners but clearly readable middle values, deep overlapping planes and soft reflected light on crisp edges. Details in clusters with quiet space between. No airbrush, wobbly contours, rounded cute mascot, miniature model, isometric view, frame or lettering. Unfinished brushwork, a colour study. Lava forge. Use the SECOND reference for the diagonal thrust of the light through bars at lower LEFT only. Resist the red monochrome. In the first picture's drawing style, make this a hot guard post carved out of dark violet and oxblood columnar basalt. A brilliant white-gold and tangerine furnace mouth casts a confined triangle of red light past the iron ladder over a heavy anvil and a broad steel work table. One comically stout guard in a soot-dark apron with huge tongs delicately toasts one absurdly small marshmallow on a very long skewer by that inferno. Give the small white morsel a clear silhouette. The quiet upper loft with iron bunks and a hanging row of spare helmets catches a COOL turquoise shaft of light through a high grate at the upper right. The wall is an ancient hammered bronze relief of a huge sleeping bull's head whose nostrils are steam vents, half lost in the masonry. A heavy chain and hook. Hues in the shadows, real directional light, no wash of red everywhere, no floating embers everywhere.
```

## [d2-v2.png](source/d2-v2.png)

Kept. A glowing fissure under the floor and a cyan shaft over bare bunks. The little white marshmallow is very close in value to the flame.

Inputs in order — [d2.png](source/d2.png), [b5.png](../round1/source/b5.png).

```text
Edit the FIRST picture, a rough 3:2 sketch of a lava forge. Preserve its layout, ladder, humorous single smith with his tongs roasting a marshmallow at the blazing furnace, tables, anvil, bronze bull steam vents, tools, left red and upper right cyan lighting. Keep the rough broken chalk and firm brushwork in keeping with the SECOND reference, supplied only for painting style. Remove both sets of upright socks from the upper right beds and leave folded blankets there. No boots on beds or ice. Crack the rock at the very bottom below the cut edge of the floor to show a narrow trickling ribbon of glowing molten lava, yellow-white inside and red at its crusty black edges. Let just a little of this glow bounce up on the stones. Keep most of the stone dark and cool by comparison and the furnace the brightest point. No other changes, no added people or text.
```

## [d3.png](source/d3.png)

Kept. Crisper architecture than B8, warm gills against blue stone with a plum edge. The glassware, barrels and roots make this the busiest room.

Inputs in order — [b5.png](../round1/source/b5.png), [b8.png](../round1/source/b8.png).

```text
A rough 3:2 landscape mood sketch. The FIRST reference is the anchor for drawing, lighting, materials, structure and figure scale. Keep its straight side-on underground guard room, front wall removed, both complete storeys seen at once, one ladder just left of centre through a hatch, weapon racks, one small stocky adult guard with a funny problem. Use the same dry toothy gouache, firm broken ink and chalk hatching, precise silhouettes, rubbed light on rough stone as in that reference. Dark corners but clearly readable middle values, deep overlapping planes and soft reflected light on crisp edges. Details in clusters with quiet space between. No airbrush, wobbly contours, rounded cute mascot, miniature model, isometric view, frame or lettering. Unfinished brushwork, a colour study. Fungus cellar. The SECOND reference supplies the curved ribs of the architecture and that one great mushroom cluster pushing through the table at lower right with a ridiculous little guard trying to chop it down with a hatchet. Reinterpret this in the FIRST reference's crisp tactile drawing and brush marks. Insist on colour separation: cold deep PETROL BLUE stone in the shadows, giant old ivory rib bones forming the voussoirs, mossy green growth, glowing sulphur-yellow undersides of big mushrooms casting warm yellow light UP, and a bold red-violet accent of plum shelf fungus climbing just one wall. The lone cranky guard has a small scarlet cap. Slender iron rung ladder. In the loft, casks on cradles, a few outsized misshapen bottles and a thick root prying blocks apart, restful dark middle. Two sentry spears, abandoned lamp knocked askew, stools. Keep the left wall and guard readable at a distance, no haze, avoid a green filter. No ice or stove.
```

## [d4.png](source/d4.png)

Kept. The guard poking at the dripping socks has an audience of stone faces. Warm pools, a quiet gallery and bare arches for comparison with the other three.

Inputs in order — [b5.png](../round1/source/b5.png).

```text
A rough 3:2 landscape mood sketch. The FIRST reference is the anchor for drawing, lighting, materials, structure and figure scale. Keep its straight side-on underground guard room, front wall removed, both complete storeys seen at once, one ladder just left of centre through a hatch, weapon racks, one small stocky adult guard with a funny problem. Use the same dry toothy gouache, firm broken ink and chalk hatching, precise silhouettes, rubbed light on rough stone as in that reference. Dark corners but clearly readable middle values, deep overlapping planes and soft reflected light on crisp edges. Details in clusters with quiet space between. No airbrush, wobbly contours, rounded cute mascot, miniature model, isometric view, frame or lettering. Unfinished brushwork, a colour study. A plain old stone hall in an everyday dungeon, same world as the reference. No ice, snow, cold stove or frozen socks. Blue slate shadow against warm honey and copper lamp pools, a few muted madder-red and faded teal textiles. Every block is solid. Broad timeworn limestone arches, a few of the huge keystones overhead carved into battered stern faces with drip-stained noses. Worn banners, lime patches, a row of old height notches in a pillar. Simple empty upper guard walk over a mess hall. A brass hanging lamp above a mess table just right of centre. Below, the one small glum guard uses the point of his absurdly tall spear to hang up a row of distinctly pink wet socks on a low line beside the warm lamp. Dark bench, one rack of halberds, earthen beer jug. Second much dimmer lamp in the upper left. Long soft-edged shadows, all parts firm and sketchy, most of the room at rest. Nothing supernatural, no lava, no plants.
```

## [e1.png](source/e1.png)

Rejected. The mechanic and particularly the grandmother occupy too much of the lower storey. The local colour is already quite bright, narrowing the comparison.

Inputs in order — [b5.png](../round1/source/b5.png), [a1.png](../round1/source/a1.png), [a2.png](../round1/source/a2.png), [a4.png](../round1/source/a4.png).

```text
A 3:2 wide rough painted mood sketch. Use image one as the room, composition, camera and painting style. Keep the entire two-storey icy underground barracks side on: beds, frozen socks, ladder, cold blue walls and icicles, mess table, one red stove far right and its reflected light. Remove its original man. Add ONLY the THREE specific adult women in images two, three and four, preserving their unmistakable exaggerated heads, short legs, bodies, signature props, expressions and colours. Each woman from hair to boot is about ONE QUARTER of the whole picture height, just over half of one storey's height. Full bodies. Leave air around them. A small story across the two floors.
Upper floor just right of ladder: the tiny pointy courier from image three, complete with her huge yellow pack, dangling teapot, thin knees and pink flipper shoes, high stepping cautiously along the icy loft, looking down. Lower floor, left of the table: the stocky square-jawed mechanic from picture two in orange with a big lit headlamp and a heavy wrench, crouched trying to loosen a frozen floor bolt. Lower right by the stove: the impossibly round old lady from picture four, spiral of white hair, glasses, raspberry dress and chartreuse bag. She warms the point of her folded umbrella with a disdainful look at the stove. No other people.
Repaint the people IN the room, using exactly its rough chalk and dry gouache textures broken by crisp ink hatching, dark cold blue ambient shadows falling on the people just as on the stone. Stove glow on grandmother's cheek, ice bounce under boots, contact shadows, one tiny warm lens. Restrained local colours submerged in cold blue. No cutout look. Keep details rough and edges firm, no letters, captions, panels or borders.
```

## [e1-v2.png](source/e1-v2.png)

Kept. The figures now span about 26–28% of the height in these poses, counting the courier's load. Cold blue and red bounced light reach the paint on the people.

Inputs in order — [e1.png](source/e1.png), [b5.png](../round1/source/b5.png), [a1.png](../round1/source/a1.png), [a2.png](../round1/source/a2.png), [a4.png](../round1/source/a4.png).

```text
Edit FIRST image only. The SECOND reference is the frozen room painting style and darkness to match. Last three are identity guides only. Keep the exact 3:2 room, both storeys, composition, views, beds, stove, socks, lamp, ladder, furniture, ice floor and camera. Same three adults in the same positions, with the same props and actions. Keep the courier upstairs as is in size. Scale down the two women DOWNSTAIRS around their feet: the old lady to THREE QUARTERS her current height, the mechanic to FIVE SIXTHS her current height. Keep them planted on the floor, the old woman still close enough to the stove to warm her umbrella, the mechanic still using the wrench at the floor bolt. The top of grandmother's hair should be LEVEL with the bottom edge of the unlit pendant light. All three should be about one quarter of the entire image height, with their cartoon proportions and silhouettes unchanged.
Most importantly, render ALL THREE people with the room's own chalk and broken pigment, visibly INSIDE its cold night shadows, like the little guard in image two. Darken their unlit sides, let the frosty blue shadows swallow some of the outlines. Blue reflected light up the legs, visible grounded contact shadows, dramatic red light from stove along the right side of the smaller grandmother, pale warm glint from the forehead lamp on the bolt. Retain muted local colour. Rough dry painted sketch, firm edges, no soft filter, no graphic overlays. NO guard and no fourth figure. No writing.
```

## [e2.png](source/e2.png)

Kept. Same placement and actions as E1, with much brighter faces and saturated clothes. Compare the coats, gloves and shoes. The underlying room also changes slightly in texture.

Inputs in order — [e1-v2.png](source/e1-v2.png), [a1.png](../round1/source/a1.png), [a2.png](../round1/source/a2.png), [a4.png](../round1/source/a4.png), [b5.png](../round1/source/b5.png).

```text
Edit only the people in the FIRST image. This is a matched-pair colour experiment. Preserve the entire composition of image one very closely, 3:2 landscape side-on frozen two-floor barracks, the exact deep cold darkness and chalky rough hatching of the stone, every room detail, same camera angle, framing, same placement and scale. Last reference is background style only. Do NOT add anyone. Preserve the three poses and actions EXACTLY as in first image: courier stepping right on upper level, mechanic crouched turning bolt to left of ladder, grandmother warming umbrella by stove, all just over one quarter of picture height.
ONE deliberate visible change: draw the three characters MUCH BRIGHTER and cleaner edged, with the bold saturated local colour of the three supplied full body colour studies in the middle. Distinct warm bright foreground character painting over deep blue shadowy backdrop. Clean confident dark contour, bright cream highlights, fewer texture marks inside figures. Mechanic vivid tangerine suit, cobalt gloves and white headlamp. Courier lemon yellow pack, pink legs and shoes, plum bedroll. Grandmother brilliant white bun, bright raspberry dress, lime purse. Lift the brightness and clarity of shadow on the people themselves, independently of the dark environment, so the three figures pop at thumbnail scale. Keep existing contact shadows and stove. No halos or sticker borders, no change in size, no change to the room lighting, no changes outside the figures. Rough painterly study. No text.
```

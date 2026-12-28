# ART.C1   /   Round 3 sources

The built-in `image_gen.imagegen` tool made every picture. Each entry below records one call, its ordered image inputs, complete submitted prompt and disposition. Opaque output throughout (`transparent_background: false`). No seed, model version or quality setting was reported. The [source](source/) files are byte copies of the generator outputs. No hand edits.

[Brief](../../../docs/stages/ART.C1/ROUND-3.md) · [Round 2 sources](../round2/SOURCES.md) · [Round 1 sources](../round1/SOURCES.md)

There were 35 calls in round 3. The four sheets use 21 of those pictures and the unchanged D1. All 14 rejected attempts are alongside the selections. Entries are grouped by subject. Some early colour attempts supplied the poses for silhouettes before the 12 px comparison prompted a second pass on F3, F4 and F6.

## Assembly

From the repository root with Node 24, the locked dependencies (`npm ci`) and local Chrome, run `node art/concept/round3/pick.mjs`. Set `CHROME` to the executable path if needed. The script reads the selected PNGs, places whole images at their original aspect ratios and labels the comparisons. Each G row is a single generated picture. H shows the same room at 648 × 432 and 162 × 108. I leads with the far view at 1:1.

Only the 12 px test copies on F have the grey keyed out. The script uses the same threshold and area averaging as round 2, including the equipment in the measured height. Each tile is used twice at true size and once at 4× with nearest-neighbour scaling. Grey-like marks in the drawing can drop out along with the background. No manual corrections.

## [d1.png](source/d1.png)

Unchanged comparison. Byte copy of [D1](../round2/source/d1.png) for the self-contained room sheet. No new generation. Original input [B5](../round1/source/b5.png). Original prompt below.

```text
A rough 3:2 landscape mood sketch. The FIRST reference is the anchor for drawing, lighting, materials, structure and figure scale. Keep its straight side-on underground guard room, front wall removed, both complete storeys seen at once, one ladder just left of centre through a hatch, weapon racks, one small stocky adult guard with a funny problem. Use the same dry toothy gouache, firm broken ink and chalk hatching, precise silhouettes, rubbed light on rough stone as in that reference. Dark corners but clearly readable middle values, deep overlapping planes and soft reflected light on crisp edges. Details in clusters with quiet space between. No airbrush, wobbly contours, rounded cute mascot, miniature model, isometric view, frame or lettering. Unfinished brushwork, a colour study. Keep this exact frozen barracks arrangement, including clumps of icicles, bunk beds, the comedy of stiff upright frozen socks on the beds, the man in the lower right thawing his boots by the round stove, his breath, his red nose, the unlit hanging lamp and the mess table. Change the WALLS: above and between the bunks a single colossal ancient fish fossil frozen into a striated glacier, long fan of ribs and one gaping skull with a glassy eye socket, following the vault in subtle relief. It is part of the blue wall, no living creature. Lower wall is cracked glacial masonry with glinting frost seams. Ice of desaturated midnight blue, pale glacial turquoise in the cracks, a dull ochre blanket. Let the stove be the one strong vermilion-orange light against the cold, its red bounce grazing the guard's face and bench and shining on the icy floor. The man and his stove are the focal point, leave room around them.
```

## [f1.png](source/f1.png)

Kept. The high scarf makes a broad red band even in shadow. The slouch and the look down her nose survive the extra cloth.

Inputs in order — [c2.png](../round2/source/c2.png), [c3.png](../round2/source/c3.png).

```text
Rough colour study, one original adult human protagonist. Square page with a single complete figure, full body head to toe, margin on all sides. Uniform plain middle grey #808080, no floor or cast shadow, no words, no other panels. Follow the two references closely for the artist's hand: confident loose charcoal contours, opaque strokes of colour over lively drawing, some stray sketch marks, deep coloured shadows, strong light on the face. Let cloth read in big patches, keep it rough. A substantial cartoon head, very expressive human face, hands and shoes. Exaggerate shape, avoid normal proportions or long thin stretching. Quietly capable, worn, humour in the reaction. No hero grin or swagger. No armour. Clear silhouette in three-quarter or profile towards the right. Refine ONLY the first reference. It is essential to keep this exact tired professional woman: same dark copper face, half closed eyes and long heavy nose, broad bottom-heavy pear shape, very short sturdy legs, long slouching forward step right, hands sunk in the pockets of that patched sea-green jacket, same battered shoes, the mustard trousers, the worn smile in profile, the heavy low bun with loose curls. Keep her unmistakable white hair streak a little broader. Let her great knitted SCARLET red scarf be her most visible feature. A broad pure vermilion band up under the nose and trailing behind her almost horizontally in one clear thick forked wave with grey space between it and the elbow. Bright red even on the dark side, the biggest splash of chroma HIGH in the design. She knows this route, has had a very long night and is still going first. Preserve her quiet gaze. The second reference is paint handling only. No new accessories.
```

## [f1-ink.png](source/f1-ink.png)

Rejected. The spiked shoulder disappeared inside the outline, leaving white lines to describe the plate.

Inputs in order — [f1.png](source/f1.png).

```text
Use the attached colour study as the exact identity reference. A ROUGH black silhouette test on a white landscape 3:2 page, exactly SIX separate full-body figures in a perfectly aligned 3 column x 2 row grid. Centre one in each equal cell, white margin on all sides. NO TEXT, no numbers, no dividers, no ground, no shadows. Six SOLID BLACK ink silhouettes of that same woman in profile or three-quarter view. Every part including face and hair is opaque black, no interior lines or shaded areas. Only sparing white negative space between limbs, props and straps. Keep all six complete from toe to hair. Preserve the reference's distinctive exaggerated proportions, head, leg length and signature outline in all SIX. TOP ROW: three different stances in her regular clothes, no added gear. Left marching just like the reference, centre idling with knees bent and both hands in pockets, right leaning out with hand shading eyes. Always show her big low bun, curling loose forelock, downturned nose, thick scarf trailing to the LEFT in two short tails, her very short legs and billowing trousers. BOTTOM ROW: repeat her first standing or walking pose in three very different OUTFITS. Read the changes entirely from outer shape. BOTTOM LEFT: heavy mismatched armour with one gigantic spiky pauldron, one small pauldron, layered plate skirt and slab greaves, head bare. BOTTOM CENTRE: ridiculous bathrobe with sash ends, slippers and an upside-down metal colander as helmet, visible side handles and a few holes. Leave signature hair or head shape sticking out below or through it. BOTTOM RIGHT: a huge, unmistakable tall camping backpack with rolled bedroll lashed on top, no armour or helmet. Keep the head in front of the pack against white. Clear separation between neighbours.
```

## [f1-ink-v2.png](source/f1-ink-v2.png)

Kept. The new shoulder projects past the scarf. The spikes almost reach the margin and the big one might be too much.

Inputs in order — [f1-ink.png](source/f1-ink.png), [f3-ink.png](source/f3-ink.png).

```text
Change just the ARMOUR silhouette, lower LEFT on the FIRST sheet. Exaggerate the outside contour: one especially large round armoured shoulder bell projects far to the left of her body with three long spikes in solid BLACK protruding way out against the WHITE background past the scarf and just below it. The second sheet is a guide ONLY to projecting black spikes on the pauldron. Keep the first sheet's exact woman with her bun, swooping forelock, nose, scarf and short legs, identical stances and outfits across the 3 by 2 grid. All faces and bodies solid black, just a few thin gaps at equipment edges. Same white background 3:2, no letters. Keep all six figures perfectly separate and complete.
```

## [f2.png](source/f2.png)

Rejected. The generator dropped the lanyard entirely and the set brows pushed her towards anger. Used only as a colour guide on the retry.

Inputs in order — [c3.png](../round2/source/c3.png), [c2.png](../round2/source/c2.png).

```text
Rough colour study, one original adult human protagonist. Square page with a single complete figure, full body head to toe, margin on all sides. Uniform plain middle grey #808080, no floor or cast shadow, no words, no other panels. Follow the two references closely for the artist's hand: confident loose charcoal contours, opaque strokes of colour over lively drawing, some stray sketch marks, deep coloured shadows, strong light on the face. Let cloth read in big patches, keep it rough. A substantial cartoon head, very expressive human face, hands and shoes. Exaggerate shape, avoid normal proportions or long thin stretching. Quietly capable, worn, humour in the reaction. No hero grin or swagger. No armour. Clear silhouette in three-quarter or profile towards the right. Refine ONLY the first reference, the same woman as drawn. Keep the very broad blue-black bob kicked up in curls on both sides, short bangs, giant round glasses, freckles, jutting jaw, frightened brown eyes with determined brows, office lanyard, teal blouse, purple cropped trousers, little flat shoes. Same planted stance leaning a hair forward and bracing that single red fire axe diagonally with two hands. Tuck the hot pink lanyard and blank badge BEHIND the wooden axe shaft. Let a very SATURATED SUNFLOWER YELLOW cardigan be her big high identifying shape. Two broad clearly visible sunny yellow shoulders below the hair, ribbed cuffs, keep even the shaded shoulder gold. Quiet warm light on the cheek. A woman who has just decided she's going back for somebody and is scared stiff. Keep compact and sturdy, her actual face, no makeover. Second reference only for drawing compatibility.
```

## [f2-ink.png](source/f2-ink.png)

Rejected. White lanyards, blade handles and an almost white helmet gave the shapes too much help.

Inputs in order — [f2-v2.png](source/f2-v2.png).

```text
Use the attached colour study as the exact identity reference. A ROUGH black silhouette test on a white landscape 3:2 page, exactly SIX separate full-body figures in a perfectly aligned 3 column x 2 row grid. Centre one in each equal cell, white margin on all sides. NO TEXT, no numbers, no dividers, no ground, no shadows. Six SOLID BLACK ink silhouettes of that same woman in profile or three-quarter view. Every part including face and hair is opaque black, no interior lines or shaded areas. Only sparing white negative space between limbs, props and straps. Keep all six complete from toe to hair. Preserve the reference's distinctive exaggerated proportions, head, leg length and signature outline in all SIX. TOP ROW: three different stances in her regular clothes, no added gear. Always maintain her wide dark bob with the very pronounced curls flipping up and out like wings on both sides of her head. Hair merges seamlessly with the face, every head pure black including glasses and eyes. Top left braced with fire axe poised out to the right, centre hurrying forward with axe low, right leaning back with axe overhead. Preserve hair wings and big knuckles in every single outfit. BOTTOM ROW: repeat her first standing or walking pose in three very different OUTFITS. Read the changes entirely from outer shape. BOTTOM LEFT: heavy mismatched armour with one gigantic spiky pauldron, one small pauldron, layered plate skirt and slab greaves, head bare. BOTTOM CENTRE: ridiculous bathrobe with sash ends, slippers and an upside-down metal colander as helmet, visible side handles and a few holes. Leave signature hair or head shape sticking out below or through it. BOTTOM RIGHT: a huge, unmistakable tall camping backpack with rolled bedroll lashed on top, no armour or helmet. Keep the head in front of the pack against white. Clear separation between neighbours.
```

## [f2-ink-v2.png](source/f2-ink-v2.png)

Kept. Her hair still kicks out from under that colander. The three stances and axe angles separate clearly even without a face or badge.

Inputs in order — [f2-ink.png](source/f2-ink.png), [f4-ink.png](source/f4-ink.png).

```text
Correct the FIRST silhouette sheet ONLY. Make the white lanyards and ID passes disappear into solid black. Fill the white axe handles black. The kitchen colander on the bottom middle figure needs to be BLACK with a few tiny white holes just like the second reference. Fill the white spikes of armour in and make them project against white. Three-by-two grid, landscape 3:2. Same SIX complete solid black figures on white. All six faces remain entirely black, NO white features inside the head, no grey or shading. Keep the characteristic sweep of her hair. Three stances with axe above and armour, bathrobe with colander, and tall backpack below, in order. Keep outer shapes, placement and spacing as close as possible. No change to the character. Second sheet ONLY for the amount of white space to leave around gear edges. No text.
```

## [f2-v2.png](source/f2-v2.png)

Kept. Raised brows and the work pass came back. As in C3 the badge hangs over the axe handle.

Inputs in order — [c3.png](../round2/source/c3.png), [f2.png](source/f2.png), [c2.png](../round2/source/c2.png).

```text
Square full body rough colour character sketch, ONE single figure on plain mid grey. Preserve the FIRST image's exact woman including the HOT PINK OFFICE LANYARD, big V of pink ribbon clearly visible on her teal chest and a large blank white ID badge at the end of it. Keep this essential object in clear view. Keep the first image's pose, ridiculously wide kicked-out curls of black-purple bobbed hair, round glasses, human face, little bangs, big eyes, short legs wide apart, both hands holding a single red fire axe low at her waist. No other tools. The second picture got the saturated SUNFLOWER YELLOW cardigan right but lost her work pass and made her too angry. Bring back the first image's worried determination. Wide brown eyes, freckles, eyebrows angled UP with worry, tense mouth, holding her ground despite second thoughts. Keep cardigan bright, violet cropped trousers, worn shoes. Life in the strokes, some stray searching lines. Stout emphatic cartoon shapes. Third picture for style only. All in frame, from hair to toes. No floor, shadow or writing.
```

## [f3.png](source/f3.png)

Rejected for colour after the first assembled sheet. The cyan survived the reduction but the plum coat almost vanished into the ground. Kept as the pose reference.

Inputs in order — [c2.png](../round2/source/c2.png), [c3.png](../round2/source/c3.png).

```text
Rough colour study, one original adult human protagonist. Square page with a single complete figure, full body head to toe, margin on all sides. Uniform plain middle grey #808080, no floor or cast shadow, no words, no other panels. Follow the two references closely for the artist's hand: confident loose charcoal contours, opaque strokes of colour over lively drawing, some stray sketch marks, deep coloured shadows, strong light on the face. Let cloth read in big patches, keep it rough. A substantial cartoon head, very expressive human face, hands and shoes. Exaggerate shape, avoid normal proportions or long thin stretching. Quietly capable, worn, humour in the reaction. No hero grin or swagger. No armour. Clear silhouette in three-quarter or profile towards the right. Use the faces in the references for drawing manner only. The washed-up veteran, a middle-aged human MAN. Tallest of the group, spare and rangy, a folded jackknife shape, broad bony shoulders stooping over birdlike thin shins and big worn brogues. About four and a half heads high, fit the whole silhouette. Long rumpled aubergine trench coat with its tails kicking outward behind, both hands deep in pockets, dented knees, one foot dragging. A big battered angular face, broken nose, weary stubble, bags under the eyes, narrow triangular sideburns, streaks of white at the temples of dark swept back hair, long expressive chin tucked down. He lifts just one eyebrow at the danger, resigned, not amused. Main recognition feature: a thick brilliant electric CYAN scarf, high wrapped collar around his long neck, a single long square end thrown back over the shoulder with a kink in it. Rich teal and purple shadows. One tiny warm brass accent. No sword, no hat.
```

## [f3-ink.png](source/f3-ink.png)

Kept. The long stride, windblown coat and angular scarf survive. The hand on the pack strap is a white cutout.

Inputs in order — [f3.png](source/f3.png).

```text
Use the attached colour study as the exact identity reference. A ROUGH black silhouette test on a white landscape 3:2 page, exactly SIX separate full-body figures in a perfectly aligned 3 column x 2 row grid. Centre one in each equal cell, white margin on all sides. NO TEXT, no numbers, no dividers, no ground, no shadows. Six SOLID BLACK ink silhouettes of that same man in profile or three-quarter view. Every part including face and hair is opaque black, no interior lines or shaded areas. Only sparing white negative space between limbs, props and straps. Keep all six complete from toe to hair. Preserve the reference's distinctive exaggerated proportions, head, leg length and signature outline in all SIX. TOP ROW: three different stances in his regular clothes, no added gear. Keep the rangy middle aged man's stoop, scruffy hair, angular nose, long tails of the coat, large shoes and slender ankles. A flapping scarf trails back in one broad zigzag. Left striding in wind, centre standing hands in pockets facing us, right tiptoeing forward looking back. BOTTOM ROW: repeat his first standing or walking pose in three very different OUTFITS. Read the changes entirely from outer shape. BOTTOM LEFT: heavy mismatched armour with one gigantic spiky pauldron, one small pauldron, layered plate skirt and slab greaves, head bare. BOTTOM CENTRE: ridiculous bathrobe with sash ends, slippers and an upside-down metal colander as helmet, visible side handles and a few holes. Leave signature hair or head shape sticking out below or through it. BOTTOM RIGHT: a huge, unmistakable tall camping backpack with rolled bedroll lashed on top, no armour or helmet. Keep the head in front of the pack against white. Clear separation between neighbours.
```

## [f3-v2.png](source/f3-v2.png)

Kept. The lighter coat separates from the dark ground and the cyan has room to read. He still shares a streak, stoop and scarf with F1.

Inputs in order — [f3.png](source/f3.png), [c2.png](../round2/source/c2.png), [c3.png](../round2/source/c3.png).

```text
Rough square full-body colour sketch on even mid-grey of the very same washed-up veteran in image one. Keep his exact face, stubble, stoop, tired eyes, hair, hands in pockets, rumpled long coat blowing in the wind and rangy cartoon walk, thin ankles and huge scuffed shoes. Just refine the light and colour so he reads against dark scenery when reduced to a tiny mark. Very high-key, big bright pool of sunlight across shoulder, high cheek, sleeve and one side of the long coat, which is now faded dusty lilac lined dark plum. Make the single zigzag strip of his scarf big and brilliant clear electric CYAN across his shoulders and his neck, also the tail. Keep his trousers soft light tan. Punchy confidence of line, suggest detail very loosely. A little warmth around those resigned eyes. Last two images only to guide cartoon proportions and drawing. Uniform plain medium grey background edge to edge. No ground or shadow or words. Just one entire man from hair to toes inside the picture.
```

## [f4.png](source/f4.png)

Rejected for colour after the first assembled sheet. At 12 px the lime shirt went mustard, close to F2. He also held the bar like a weapon. Used for the silhouettes and for his expression.

Inputs in order — [c2.png](../round2/source/c2.png), [c3.png](../round2/source/c3.png).

```text
Rough colour study, one original adult human protagonist. Square page with a single complete figure, full body head to toe, margin on all sides. Uniform plain middle grey #808080, no floor or cast shadow, no words, no other panels. Follow the two references closely for the artist's hand: confident loose charcoal contours, opaque strokes of colour over lively drawing, some stray sketch marks, deep coloured shadows, strong light on the face. Let cloth read in big patches, keep it rough. A substantial cartoon head, very expressive human face, hands and shoes. Exaggerate shape, avoid normal proportions or long thin stretching. Quietly capable, worn, humour in the reaction. No hero grin or swagger. No armour. Clear silhouette in three-quarter or profile towards the right. Drawing manner only from the references. The one who works nights, a human MAN in his thirties at the end of a long shift. Fun compressed geometry: a short top-heavy inverted trapezoid on tiny straight legs and long flat office shoes, absolutely square head, short black crew cut with one unruly lick shooting straight up. Brown skin, deep tired half moons below wide eyes behind very narrow rectangular spectacles, pencil moustache, jaw set, a deadpan sidelong glance over the glasses betrays the unease. Sweating slightly. A vivid saturated LIME GREEN short-sleeved collared work shirt with two pens in the pocket, an electric violet necktie loosened and hanging askew over his high-waisted dark ink trousers. Elbows tucked in. Holds a SINGLE red iron crowbar with curved claw vertically against his chest in the crook of one arm as if it were his office clipboard, other hand nervously gripping it. Let the crook stick out past shoulder. No actual clipboard, no hat, no writing. Shoulders make a very conspicuous block of yellow-green high on his body.
```

## [f4-ink.png](source/f4-ink.png)

Kept. Clear change of height across the stances. The crowbar hook is the strongest clue to which man this is under the pack.

Inputs in order — [f4.png](source/f4.png).

```text
Use the attached colour study as the exact identity reference. A ROUGH black silhouette test on a white landscape 3:2 page, exactly SIX separate full-body figures in a perfectly aligned 3 column x 2 row grid. Centre one in each equal cell, white margin on all sides. NO TEXT, no numbers, no dividers, no ground, no shadows. Six SOLID BLACK ink silhouettes of that same man in profile or three-quarter view. Every part including face and hair is opaque black, no interior lines or shaded areas. Only sparing white negative space between limbs, props and straps. Keep all six complete from toe to hair. Preserve the reference's distinctive exaggerated proportions, head, leg length and signature outline in all SIX. TOP ROW: three different stances in his regular clothes, no added gear. Keep those commanding shoulders, square jaw, little tuft of hair, glasses, short, squeezed-in neck, protruding loose tie, dinky feet and chunky hooked crowbar. Left clutching the hooked bar upright, centre walking hunched clutching it to chest, right squatting with the bar held forward. Crowbar hook clear against white in every outfit. BOTTOM ROW: repeat his first standing or walking pose in three very different OUTFITS. Read the changes entirely from outer shape. BOTTOM LEFT: heavy mismatched armour with one gigantic spiky pauldron, one small pauldron, layered plate skirt and slab greaves, head bare. BOTTOM CENTRE: ridiculous bathrobe with sash ends, slippers and an upside-down metal colander as helmet, visible side handles and a few holes. Leave signature hair or head shape sticking out below or through it. BOTTOM RIGHT: a huge, unmistakable tall camping backpack with rolled bedroll lashed on top, no armour or helmet. Keep the head in front of the pack against white. Clear separation between neighbours.
```

## [f4-v2.png](source/f4-v2.png)

Rejected. The pencil on the bar is a much better office gesture. The wide eyes and marks over his head announce the joke.

Inputs in order — [f4.png](source/f4.png), [c2.png](../round2/source/c2.png), [c3.png](../round2/source/c3.png).

```text
A second ROUGH square colour sketch of the FIRST man, the same overworked night clerk. Keep everything that makes him himself: same squat build, rectangular head, messy hair, anxious sideways glance yet deadpan mouth, sweat, little glasses low down that nose, short dark trousers, shoes, pen pocket, loose purple tie. One specific acting change. Make him carry his red crowbar like a clipboard at work. Tuck the ONLY crowbar diagonally across his chest in the crook of ONE folded arm, elbow cradling the bottom, curved hook sticking up over his shoulder. His FREE hand is poised with a short pencil as if about to take notes on the bare bar, and he's just realised. There is no actual clipboard. He's attending a meeting very seriously. Shirt rolled to elbows in a bold bright saturated emerald green, very clearly GREEN, broad light catching the shoulders. Full figure, complete head to toe inside a uniform mid-grey field. Preserve the chunky cartoon drawing and lively scribbly warm light of the supplied references. No letters, floor or shadow. One man only.
```

## [f4-v3.png](source/f4-v3.png)

Kept. He is taking notes on his crowbar and trying to act as if nothing is wrong. The green separates him from F2. His other poses keep the bar and lose the pencil.

Inputs in order — [f4-v2.png](source/f4-v2.png), [f4.png](source/f4.png).

```text
Keep the FIRST full body rough square sketch exactly, green shirt, loosened violet tie, sweating, bracing a red crowbar like a clipboard, his one pencil poised to take notes on the metal. Only adjust the expression to the exhausted, DEADPAN SIDE-EYE with lowered lids exactly as in the SECOND reference. His weary, faintly worried look is the whole point. Remove the three exclamation marks by his head entirely. Unbroken plain mid-grey behind the single full figure from hair down to shoes. No words, symbols or graphics on that grey. Do not change his body, clothes, colour, proportions or pose.
```

## [f5.png](source/f5.png)

Kept. Both hands around a tiny saucer and that lifted little finger give the man a story at full size. The cup will disappear first at distance.

Inputs in order — [c2.png](../round2/source/c2.png), [c3.png](../round2/source/c3.png).

```text
Rough colour study, one original adult human protagonist. Square page with a single complete figure, full body head to toe, margin on all sides. Uniform plain middle grey #808080, no floor or cast shadow, no words, no other panels. Follow the two references closely for the artist's hand: confident loose charcoal contours, opaque strokes of colour over lively drawing, some stray sketch marks, deep coloured shadows, strong light on the face. Let cloth read in big patches, keep it rough. A substantial cartoon head, very expressive human face, hands and shoes. Exaggerate shape, avoid normal proportions or long thin stretching. Quietly capable, worn, humour in the reaction. No hero grin or swagger. No armour. Clear silhouette in three-quarter or profile towards the right. Drawing manner only from the references. The big careful one, a huge soft-spoken human MAN with a VAST low round belly, broad dome of muscular shoulders, enormous gentle hands, small head with a tuft of tight curls on a bald crown, big floppy ears, enormous broad nose, short soft pepper-grey beard, tiny round reading glasses near the end of the nose. Deep brown skin. Roughly as wide as tall, massive upper back, impossibly short legs in baggy indigo trousers and small boots placed toe first. Wears a big thick sweater with a wide high yoke and sleeves of brilliant saturated FUCHSIA over wine red, a dark blue work apron slung low only at the waist. Keep shoulders and neck a solid bright mass of pink. He is carrying one tiny delicate robin's egg blue porcelain teacup on its saucer with both massive hands held out well clear of his belly. One pinkie lifted. Watching the teacup, one brow knitted. Terrified of letting someone down but he has it under control. No weapon.
```

## [f5-ink.png](source/f5-ink.png)

Kept. A negative gap separates the cup from his face even when he crouches. The rolled bedding is legible, though the pack merges with his shoulders.

Inputs in order — [f5.png](source/f5.png).

```text
Use the attached colour study as the exact identity reference. A ROUGH black silhouette test on a white landscape 3:2 page, exactly SIX separate full-body figures in a perfectly aligned 3 column x 2 row grid. Centre one in each equal cell, white margin on all sides. NO TEXT, no numbers, no dividers, no ground, no shadows. Six SOLID BLACK ink silhouettes of that same man in profile or three-quarter view. Every part including face and hair is opaque black, no interior lines or shaded areas. Only sparing white negative space between limbs, props and straps. Keep all six complete from toe to hair. Preserve the reference's distinctive exaggerated proportions, head, leg length and signature outline in all SIX. TOP ROW: three different stances in his regular clothes, no added gear. Huge elderly round boulder of a man with a bald dome between side tufts, tiny glasses and exaggeratedly big hands delicately supporting a fragile teacup in clear space beyond his nose. Left shuffling, centre balancing on one foot holding the cup out high, right crouching on his haunches. Face solid black. Preserve the big belly, tiny shoes, teacup and extended little finger in all six poses. BOTTOM ROW: repeat his first standing or walking pose in three very different OUTFITS. Read the changes entirely from outer shape. BOTTOM LEFT: heavy mismatched armour with one gigantic spiky pauldron, one small pauldron, layered plate skirt and slab greaves, head bare. BOTTOM CENTRE: ridiculous bathrobe with sash ends, slippers and an upside-down metal colander as helmet, visible side handles and a few holes. Leave signature hair or head shape sticking out below or through it. BOTTOM RIGHT: a huge, unmistakable tall camping backpack with rolled bedroll lashed on top, no armour or helmet. Keep the head in front of the pack against white. Clear separation between neighbours.
```

## [f6.png](source/f6.png)

Rejected for colour after the first assembled sheet. Her shirt, trousers and boots almost vanished at 12 px. The smile was close to smug. Used as the pose reference.

Inputs in order — [c2.png](../round2/source/c2.png), [c3.png](../round2/source/c3.png).

```text
Rough colour study, one original adult human protagonist. Square page with a single complete figure, full body head to toe, margin on all sides. Uniform plain middle grey #808080, no floor or cast shadow, no words, no other panels. Follow the two references closely for the artist's hand: confident loose charcoal contours, opaque strokes of colour over lively drawing, some stray sketch marks, deep coloured shadows, strong light on the face. Let cloth read in big patches, keep it rough. A substantial cartoon head, very expressive human face, hands and shoes. Exaggerate shape, avoid normal proportions or long thin stretching. Quietly capable, worn, humour in the reaction. No hero grin or swagger. No armour. Clear silhouette in three-quarter or profile towards the right. Drawing manner only from the references. A lean wiry human woman in her late forties, dry half-smile, sharp amber eyes appraising the way forward. Distinct lean, angled silhouette with an extremely wide FLAT hat and sharply cocked hip, long narrow elbows, short sturdy calves and absurdly long feet. Prominent cheekbones, hooked nose, pale olive skin with sun lines and dark feathered eyebrows. Short blunt black hair with a straight fringe and one thin long plait. Both hands jammed in the pockets of short belted indigo work trousers, teal shirt with sleeves rolled to the elbows, mahogany ankle boots. Stands with one toe forward and weight on back leg, slightly bent towards the right in knowing patience. The unmistakable high colour: a very wide stiff-brimmed felt hat with a tall creased crown, absolutely saturated tangerine ORANGE, as wide as her extended elbows, a tiny cobalt hatband. Show a substantial orange plane on top of the brim. Hat casts a soft veil of shadow across her eyes. No feathers, no weapon, no armour.
```

## [f6-ink.png](source/f6-ink.png)

Kept. This gives us a useful test when the generator takes her hat off for armour and the colander. The braid stays. Without the brim she is harder to pick out.

Inputs in order — [f6.png](source/f6.png).

```text
Use the attached colour study as the exact identity reference. A ROUGH black silhouette test on a white landscape 3:2 page, exactly SIX separate full-body figures in a perfectly aligned 3 column x 2 row grid. Centre one in each equal cell, white margin on all sides. NO TEXT, no numbers, no dividers, no ground, no shadows. Six SOLID BLACK ink silhouettes of that same woman in profile or three-quarter view. Every part including face and hair is opaque black, no interior lines or shaded areas. Only sparing white negative space between limbs, props and straps. Keep all six complete from toe to hair. Preserve the reference's distinctive exaggerated proportions, head, leg length and signature outline in all SIX. TOP ROW: three different stances in her regular clothes, no added gear. Lean wiry woman. Keep her long, VERY wide asymmetrical hat brim and thin dangly braid, bent posture and oversize shoes. Left long stride hands in pockets, centre standing with her heel up, right crouching on one knee and peering under the brim. Keep the wide brim even under the colander like a colander with a HUGE floppy brim. No face detail. BOTTOM ROW: repeat her first standing or walking pose in three very different OUTFITS. Read the changes entirely from outer shape. BOTTOM LEFT: heavy mismatched armour with one gigantic spiky pauldron, one small pauldron, layered plate skirt and slab greaves, head bare. BOTTOM CENTRE: ridiculous bathrobe with sash ends, slippers and an upside-down metal colander as helmet, visible side handles and a few holes. Leave signature hair or head shape sticking out below or through it. BOTTOM RIGHT: a huge, unmistakable tall camping backpack with rolled bedroll lashed on top, no armour or helmet. Keep the head in front of the pack against white. Clear separation between neighbours.
```

## [f6-v2.png](source/f6-v2.png)

Kept. The lighter shirt gives the orange brim a body beneath it and the sidelong glance has more doubt in it. The hat nearly touches the top.

Inputs in order — [f6.png](source/f6.png), [c2.png](../round2/source/c2.png), [c3.png](../round2/source/c3.png).

```text
Rough colour sketch on a square of uniform medium grey. Absolutely keep the first drawing's exact wiry woman, slender exaggerated cartoon proportions, choppy hair with braid, hands in pockets, long loping stride, gigantic wide-brim tangerine hat and sharp nose. A little less smug. One eyebrow raised, weary dry half-smile as though mildly disappointed by another setback. Change the distribution of light and dark so she stands out at a distance. Increase the pure bright orange expanse of her hat's crown and put warm strong sun across the whole top of that brim. Her rolled-sleeve work shirt is now a very light faded duck egg blue, with the sleeve and back catching plenty of light. Washed-out blue-violet work trousers, old leather worker's boots. Keep loose rough energetic cartoon strokes with dark line and the same hand as the last two pictures. No ornate details. One woman only fully inside the frame including hat and boots, narrow breathing room all around. No ground or shadow or writing.
```

## [g1.png](source/g1.png)

Rejected. Excellent consistency, but the gold trim ties the armour together so neatly that it could be a set. The scarf also almost touches the staff.

Inputs in order — [f1.png](source/f1.png), [c2.png](../round2/source/c2.png), [c3.png](../round2/source/c3.png).

```text
Rough COLOUR character lineup. A single VERY WIDE horizontal page with exactly FOUR equally spaced full body figures from left to right in ONE ROW. Even plain medium grey background with no ground line or shadows. No lettering, captions, dividers, or extra figures. This is a wardrobe comparison: draw the FIRST reference woman FOUR times, adult human, the same head at the same angle, identical face and exact same squat body proportions, expression, silhouette of hair, height and scale to within a few pixels. Align all shoes to one baseline and eyes to one level. Each complete figure fits in its own quarter of the width, clear gutter, even outer margins. Same loose lively line, rubbed painterly colour, bright highlights, spare broken edges as the references. No slick rendering. Last reference only for the drawing style. ALL FOUR are the weary, quietly amused older woman from the first two references, three-quarter right hunched forward, crooked nose, big low bun, white streak and loose forelock, hoop earring, tiny tired eye, coat pockets, short stout legs in scuffed boots. Her vivid red scarf wraps high over her chin and trails left on EVERY outfit. Leftmost: base exactly as drawn in first picture, patched teal jacket and yellow trousers. Second: heavy fighter in mismatched salvaged steel and brass armour, enormous single asymmetric shoulder bell, dented breastplate, articulated gauntlets and plate boots. Bare head. Third: caster in sweeping midnight violet layered robes with broken gold edging, holding vertical crooked staff with one luminous jade stone. Bare head. Fourth: utterly absurd fluffy pale aqua bathrobe belted at waist over her starting clothes, duck slippers and an upside-down perforated kitchen colander perched on top like a helmet with two handles, her hair and white stripe clearly peeking out under it. Her dry half-smile never changes.
```

## [g1-v2.png](source/g1-v2.png)

Kept. Wrong-sized boots and chipped shoulders in different colours read as finds. The slouch, scarf, streak and tired smile stay with her. The heavy boots flatten her stride.

Inputs in order — [g1.png](source/g1.png), [f1.png](source/f1.png), [c2.png](../round2/source/c2.png).

```text
Stay absolutely faithful to the FIRST image, a rough wide 3:1 lineup in colour on grey. Same spacing, every face, white streak, signature scarlet scarf and hunched stride. SAME woman four times, same scale, feet aligned. Entirely in frame on the page. Leave a little gap between staff and next scarf. First starting clothes, second plate, third purple caster with staff, fourth duck bathrobe with colander. One specific change to the SECOND figure: make her heavy plate armour OBVIOUSLY MISMATCHED and scavenged. Plates fit her awkwardly. Oversized single sea-green shoulder guard with scuffed enamel on her near shoulder and rusted orange metal on the other. One narrow bright brass leg plate contrasted with one wide battered black iron boot. A heavy dented silvery cuirass fastened to a giant buckled belt. No matching fancy gold trim. Still has hands in pockets. No other design changes. Keep all four tired, dry, amused, with warm light accents and sketchy outlines like the references. No writing.
```

## [g2.png](source/g2.png)

Rejected. The face was consistent but looked angry in every costume. Again the two shoulders differed slightly, yet the kit still looked like a set.

Inputs in order — [f2-v2.png](source/f2-v2.png), [c3.png](../round2/source/c3.png), [g1.png](source/g1.png), [c2.png](../round2/source/c2.png).

```text
Rough COLOUR character lineup. A single VERY WIDE horizontal page with exactly FOUR equally spaced full body figures from left to right in ONE ROW. Even plain medium grey background with no ground line or shadows. No lettering, captions, dividers, or extra figures. This is a wardrobe comparison: draw the FIRST reference woman FOUR times, adult human, the same head at the same angle, identical face and exact same squat body proportions, expression, silhouette of hair, height and scale to within a few pixels. Align all shoes to one baseline and eyes to one level. Each complete figure fits in its own quarter of the width, clear gutter, even outer margins. Same loose lively line, rubbed painterly colour, bright highlights, spare broken edges as the references. No slick rendering. Last reference only for the drawing style. The THIRD reference is the exact layout and scale template, 3:1 extra wide. Change the person ENTIRELY, use only the woman with the glasses from the FIRST TWO pictures. ALL FOUR have her wide flipped-up blueberry bob, short bangs, anxious determined look up and to the right, giant tortoiseshell round glasses, grounded planted stance with feet wide apart. On all four outfits include that bright pink work lanyard and dangling white ID badge. Leftmost: base exactly like the FIRST reference, yellow cardigan, teal blouse and violet crops, red fire axe with wooden haft gripped in both hands. Second: mismatched heavy salvaged plate armour, one crude brass pauldron on the left, a square steel shoulder on the right, enormous metal gauntlets, plate boots, hands on hips, same bare head. Third: rich ink-blue flowing robes lined with citrine yellow over sensible shoes, clasping one heavy closed purple spellbook under her arm, bare head. Fourth: a pale pink bathrobe with a goofy carrot print, fluffy bunny slippers, upside down steel colander helmet with loops and tiny holes perched on top of the same wing-shaped hairstyle, both hands gripping the ends of her belt awkwardly. Character takes her situation seriously. ONE woman repeated. No scarf.
```

## [g2-v2.png](source/g2-v2.png)

Kept. Much better tension between her worried eyes and planted feet. The badge now rides on four entirely different costumes, and the salvaged armour has one oversized shoulder.

Inputs in order — [g2.png](source/g2.png), [f2-v2.png](source/f2-v2.png), [c3.png](../round2/source/c3.png).

```text
Preserve the FIRST picture: a rough 3:1 wide colour costume lineup, on grey, four full body figures in the same positions at exactly the same scale with feet lined up. One single woman in four different outfits. Two refinements. FIRST bring back her worried raised eyebrows, frightened eyes behind huge round glasses and brave tight lip like the SECOND reference, on all four heads. She has to go back for somebody and is desperately scared but will do it. Avoid anger. Keep hair shape, glasses, PINK ID lanyard and work pass throughout. SECOND the fighter (figure two) needs to look like she assembled her heavy plate from completely mismatched finds. Make one shoulder plate HUGE, crudely riveted weathered brass, the other tiny with a stripe of chipped blue paint. One red steel gauntlet, one black. Big square steel cuirass, belt, scuffed plate boots, asymmetric. Keep the first outfit of yellow cardigan and red axe, third deep blue robes with book and fourth pink carrot bathrobe with bunny slippers and colander helmet unchanged. Rough and drawn, keep colour strokes and expressive lines, no text. Fit all four complete figures, no cropping.
```

## [h1.png](source/h1.png)

Kept. The bull and anvil look metallic, the wheel and pots look like wood and clay. A small streak of lava under the floor leaves the furnace in charge. The guard seems to be operating his tongs one-handed.

Inputs in order — [d2-v2.png](../round2/source/d2-v2.png), [b5.png](../round1/source/b5.png), [d1.png](../round2/source/d1.png).

```text
One rough colour sketch of a side-on cutaway underground dungeon, wide landscape 3:2. Front wall removed. Two COMPLETE storeys connected by a single ladder. Square-on, no isometric perspective. The two frozen rooms supplied are guides for the framing, painterly hand, deep shadows and contrast of a vivid local light against readable cool midtones ONLY. Change materials. IMPORTANT: much calmer than the ice, flat stretches of uninterrupted painted colour sculpted by strong pool lighting and deep cast shadows with soft edges. Broad matte plaster, timber, or stone planes. No grain across surfaces, no all-over hatching or noise. Confine texture to a FEW edges, cracks, chipped paint. No outline around every brick. Metal highlights only on actual metal. Very selective sharp details with saturated colour on particular props. Exactly ONE small stocky human guard with a caricature face, big nose, tiny limbs, weary deadpan eyes and a crisp dark outline, funny unheroic moment. No realism. No ice, no frost, no lettering or borders. Repaint the FIRST image, a lava forge. Keep the big forms and props, ladder, the single guard toasting a tiny white marshmallow with impossibly long tongs beside a great barred oven on the lower left, upper workshop and bronze bull head vent. Large quiet, nonreflective walls made of smooth dark violet basalt with pale worn plaster. Put a large wooden flywheel, hand bellows, one strong turquoise apron on a peg, a few squat turquoise clay pots beside an anvil on a stump. Most things are matt. One small open channel of molten lava in the floor below. A strong fiery diagonal wash of crimson and orange from the oven bars across his bored cartoon face, cool light above. Cut 80 percent of the little marks and clutter. Rough masses of colour.
```

## [h2.png](source/h2.png)

Kept. The raspberry cap and yellow-green gills stand out in the purple vault. The tiny echo on the guard’s helmet and his eyes tell the joke. He loses that detail at a distance.

Inputs in order — [d3.png](../round2/source/d3.png), [b5.png](../round1/source/b5.png), [d1.png](../round2/source/d1.png).

```text
One rough colour sketch of a side-on cutaway underground dungeon, wide landscape 3:2. Front wall removed. Two COMPLETE storeys connected by a single ladder. Square-on, no isometric perspective. The two frozen rooms supplied are guides for the framing, painterly hand, deep shadows and contrast of a vivid local light against readable cool midtones ONLY. Change materials. IMPORTANT: much calmer than the ice, flat stretches of uninterrupted painted colour sculpted by strong pool lighting and deep cast shadows with soft edges. Broad matte plaster, timber, or stone planes. No grain across surfaces, no all-over hatching or noise. Confine texture to a FEW edges, cracks, chipped paint. No outline around every brick. Metal highlights only on actual metal. Very selective sharp details with saturated colour on particular props. Exactly ONE small stocky human guard with a caricature face, big nose, tiny limbs, weary deadpan eyes and a crisp dark outline, funny unheroic moment. No realism. No ice, no frost, no lettering or borders. Rework ONLY the FIRST image, a two-storey fungus cellar. Preserve the sense of weight of ONE huge broad crooked toadstool looming over a brewing station. Gills glowing chartreuse in a scalloped raspberry cap. A few little related caps. Large hovering shadow. Deep clear aubergine walls with broad curves, shallow shelves and arches. Warm honey light of a squat lamp picks out a rocking stool and a small gag below. Guard has just discovered a perfect tiny hot pink mushroom growing on the very top of his own helmet, rolling his eyes up to try to see it, hatchet drooping by his side. Strong dark comic drawn profile, a cartoon with a big silly human nose and eyebrows, little legs. Include a huge round brewing vat, a few very saturated blue glass and tangerine bottles in a row on a timber shelf and a barrel. Thin pale wisp from a copper pipe. No grain, no cloud of specks, lots of quiet space. Vivid patches of colour in deep shadows.
```

## [h3.png](source/h3.png)

Kept. The bare stone throws the lamp, jug and three wet socks into relief. The almost empty upper walk may be too clean.

Inputs in order — [d4.png](../round2/source/d4.png), [b5.png](../round1/source/b5.png), [d1.png](../round2/source/d1.png).

```text
One rough colour sketch of a side-on cutaway underground dungeon, wide landscape 3:2. Front wall removed. Two COMPLETE storeys connected by a single ladder. Square-on, no isometric perspective. The two frozen rooms supplied are guides for the framing, painterly hand, deep shadows and contrast of a vivid local light against readable cool midtones ONLY. Change materials. IMPORTANT: much calmer than the ice, flat stretches of uninterrupted painted colour sculpted by strong pool lighting and deep cast shadows with soft edges. Broad matte plaster, timber, or stone planes. No grain across surfaces, no all-over hatching or noise. Confine texture to a FEW edges, cracks, chipped paint. No outline around every brick. Metal highlights only on actual metal. Very selective sharp details with saturated colour on particular props. Exactly ONE small stocky human guard with a caricature face, big nose, tiny limbs, weary deadpan eyes and a crisp dark outline, funny unheroic moment. No realism. No ice, no frost, no lettering or borders. Rework the FIRST image, an everyday stone guard hall. Keep the geometry of both storeys, left-of-centre ladder, broad guard walk with simple railing above and lower mess table, lit brass lamp and washing line. The other two images are the frozen room guides. Subtract most of the first room's background texture. Oversized shapes. Great clean cool blue-grey limestone arches and plaster planes. Plain shadow behind the table. One impassive carved keystone face at top centre. Introduce a saturated peacock-blue painted door on the upper left, a strong raspberry pennant over the upper right rail, and a blue jug. Most of the image quiet. Warm amber lamp throws a golden pool at the mess table across a single little grizzled cartoon guard below trying to reach one of three wet bright pink socks dangling absurdly high on a cord with the tip of his long spear. Warm lamp, cool shadows. No words on the pennant.
```

## [h4.png](source/h4.png)

Rejected. The light on the bottles works, but the arches, door, ladder and even the spear rack are straight out of H3. Reused it to keep the colour and the frog in the retry.

Inputs in order — [b5.png](../round1/source/b5.png), [d1.png](../round2/source/d1.png), [h3.png](source/h3.png).

```text
One rough colour sketch of a side-on cutaway underground dungeon, wide landscape 3:2. Front wall removed. Two COMPLETE storeys connected by a single ladder. Square-on, no isometric perspective. The two frozen rooms supplied are guides for the framing, painterly hand, deep shadows and contrast of a vivid local light against readable cool midtones ONLY. Change materials. IMPORTANT: much calmer than the ice, flat stretches of uninterrupted painted colour sculpted by strong pool lighting and deep cast shadows with soft edges. Broad matte plaster, timber, or stone planes. No grain across surfaces, no all-over hatching or noise. Confine texture to a FEW edges, cracks, chipped paint. No outline around every brick. Metal highlights only on actual metal. Very selective sharp details with saturated colour on particular props. Exactly ONE small stocky human guard with a caricature face, big nose, tiny limbs, weary deadpan eyes and a crisp dark outline, funny unheroic moment. No realism. No ice, no frost, no lettering or borders. A new COLOURFUL UNDERGROUND MARKET HALL. Preserve the simplicity of the plain stone in image three. In shadow, great contiguous expanses of matt indigo limewash on arch vaults, some wear on their rims. Ladder to a raised walkway. Upper tier, bold folds of coral and turquoise cloth loop lazily between columns framing an unoccupied rug stall. Below, a squat wooden potion stall with just a few big gem-bright glass bottles in groups, a sun-yellow awning over the counter. Two light sources: a big hanging vermilion-orange paper lantern and a smaller green-blue pendant lantern. Let the colours of the pools of light and the bottle shadows cross. Lower right, very small guard in an absurdly serious tasting pose: holding one minuscule amber vial up to a squinting eye, little finger up. A tiny vivid lime frog on his helmet looks on. No one else. Keep it economical and thoughtful. No extra stalls or crowds or confetti, no detail wallpaper. Rough lively brushwork picking out cloth edges, pools of luminous reflected colour.
```

## [h4-v2.png](source/h4-v2.png)

Kept. An uneven cavern, cloth, chilli stall and a right-hand ladder give the market its own shape. The frog and tiny vial read at full size. The green on the floor below the ladder has a tenuous source.

Inputs in order — [h4.png](source/h4.png), [b5.png](../round1/source/b5.png), [d1.png](../round2/source/d1.png).

```text
One rough colour sketch of a side-on cutaway underground dungeon, wide landscape 3:2. Front wall removed. Two COMPLETE storeys connected by a single ladder. Square-on, no isometric perspective. The two frozen rooms supplied are guides for the framing, painterly hand, deep shadows and contrast of a vivid local light against readable cool midtones ONLY. Change materials. IMPORTANT: much calmer than the ice, flat stretches of uninterrupted painted colour sculpted by strong pool lighting and deep cast shadows with soft edges. Broad matte plaster, timber, or stone planes. No grain across surfaces, no all-over hatching or noise. Confine texture to a FEW edges, cracks, chipped paint. No outline around every brick. Metal highlights only on actual metal. Very selective sharp details with saturated colour on particular props. Exactly ONE small stocky human guard with a caricature face, big nose, tiny limbs, weary deadpan eyes and a crisp dark outline, funny unheroic moment. No realism. No ice, no frost, no lettering or borders. A completely different composition from the first study. Busy underground bazaar carved into a medieval salt cavern. Keep its colours of lanterns, stalls, glass bottles and cloth AND the gag of the guard testing a potion with a tiny lime frog on his helmet. Replace that stone barracks architecture with a cave FULL of HANGING TEXTILES ON TIMBER SCAFFOLDING. Asymmetric composition. Two rickety timber floors. Ladder to hatch at RIGHT. Lower left booth is brilliantly lit by a huge orange paper lantern, guard in orange bounce light squinting at his little sample bottle, raising his little finger. Big chunky wine-red and gold awning hangs low above jars of jewel-coloured liquid, a few coils of rope. Under the ladder some baskets by a rolled rug. Upstairs select 2 or 3 confident sweeps of turquoise and scarlet cloth hanging from poles under a rough dark sloping ceiling, another stall selling dried chillies strung up to dry, a crooked string of three little coloured glass lanterns, strong jade green and amethyst light. Dramatic pools of colour and deep shadow keep this simple. NO STONE ARCHES, no weapon racks, no flags or doors. Varied stall shapes, minuscule human. Spare broad painted shapes, no all-over grit.
```

## [i1.png](source/i1.png)

Kept. Cold shadow and a red stove edge sit on both figures. Both ended up left of the stove. Their boots meet the reflections and the hair separates from the ice.

Inputs in order — [d1.png](../round2/source/d1.png), [c2.png](../round2/source/c2.png), [c3.png](../round2/source/c3.png), [b5.png](../round1/source/b5.png), [e1-v2.png](../round2/source/e1-v2.png).

```text
A single 3:2 landscape rough colour concept sketch of TWO people within the room in the FIRST picture. Keep camera, lighting, palette, side-on cutaway, whole upper and lower storeys and ladder at the exact same scale. Erase the existing guard. Place the women from the SECOND and THIRD reference into the scene on the LOWER floor. They are the only people. Both are SMALL, a quarter of the height of the whole picture from hair to sole, just over half the clear height of the lower storey. Use the existing guard for their approximate size. Two distinct, compact cartoon profiles. At left of the pair, older stocky woman shuffling to the right with a wry half-smile, hands in pockets, red scarf, bun, white streak, patched jacket and mustard trousers. At right of pair, younger determined but apprehensive woman planted squarely with both hands around the haft of her little red fire axe. Her flared bob, huge round glasses, pink work lanyard over the teal blouse, yellow cardigan and purple crops. Look closely at their actual faces. Separate their outlines. IMPORTANT: thin continuous, crisp near-black ink contours around each person, clean silhouettes at this scale. They share the local colour of the surrounding shadows and are lit by ONLY the light sources in the room, with reflected light on adjacent edges, tight contact shadows and cast shadows from the feet. No studio light on them, no white outline. No words. Here the room is the frozen barracks, with the huge frozen fossil, bunks, blue ice and single red hot stove intact. One woman between ladder and stove and one on the right of the stove. Move bench or table aside slightly so both are entirely visible. They have come to thaw out. Axe woman glancing at the frozen socks. The blue shadows go deep on their clothes, intense orange side light from the stove strikes faces and the feet. The fourth image is an ice reference, the last image for lighting only. Keep higher contrast ink edges on these two characters than in the last image. No other people.
```

## [i2.png](source/i2.png)

Kept. The gold rim on their hair and feet locates them under the lamp. The shadows underfoot are neat ovals and the wall has picked up some brush texture. C3 reads angrier here than in F2.

Inputs in order — [h3.png](source/h3.png), [c2.png](../round2/source/c2.png), [c3.png](../round2/source/c3.png), [b5.png](../round1/source/b5.png), [d1.png](../round2/source/d1.png).

```text
A single 3:2 landscape rough colour concept sketch of TWO people within the room in the FIRST picture. Keep camera, lighting, palette, side-on cutaway, whole upper and lower storeys and ladder at the exact same scale. Erase the existing guard. Place the women from the SECOND and THIRD reference into the scene on the LOWER floor. They are the only people. Both are SMALL, a quarter of the height of the whole picture from hair to sole, just over half the clear height of the lower storey. Use the existing guard for their approximate size. Two distinct, compact cartoon profiles. At left of the pair, older stocky woman shuffling to the right with a wry half-smile, hands in pockets, red scarf, bun, white streak, patched jacket and mustard trousers. At right of pair, younger determined but apprehensive woman planted squarely with both hands around the haft of her little red fire axe. Her flared bob, huge round glasses, pink work lanyard over the teal blouse, yellow cardigan and purple crops. Look closely at their actual faces. Separate their outlines. IMPORTANT: thin continuous, crisp near-black ink contours around each person, clean silhouettes at this scale. They share the local colour of the surrounding shadows and are lit by ONLY the light sources in the room, with reflected light on adjacent edges, tight contact shadows and cast shadows from the feet. No studio light on them, no white outline. No words. Here the room is the plain stone hall. Keep worn arches, turquoise door, raspberry banner, lower table with amber lamp and blue jug, and three silly wet pink socks intact. Place the older woman just right of the ladder in front of the bench on the left edge of the pool of gold lamp light across the floor. Place the younger on the right edge beneath the line, gazing up warily at the wet socks. Leave space between the two. Clear dark outlines, warm amber light rakes the faces and shoulders facing the hanging lamp, cool blue shadow on their outer sides. Last two pictures are only references for atmospheric contrast. No cold effects. No ice, fire, beds, spears in hands or guard.
```

## [i3.png](source/i3.png)

Rejected. I noticed her first, but she stands about 105 px tall in a 1024 px picture, twice the target. The two ladders into the basement stop in midair.

Inputs in order — [h3.png](source/h3.png), [c2.png](../round2/source/c2.png), [b5.png](../round1/source/b5.png), [d1.png](../round2/source/d1.png).

```text
One very distant, wide 3:2 side-on colour sketch. ZOOM ALL THE WAY OUT. Show an entire interconnected underground stone fortress in elevation, all three storeys simultaneously, edge to edge. Architecture fills the frame. The FIRST reference gives the simple stone material and arches. Multiply this room into SEVEN different quiet small rooms separated by thick masonry partitions with open connecting passages. Three storeys, two upper chambers, three middle chambers, two basement chambers. Shared floors, open arched connecting doors, wooden ladders through hatches, short bridges, landings, undercrofts. No gaps between buildings. No sky. Very small furnishings in groups, a mess table, a jail, a vaulted storeroom, a little gallery, spears and bunks. Muted navy, midnight teal, smoky soft slate, glancing traces of brass. Calm large bare planes, broad shadows. Little chips on a few edges only. Last two rooms only for painterly lighting style, no ice. NO red banners, no colourful props, no signs, words or interface.
A handful of VERY TINY human details on this architectural view. Each person only FIVE percent the height of the whole image, ONE SIXTH of a storey, like a thumbnail in a mural. Three little guards of this same size, scattered in separate distant chambers, blue-grey helmets, dull uniforms, simple dark cartoon outlines, subordinate in shade but visible. And tucked in another chamber there's a single tiny walking woman from image two, SAME tiny size as a guard. Make her the first thing you notice by colour alone. The sole vivid mark in the painting is her broad, bright vermilion RED scarf streaming sideways in a fork, over a teal patched coat and mustard trousers, dark bun with white streak. Silhouette her against a quiet pale patch of wall where light grazes the stone. Give her a fine crisp dark contour and a readable stride. No magnification, no literal spotlight, no circle or arrows or glow or inset close-up. Prioritise SCALE.
```

## [i3-v2.png](source/i3-v2.png)

Rejected for the final sheet. Size and ladders work. I saw the central lamp first and the woman next, before any guard. The location was familiar, so I tried a different composition.

Inputs in order — [i3.png](source/i3.png), [h3.png](source/h3.png), [c2.png](../round2/source/c2.png).

```text
Keep the entire FIRST wide landscape 3:2 exactly framed. Make three precise corrections to the first image ONLY.
1. HALVE the size of the red scarf woman. She MUST be a tiny red dot of detail. Her whole head-to-toe height about 50 pixels on this 1024 tall canvas, the height of the little portrait bust standing on a pedestal nearby WITHOUT the pedestal, even SMALLER than a guard. Her feet stay on the floor. Keep her striking scarlet scarf flowing horizontally, tiny ochre pants, dark bun and brisk walk visible in the soft wall light. Keep red as the brightest chromatic mark, the only bright colour anywhere. Reduce guards a little too, to that same height. No big persons in this view.
2. Extend BOTH dangling ladders to the bottom floor so all three storeys of chambers can be reached. Maintain every passage and open hatch.
3. Simplify the texture on walls and stone wherever possible, closer to the smooth broad paint in the SECOND reference hall. A few chips at edges only. The third reference gives the character identity at full size, do not bring its scale into this. Keep these seven rooms and all three storeys, and figures TINY, no text or symbols.
```

## [i3-v3.png](source/i3-v3.png)

Rejected. With her position changed and the lamps down, I saw the scarf first. She grew back to roughly 66 px, though, well above the 51 px aim.

Inputs in order — [i3-v2.png](source/i3-v2.png), [h3.png](source/h3.png), [c2.png](../round2/source/c2.png).

```text
Rearrange ONLY the tiny people within the FIRST painting, particularly the lead, to test legibility in a fresh composition. Keep a wide 3:2 distant cutaway of these same SEVEN stone chambers across THREE storeys, keep ladders reaching all floors, cool smooth broad surfaces, dark arches and connecting passages. Change which room the tiny red scarf woman is in. Move her AWAY from that upper gallery into an entirely different chamber, your choice where. She is walking briskly to the right, lit from the side, in her own open space on the floor with room to read her silhouette. Absolutely preserve her TINY size, approximately 50 pixels out of this 1024-pixel high picture, ONLY as tall as a guard. Keep her shape and colour from the last reference, tiny bun, white hair stripe, yellow trousers, teal coat and one brilliant poppy red scarf. Make that saturated red scarf broader and trailing back a little further than her height. Keep four equally tiny guards visible in other rooms. Soft reflected light on the wall around her so you see her instantly. Suppress the intensity of unrelated lamps. She must be the only red thing in the entire scene. No graphic elements, labels, text, dots, sparkles, halos or arrows. No large figures. Very distant architectural colour sketch. Second picture for matt stone surfaces.
```

## [i3-v4.png](source/i3-v4.png)

Rejected. Still around 60 px high with the white streak almost lost. Used its lighting to guide another try at the smaller scale.

Inputs in order — [i3-v3.png](source/i3-v3.png), [i3-v2.png](source/i3-v2.png).

```text
A single extremely small change to the FIRST composition only. SHRINK the red-scarf walking woman by a quarter. Her hair to sole height needs to match the standing guards. The second picture is here solely to show the correct character scale, 50 pixels out of 1024. Keep her where she is in the first image, feet still touching the floor, and the same bright red scarf sweeping out horizontally, warm patch of light, ochre pants and black bun. Preserve exactly this distant 3:2 view of seven stone rooms, the three floors, guard positions, ladders and shadows from the FIRST reference. No additional figures, no text, only one in red.
```

## [i3-v5.png](source/i3-v5.png)

Kept. Roughly 52 px from hair to soles in 1024. First figure I saw. The white streak and scale are back. A long red scarf and a strong shaft of light both direct the eye. I had seen the position before.

Inputs in order — [i3-v2.png](source/i3-v2.png), [i3-v4.png](source/i3-v4.png).

```text
A lighting pass on the FIRST 3:2 picture alone. Keep the lead's location and teeny tiny size in the upper gallery identical to the FIRST reference, just the height of the guard by the bunk beds. Keep her white streak in the bun, big red scarf and ochre trousers, brisk stride. Do not increase the woman's height at all. What changes: dim all amber lamps except the light shaft at the woman, and brighten the red of her trailing scarf, make it stretch out horizontally behind her a little further. Reference TWO is ONLY for the relative intensity and saturation of the red and the dimming of the other room lights. Preserve the little guards in the other chambers, the whole distant fortress elevation, every ladder and all seven connected rooms as drawn in the FIRST image. No writing, no graphic overlays, no close ups.
```

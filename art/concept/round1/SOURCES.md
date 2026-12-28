# ART.C1   /   Round 1 sources

All artwork came from the built-in `image_gen.imagegen` tool on 2026-12-28. Each entry records one call and the complete submitted prompt. Opaque output throughout (`transparent_background: false`). The tool reported no model version, seed or quality setting. Each colour study used its own generated silhouette sheet as a reference. Any additional image inputs are listed with the attempt. No external art or hand edits. Files under [source](source/) are byte copies of the outputs.

## Rebuild and read

Run `node art/concept/round1/pick.mjs` from the repository root after `npm ci`. Tested with Node 24.22.1 and local Chrome on Windows. The script uses the repository's locked puppeteer-core (requires Node 22.12 or later). Set `CHROME` to the browser executable if outside the default Windows or Linux locations. It loads the originals locally, with no generation or game build.

- [Sheet A](pick-mara.png) shows each full grey study and all six silhouettes. Open the PNG at 100%. For the distance samples only, the script drops pixels within 18 of mid-grey in every RGB channel, crops to the remaining bounds including props and hair, then averages colour and coverage in bins over 12 rows. It draws that same tile at 1×, at unsmoothed 4× and in the bottom row. No outline, brightness boost or individual adjustments. The key can also drop grey marks inside the figure.
- [Sheet B](pick-place.png) pairs 648 × 432 views with 162 × 108 copies. The numbers sit beside their large views, above the reductions.
- 29 generated PNGs, grouped by subject below. Each unversioned filename is attempt 1. The selected 20 are marked “Kept” in the text below. The other nine remain for comparison. Colour came from the initial silhouette choices. Later revisions to some black sheets preserve those poses while correcting other stances or joins.
- The [stage note](../../../docs/stages/ART.C1/NOTE.md) records the review of the assembled sheets. The choices here are for comparison, pending the director's pick.

## [a1-ink.png](source/a1-ink.png)

Kept. Top left separates the jaw, lamp and dragging wrench. The two overhead / shoulder poses stack the wrench across her head or make her a weightlifter.

```text
Rough character designer's black thumbnail sheet. Landscape 3:2 white page. Exactly SIX separate SOLID BLACK silhouettes, three columns and two rows, generous clean white gutters. One complete person with all her props per cell. The SAME adult woman in six radically different full-body side or three-quarter stances. Pure filled black including face, clothes, hair and tools. Read only by outer contour and negative spaces between limbs or equipment. Fast bold brush, funny, graphic caricature anatomy, legible even as a tiny smudge. No ground, shadows, lighting effects, outlines, internal decoration, labels, lettering, numbers, panels, scenery or extras. No armour. Keep every foot and prop inside the page. She repairs the dungeon lift for a living. Like a little bulldozer: impossibly squat square block torso, neckless great square jaw with jutting underbite, two stubby peg legs in flat clogs, two huge muscular forearms down to her knees, black hair sticking out back in one stiff low brush. Rolled-sleeve boilersuit. Giant protruding circular headlamp strapped to forehead like a locomotive headlight, and one ridiculous long open-ended wrench as big as she is with visibly forked crescent jaws. Show the weight: dragging the wrench, legs braced wrench upright, crouching to lever it, carrying it across her back, straining to hoist it, leaning on it bored. Get a white gap between face and wrench.
```

## [a1.png](source/a1.png)

Reference image [a1-ink.png](source/a1-ink.png). Kept. Strong jaw, hot lamp and a grounded drag. The face and headband are more resolved than the loose paint on the suit.

```text
One very rough colour key on a completely plain, smooth, solid mid-grey ground (#808080) filling the picture edge to edge. This is a fast first thought, loose searching ink contours with visible pentimenti inside the form, great slashes of opaque brush colour, soft pools of deep coloured shadow, lost edges. Leave passages barely indicated. No polish, no fine rendering, no clean vector fills. Show just ONE complete cartoon adult woman and her props, isolated with clear grey margin round every extremity, no cast shadow on the background or floor, no scenery, no writing, no border, no armour. The reference is for shape and pose. Do not show the other figures or the sheet. Landscape. Draw ONLY the TOP LEFT silhouette in colour, walking to the right, one hand dragging a ludicrously heavy long steel wrench trailing on the ground far behind to the left. Keep the profile, black brush ponytail, enormous projecting square chin, squat block of muscle on tiny stumpy legs, huge low forearms and the forked tool exactly that exaggerated. She fixes dungeon lifts, knows this one is about to fail. Crooked sardonic grin, brown skin with a streak of grease, pumpkin orange rolled-sleeve boilersuit shadowed in purple oxblood, dusty cobalt gloves and steel toes. A ridiculous strapped searchlight as big as her head projects from her forehead, blinding lemon-white lens is the brightest thing on her, honey light washes the brow, glove and jaw. No beam onto background.
```

## [a2-ink.png](source/a2-ink.png)

Kept. Top middle gives the tired leg clear space and the load a tall flat side. Bottom left folds her arms into her legs.

```text
Rough character designer's black thumbnail sheet. Landscape 3:2 white page. Exactly SIX separate SOLID BLACK silhouettes, three columns and two rows, generous clean white gutters. One complete person with all her props per cell. The SAME adult woman in six radically different full-body side or three-quarter stances. Pure filled black including face, clothes, hair and tools. Read only by outer contour and negative spaces between limbs or equipment. Fast bold brush, funny, graphic caricature anatomy, legible even as a tiny smudge. No ground, shadows, lighting effects, outlines, internal decoration, labels, lettering, numbers, panels, scenery or extras. No armour. Keep every foot and prop inside the page. She is an exhausted courier. A ludicrously tiny wiry adult with a gigantic pointed, forward-jutting face, two long swept-back pointed ears, skinny bent knees and enormous flat flipper feet. She is folded almost horizontal under one tall, perilously back-tilted rectangular parcel pack larger than her entire body. Lash a fat bedroll, a ridiculous teapot and a bouncing pair of spare shoes to its sides. The little face and large ears stick way OUT FRONT like the prow of a boat. Hurrying, knees buckling, tottering on a heel, heaving on the straps, high-stepping, almost tipping over backwards. Keep a clear white gap between the point of her nose and her toes.
```

## [a2.png](source/a2.png)

Reference image [a2-ink.png](source/a2-ink.png). Kept. The pack, point of the nose and flipper foot pull in three different directions. The tremble marks are part of the output.

```text
One very rough colour key on a completely plain, smooth, solid mid-grey ground (#808080) filling the picture edge to edge. This is a fast first thought, loose searching ink contours with visible pentimenti inside the form, great slashes of opaque brush colour, soft pools of deep coloured shadow, lost edges. Leave passages barely indicated. No polish, no fine rendering, no clean vector fills. Show just ONE complete cartoon adult woman and her props, isolated with clear grey margin round every extremity, no cast shadow on the background or floor, no scenery, no writing, no border, no armour. The reference is for shape and pose. Do not show the other figures or the sheet. Square format. Choose the TOP MIDDLE silhouette alone. Exact ludicrous high step right with front flipper foot up, long pointy nose tilted up towards deliverance, blade ear swept back, hair in a tiny knot, two trembling skinny knees, tiny folded adult body dwarfed by a taller-than-herself towering rectangular parcel pack rising vertically behind her. A roll tied high, teapot and spare shoes dangling behind on cords. Use spiky scratched pen and loose wet washes. Lemon yellow oilcloth on the great parcel lashed with black rope, plum bedroll, celery green skin, hot pink shorts over leggings and huge pink soft shoes. Reddened nose, eyes squeezed shut with the strain, both hands clutch the straps. Sulphur rim light above, violet shadows swallow the bottom of the pack. Keep it a few loose scribbles of colour.
```

## [a3-ink.png](source/a3-ink.png)

Superseded after the top middle recoil was used for colour. It opens a window between face and light. At lower left and lower middle the head, pole and braid joins are confused.

```text
Rough character designer's black thumbnail sheet. Landscape 3:2 white page. Exactly SIX separate SOLID BLACK silhouettes, three columns and two rows, generous clean white gutters. One complete person with all her props per cell. The SAME adult woman in six radically different full-body side or three-quarter stances. Pure filled black including face, clothes, hair and tools. Read only by outer contour and negative spaces between limbs or equipment. Fast bold brush, funny, graphic caricature anatomy, legible even as a tiny smudge. No ground, shadows, lighting effects, outlines, internal decoration, labels, lettering, numbers, panels, scenery or extras. No armour. Keep every foot and prop inside the page. The lantern bearer. An impossibly lanky, stooped, heron-like woman with a long curved bare neck, a high bald domed head, long hooked nose and a single very long trailing braid. Drowned in a vast high-collared bell coat, tall flared triangular sweep to the floor, two matchstick ankles with tiny pointed feet. One enormous angular hand emerges to carry a tall, skinny shepherd-hook pole with a large SQUARE lantern hanging from it, well out in front with clear white air all around the box. The pole is taller than her head. Try peering forward suspiciously, pulling back appalled, taking a long low stride, stooping, lifting the light, waiting regally. Keep the distinctive bent neck.
```

## [a3-ink-v2.png](source/a3-ink-v2.png)

Reference image [a3-ink.png](source/a3-ink.png). Rejected. The lower row now reads as kneel, reach and wait. In the upper row the hair still seems to grow from the neck or shoulder.

```text
Repair the two confused poses in this rough black silhouette sheet. Same six solid black thumbnail figures in two rows of three on white. TOP MIDDLE recoil pose is the key, keep it exactly as-is. Every pose has one domed head with a long beaked nose, a single long braid attached to the back of her HEAD, a very long skinny neck emerging from a high collar, long bell coat, two tiny feet and one continuous tall shepherd's crook with square lantern hanging from it. Keep her nose well away from the pole. In the BOTTOM LEFT replace the broken pose with her kneeling hunched low on one knee, peering up at the square lantern on the end of her tall upright crook. In BOTTOM MIDDLE keep her raising the light, but attach the braid cleanly to her head, well away from the other arm. Keep all six stances different, two arms and one head each, all full bodies and props in frame with white margin. Black shapes only, no text, no panels or internal detail. Landscape page.
```

## [a3-ink-v3.png](source/a3-ink-v3.png)

Reference image [a3-ink-v2.png](source/a3-ink-v2.png). Kept. The braids meet the head and the noses clear the staff. The recoil remains at top middle. In the kneeling pose the hands overlap on the crook.

```text
The attached silhouette study needs a small continuity correction. Move the entire long rope of braided hair in the three TOP poses so the root of each braid joins the BACK OF THE SKULL and hangs behind, with clean white air between hair and neck or coat. The neck is bare. Use the hair of the lower centre woman as the example. Leave white space between nose and pole at top left. Keep the same top centre recoiling pose and exactly the same three lower poses. All six full figures, comically long necks, hooked noses and tall poles with square lamps, solid black, no internal marks, white page 3:2, no text, no borders, rough thumbnail sketches.
```

## [a3.png](source/a3.png)

Reference image [a3-ink.png](source/a3-ink.png). Kept. The recoil and braid survive the move to colour, and most of the coat stays in shadow. The far hand seems to grow straight from the collar. The grip and pole need checking before any movement study.

```text
One very rough colour key on a completely plain, smooth, solid mid-grey ground (#808080) filling the picture edge to edge. This is a fast first thought, loose searching ink contours with visible pentimenti inside the form, great slashes of opaque brush colour, soft pools of deep coloured shadow, lost edges. Leave passages barely indicated. No polish, no fine rendering, no clean vector fills. Show just ONE complete cartoon adult woman and her props, isolated with clear grey margin round every extremity, no cast shadow on the background or floor, no scenery, no writing, no border, no armour. The reference is for shape and pose. Do not show the other figures or the sheet. Square format. Draw only TOP MIDDLE, the lantern bearer recoiling to the left, chin high, other hand flung up in horror. That comically curved swan neck above the upturned collar, domed nearly bald head with long lone silver braid hanging behind, sharp beak of a nose, skeletal fingers, absurdly tiny feet under the vast flaring hem of a floor-length high-collared coat three sizes too big. One thin but definite hooked pole held at arm's length to the right with a big square lantern suspended clear in front. Preserve that strong window of grey air above the arm. Almost all of her is lost in deep blue-black shadow. Electric turquoise-white lantern lights just the arch of brow above a monocle, palm and leading edge of the inky coat in a soft, eerie pool of mint light. Leave the grey backdrop clean. Wet, bleeding strokes, no detail in shadows.
```

## [a4-ink.png](source/a4-ink.png)

Superseded after the top left with its imperious chin and straight, separate brolly was used for colour. Too many near repeats of the walk and the lean.

```text
Rough character designer's black thumbnail sheet. Landscape 3:2 white page. Exactly SIX separate SOLID BLACK silhouettes, three columns and two rows, generous clean white gutters. One complete person with all her props per cell. The SAME adult woman in six radically different full-body side or three-quarter stances. Pure filled black including face, clothes, hair and tools. Read only by outer contour and negative spaces between limbs or equipment. Fast bold brush, funny, graphic caricature anatomy, legible even as a tiny smudge. No ground, shadows, lighting effects, outlines, internal decoration, labels, lettering, numbers, panels, scenery or extras. No armour. Keep every foot and prop inside the page. Grandmother, extremely old, extremely short. Her entire body is a perfect fat BALL about twice as wide as she is tall, a tiny head with a mountain of white hair in a huge spiral bun on top like the stem of a pumpkin (fill it solid black), obstinate pointy upturned nose and ridiculously tiny feet. One big old-fashioned bulbous clasp handbag nearly her own size hangs from one elbow and one folded long pointed umbrella with curved handle used like a walking stick in the other hand. Entirely unimpressed. Vary the attitude: proud chin up leaning on brolly, fast waddle, peering down, tapping the umbrella, leaning back, marching in a huff. Leave gaps either side of the ball body so the props pop out.
```

## [a4-ink-v2.png](source/a4-ink-v2.png)

Reference image [a4-ink.png](source/a4-ink.png). Kept. Preserves the chin-up pose. The three new umbrella gestures test how far the two circles can move and still read. The floating one is a pose experiment only.

```text
Use the attached black silhouette sheet as the design. Keep all three TOP poses including the raised chin in the first pose exactly as drawn. Change the BOTTOM row only to achieve much more different stances. Same tiny round elderly woman with an enormous spiral bun on top, pin feet, gigantic handbag, umbrella. Bottom left: she floats in profile from her OPEN umbrella like a parachute, bag trailing below, feet stuck out. Bottom middle: she leans way back in alarm, jabbing the closed umbrella straight out in front, purse behind. Bottom right: she is sitting on the floor with her two shoes pointing out in front, bag beside her, waving the closed umbrella overhead furiously. Maintain the perfect circle proportions. Exactly six separate all black silhouettes with generous gaps in two rows of three on white, all whole within the page, consistent scale, pure quick graphic thumbnails, no tone, no framing, no text, landscape 3:2.
```

## [a4.png](source/a4.png)

Reference image [a4-ink.png](source/a4-ink.png). Kept. The chin and side-eye sell her patience running out. Both the bun and the body read as circles even without the props.

```text
One very rough colour key on a completely plain, smooth, solid mid-grey ground (#808080) filling the picture edge to edge. This is a fast first thought, loose searching ink contours with visible pentimenti inside the form, great slashes of opaque brush colour, soft pools of deep coloured shadow, lost edges. Leave passages barely indicated. No polish, no fine rendering, no clean vector fills. Show just ONE complete cartoon adult woman and her props, isolated with clear grey margin round every extremity, no cast shadow on the background or floor, no scenery, no writing, no border, no armour. The reference is for shape and pose. Do not show the other figures or the sheet. Square format. Only TOP LEFT, chin raised disdainfully to the right, leaning with one hand on the tall folded pointed umbrella to the right, gripping an enormous clasp handbag at arm's length low on left. Follow this silhouette closely. A truly ancient lady, absurdly short, her perfectly round balloon of a body balanced on two minuscule high-button shoes, enormous white spiral bun, tiny pointy upturned nose and fierce sideways scowl over half-moon glasses. Broad scribbly waxy strokes of raspberry pink dress over wine-dark shadows, a few fat cream dots, bright chartreuse green bag with two gold knobs, black cherry folded brolly, purple shadows in the silver hair. Strong soft light glancing from above left. Everything about her says she has waited three days for this lift.
```

## [a5-ink.png](source/a5-ink.png)

Superseded after the top left stride was used for colour. Top left puts clean air between her arms, tuft and legs. Top middle has an extra arm and lower left repeats the stride.

```text
Rough character designer's black thumbnail sheet. Landscape 3:2 white page. Exactly SIX separate SOLID BLACK silhouettes, three columns and two rows, generous clean white gutters. One complete person with all her props per cell. The SAME adult woman in six radically different full-body side or three-quarter stances. Pure filled black including face, clothes, hair and tools. Read only by outer contour and negative spaces between limbs or equipment. Fast bold brush, funny, graphic caricature anatomy, legible even as a tiny smudge. No ground, shadows, lighting effects, outlines, internal decoration, labels, lettering, numbers, panels, scenery or extras. No armour. Keep every foot and prop inside the page. The runner. A whippy human road-runner caricature, tiny wedge face with a racing jaw. Two absurdly LONG angular spring legs make up FOUR FIFTHS of her entire height, with knobbly high knees, thick scythe calves, skinny ankles, long sharp slippers. A comically SHORT bean torso in a fitted track suit. Single enormous solid swept tuft of hair that sticks UP then bends sharply back like a waving rectangular flag, a clear bold shape taller than the head in every pose. Nose forward. Sprinting airborne, screeching halt, on tiptoe, taking a huge stride, stretching, high-knee run. Keep those elastic legs and tuft well separated from the arms. No gear.
```

## [a5-ink-v2.png](source/a5-ink-v2.png)

Reference image [a5-ink.png](source/a5-ink.png). Rejected. The braking pose has two arms now, and there is a new crouch. The crouching legs line up into one shape.

```text
Fix this rough black silhouette sheet. Exactly six silhouettes, same two rows of three in the same slots against pure white. Keep the TOP LEFT running pose exactly as it is, that one is essential. Correct the TOP MIDDLE pose, which has an extra arm: show her braking with exactly two arms, one on either side of her torso, one hand behind her and one in front, knees bent, heels down. Change the BOTTOM LEFT pose to a compact deep crouch, poised to launch, both hands planted on ground. Retain the other silhouettes, the big solid single flag of hair, ridiculously long legs with huge curved calves, minuscule torsos. All poses are the same adult female athlete in full tracksuit. Exactly two arms and two legs each. Pure filled black brush shapes, no interior details, clear white gaps, no numbers or letters. Wide page, all limbs in frame.
```

## [a5-ink-v3.png](source/a5-ink-v3.png)

Reference image [a5-ink-v2.png](source/a5-ink-v2.png). Kept. The launch now shows two feet and two hands, and the top left stride carries through to colour.

```text
Change only ONE pose in the attached six-silhouette study, the crouching one in the lower left. Her legs overlap completely in this side view. Separate the legs of this lower left athlete by extending her far leg back behind her to the left with her toe touching the ground. Her near leg stays bent under her, both arms stretched down in front, two hands on the ground, about to spring forward. Keep her huge flag shaped tuft and tiny torso intact. Keep all five other poses exactly as they are, especially the top left. Same six solid black full body silhouettes on white in 3 columns x 2 rows, all inside the wide 3:2 page with clean white margin. No text, no borders or symbols. Keep these rough.
```

## [a5.png](source/a5.png)

Reference image [a5-ink.png](source/a5-ink.png). Kept. The banner is hair, anchored to the skull. The body is compressed into the narrow gap between tuft and thigh. This is an airborne stride.

```text
One very rough colour key on a completely plain, smooth, solid mid-grey ground (#808080) filling the picture edge to edge. This is a fast first thought, loose searching ink contours with visible pentimenti inside the form, great slashes of opaque brush colour, soft pools of deep coloured shadow, lost edges. Leave passages barely indicated. No polish, no fine rendering, no clean vector fills. Show just ONE complete cartoon adult woman and her props, isolated with clear grey margin round every extremity, no cast shadow on the background or floor, no scenery, no writing, no border, no armour. The reference is for shape and pose. Do not show the other figures or the sheet. Landscape. Only TOP LEFT, right-facing airborne runner, headlong stride. Match the silhouette precisely, long whip-thin spring legs with outrageous scythe calves nearly FOUR FIFTHS of her height, tiny squeezed torso, pointy jaw leading, fists pumping, one giant pennant-shaped solid tuft of hair growing UP then snapping backwards, at least five times the size of her head. This is hair, no actual flag or ribbon. Wild toothy look of delight at her own impossible speed, dark brown skin and horizontal white smile. The flame of hair is screaming vermilion, flying in one shape. Full length violet track suit, bright white racing stripe right down each long leg to citron pointed shoes. Broken charcoal speed in the contours, light flashes on the knees, deep indigo undersides. Keep the background empty, no trails.
```

## [a6-ink.png](source/a6-ink.png)

Superseded after the top right march was used for colour. It separates the boots and gives the pan room. Top left reads as a front view.

```text
Rough character designer's black thumbnail sheet. Landscape 3:2 white page. Exactly SIX separate SOLID BLACK silhouettes, three columns and two rows, generous clean white gutters. One complete person with all her props per cell. The SAME adult woman in six radically different full-body side or three-quarter stances. Pure filled black including face, clothes, hair and tools. Read only by outer contour and negative spaces between limbs or equipment. Fast bold brush, funny, graphic caricature anatomy, legible even as a tiny smudge. No ground, shadows, lighting effects, outlines, internal decoration, labels, lettering, numbers, panels, scenery or extras. No armour. Keep every foot and prop inside the page. The canteen cook: a mountainous upside down triangle. Shoulders absurdly broad FOUR times hip width, huge sloping upper arms, absurdly tiny head sunk in the middle with an enormous long thin moustache of a nose, flat-top buzz cut and one sticking-out ear. Round belly under a tied apron. Extremely close together little bowed legs ending in two colossal clomping work boots. A single heavy deep frying pan with round disc bowl, held by a long handle out in clear white space at her side. No hat, no other tool. She is a formidable impatient mother of ten. Standing square, sniffing the pan, plodding, flipping an egg, holding pan up to her ear, scowling over her shoulder. Three-quarter views show the monumental width.
```

## [a6-ink-v2.png](source/a6-ink-v2.png)

Reference image [a6-ink.png](source/a6-ink.png). Kept. The shoulder carry turns the head into profile. Top middle tangles the nose and pan. The marching pose avoids this.

```text
Reference is a rough silhouette sheet of one adult woman cook. Change only the top LEFT silhouette from straight-on to a very clear three-quarter view facing left. She is resting the frying pan across one shoulder, holding it by its handle, other huge fist on hip, glowering long thin straight nose in profile. Keep her flat-top hair, minuscule head, massive shoulders and boots, with a white gap between them. Keep all five other silhouettes exactly as they are, particularly top RIGHT where she marches with the pan. Six solid black full cartoon silhouettes spaced apart, all feet, hands and props inside the white page, bold black brush only, no text, no numbers, no borders, landscape 3:2.
```

## [a6.png](source/a6.png)

Reference image [a6-ink.png](source/a6-ink.png). Kept. The tiny head sinks into the shoulders and the boots swing well clear. Tiny head, pan and apron make a useful test of which part of this design carries at a distance.

```text
One very rough colour key on a completely plain, smooth, solid mid-grey ground (#808080) filling the picture edge to edge. This is a fast first thought, loose searching ink contours with visible pentimenti inside the form, great slashes of opaque brush colour, soft pools of deep coloured shadow, lost edges. Leave passages barely indicated. No polish, no fine rendering, no clean vector fills. Show just ONE complete cartoon adult woman and her props, isolated with clear grey margin round every extremity, no cast shadow on the background or floor, no scenery, no writing, no border, no armour. The reference is for shape and pose. Do not show the other figures or the sheet. Landscape. Draw only the TOP RIGHT marching cook, pan level out to the right. One planted boot and one swinging forward. Follow the tiny head, monumental almost horizontal shoulder span, two enormous ham arms, tucked belly, bowed little legs and huge boots of that silhouette EXACTLY. Tiny middle-aged face with a disproportionately long narrow nose, sticking-out ears with small gold hoops and a flat top of cropped salt-and-pepper hair, commanding glare. A single shallow frying pan solidly gripped in the forward fist. Her pale butter-yellow floury apron across that huge torso catches the light. Strong forearms in deep burnt sienna shadow, navy rolled sleeves, huge shiny black rubber work boots with red soles. Chalky dry scumbling in big simple masses. Few marks, very unfinished.
```

## [b1.png](source/b1.png)

Kept. A lit pile of plates almost touches a sleeping guard's helmet. The ink leaves a big quiet void overhead, with rock teeth along the top.

```text
Single wide landscape 3:2 image, a very ROUGH thumbnail for a lighting and style exploration. Straight SIDE ELEVATION cutaway into an underground guard barracks. Front wall gone, look square-on, both whole storeys visible at once edge to edge, no isometric or overhead view. Upstairs is the sleeping loft with stacked bunks at left and right. One rung ladder just to left of centre connects both floors through a hatch. Downstairs a mess table right of centre, a rack of pole weapons at the left end and another at the far right, one small lone caricature guard for scale, ONE hanging lamp over the table. No other people. Dark stone frames it. Group the details at the light, let at least half of the image fall into real darkness. Depth, soft light and weight. Very loose early sketch with big economical marks, deliberately unresolved areas, no fine detail. No letters, text, borders or interface. Wet black ink. One egg-yolk pool. A huge overloaded calligraphy brush dragging and splattering across ivory fibre, dry bristle scars, hasty angular pen marks, pooled black washes bleeding at the edges. Black eats the ends of both rooms. The only colour in the entire drawing is an amber oil lamp and the dripping honey wash of light it casts across the mess table. Below it the tiny sentry nods off over a ludicrously tall stack of plates, point of his helmet almost touching them. Vaults above like the open jaws of a beast with huge crooked stone teeth. Indicate a couple of pale blankets and spear glints with the lightest touch. Let the shapes dissolve into the ink. Spare and stark, as if sketched in under two minutes.
```

## [b2.png](source/b2.png)

Kept. The water makes a bright entrance and a path of reflections. The second pool of light competes with it and the table dwarfs the guard.

```text
Single wide landscape 3:2 image, a very ROUGH thumbnail for a lighting and style exploration. Straight SIDE ELEVATION cutaway into an underground guard barracks. Front wall gone, look square-on, both whole storeys visible at once edge to edge, no isometric or overhead view. Upstairs is the sleeping loft with stacked bunks at left and right. One rung ladder just to left of centre connects both floors through a hatch. Downstairs a mess table right of centre, a rack of pole weapons at the left end and another at the far right, one small lone caricature guard for scale, ONE hanging lamp over the table. No other people. Dark stone frames it. Group the details at the light, let at least half of the image fall into real darkness. Depth, soft light and weight. Very loose early sketch with big economical marks, deliberately unresolved areas, no fine detail. No letters, text, borders or interface. A misty, soft-edged gouache colour study with almost NO outlines. Violet and blue-black rock recedes in veils into a cavern behind the room. A crystal-clear turquoise underground river has burst out of a pipe and pours down in one great luminous green-blue veil just behind the LEFT end of the lower hall, the overwhelming light source. A shallow trickle crosses the floor, rippling reflections on the stone ceiling. Low cool fog curls around thick columns in distinct layers. The bunks have drooping aubergine blankets. A tiny warm peach lamp and a single squat guard perched with feet up on the table looking at the rising water, just two daubs, a secondary note. Use huge wet painterly gestures, dark foreground framing, mysterious and funny. Keep the brightest lights low on the left.
```

## [b3.png](source/b3.png)

Kept. The chain supports and broom make the architecture part of the joke. The busy top floor and sharp lines compete with the guard.

```text
Single wide landscape 3:2 image, a very ROUGH thumbnail for a lighting and style exploration. Straight SIDE ELEVATION cutaway into an underground guard barracks. Front wall gone, look square-on, both whole storeys visible at once edge to edge, no isometric or overhead view. Upstairs is the sleeping loft with stacked bunks at left and right. One rung ladder just to left of centre connects both floors through a hatch. Downstairs a mess table right of centre, a rack of pole weapons at the left end and another at the far right, one small lone caricature guard for scale, ONE hanging lamp over the table. No other people. Dark stone frames it. Group the details at the light, let at least half of the image fall into real darkness. Depth, soft light and weight. Very loose early sketch with big economical marks, deliberately unresolved areas, no fine detail. No letters, text, borders or interface. A mad, elastic, hand-drawn cartoon. Fast scribbly plum-black nib lines looping and doubling back over loose poisonous chartreuse and violet marker washes. Architecture is very crooked, droops, lurches and leans like exhausted knees, criss-crossed timbers buckling, a comically sagging top floor slung by giant chains from the stone. Rung ladder bends with the load. Creaky tilted bunk beds. A tiny pear-shaped sentry below holds a single overwhelmed broom handle straight up to prop it all up. Brightest spot a tilted chartreuse lamp swinging above the table, casting a skew cone of sick yellow-green light across the sentry and long distorted shadows up to the bunks. Great empty fields of deep purple shadow at edges. Elastic black comedy, keep it fast and scruffy, all the lines have a pulse.
```

## [b4.png](source/b4.png)

Rejected. A second sentry appeared between the ladder and the table. Retained here only as the input to the correction.

```text
Single wide landscape 3:2 image, a very ROUGH thumbnail for a lighting and style exploration. Straight SIDE ELEVATION cutaway into an underground guard barracks. Front wall gone, look square-on, both whole storeys visible at once edge to edge, no isometric or overhead view. Upstairs is the sleeping loft with stacked bunks at left and right. One rung ladder just to left of centre connects both floors through a hatch. Downstairs a mess table right of centre, a rack of pole weapons at the left end and another at the far right, one small lone caricature guard for scale, ONE hanging lamp over the table. No other people. Dark stone frames it. Group the details at the light, let at least half of the image fall into real darkness. Depth, soft light and weight. Very loose early sketch with big economical marks, deliberately unresolved areas, no fine detail. No letters, text, borders or interface. An oil pastel study on coarse dark brown board. Massive, blunt, rounded, toy-like volumes, dramatic foreshortening of thickness only, each stroke as wide as a pillow. Sculpt the dungeon out of stacked enormous ochre salt blocks with bulging corners. Big rubbed patches of terracotta, near black chocolate purple and mustard. Soft warm bounced light, gritty wax scuffs, no outlines, absolutely no little masonry lines. One bright slanting wedge of hot afternoon sunlight from a slit high at the far RIGHT of the loft hits a red check blanket and sprays crumbs of gold down the side of a monumental fat support pillar. The lamp downstairs is unlit. One small square sentry on the loft tries to tuck in the enormous blanket. Beneath, spare blocky furniture and a few fork shadows emerge from the darkness. A quick experiment with mass, resting weight and grain.
```

## [b4-v2.png](source/b4-v2.png)

Reference image [b4.png](source/b4.png). Kept. The corrected pastel has a single upstairs guard. The warm diagonal, bulky blocks and texture survive. The entire bottom floor feels safe.

```text
Use the attached rough oil pastel sketch as the edit target. Remove only the extra short standing guard downstairs between the ladder and the table. Leave that spot empty with the same dark brown wall and floor there. There must be exactly ONE person in this whole picture, the little guard upstairs holding the blanket. Preserve the entire two-storey side-on cutaway composition, the golden ray across the red checked blanket, unlit hanging lamp, weapons on both racks, ladder, bunks, the table, all the warm blocky volumes and the gritty loose pastel strokes. Do not refine the sketch. Keep the same wide 3:2 framing, no lettering.
```

## [b5.png](source/b5.png)

Kept. The tiny hot grille and reflection work against the cold wash. Some of the smallest frost marks and both pairs of socks disappear at reduced size.

```text
Single wide landscape 3:2 image, a very ROUGH thumbnail for a lighting and style exploration. Straight SIDE ELEVATION cutaway into an underground guard barracks. Front wall gone, look square-on, both whole storeys visible at once edge to edge, no isometric or overhead view. Upstairs is the sleeping loft with stacked bunks at left and right. One rung ladder just to left of centre connects both floors through a hatch. Downstairs a mess table right of centre, a rack of pole weapons at the left end and another at the far right, one small lone caricature guard for scale, ONE hanging lamp over the table. No other people. Dark stone frames it. Group the details at the light, let at least half of the image fall into real darkness. Depth, soft light and weight. Very loose early sketch with big economical marks, deliberately unresolved areas, no fine detail. No letters, text, borders or interface. An icebox with one scarlet coal stove. Thin graphite scratching over wet-on-wet Prussian blue watercolour, salt crystals, tide marks, sharp flicks of white chalk on unfriendly icicles. Cold empty air upstairs, beds carved into deep cracks of the ice, damp socks frozen stiff standing up. A tiny fat shivering guard wrapped like a dumpling thaws his feet against a small round belly stove on the lower RIGHT beside the table. A single intense vermilion crimson fire glows through the stove grille, its bright red light smeared along the frozen floor underneath the kitchen bench and lick of red on his nose is the focus. Long soot flue. A dark extinguished lamp. Asymmetric, biting cold, huge blue-black washes with only a few spider-thin broken details. Absolutely no global warm light.
```

## [b6.png](source/b6.png)

Rejected. Strong backlight but two guards again. The guard upstairs is also handling bedding, as in B4.

```text
Single wide landscape 3:2 image, a very ROUGH thumbnail for a lighting and style exploration. Straight SIDE ELEVATION cutaway into an underground guard barracks. Front wall gone, look square-on, both whole storeys visible at once edge to edge, no isometric or overhead view. Upstairs is the sleeping loft with stacked bunks at left and right. One rung ladder just to left of centre connects both floors through a hatch. Downstairs a mess table right of centre, a rack of pole weapons at the left end and another at the far right, one small lone caricature guard for scale, ONE hanging lamp over the table. No other people. Dark stone frames it. Group the details at the light, let at least half of the image fall into real darkness. Depth, soft light and weight. Very loose early sketch with big economical marks, deliberately unresolved areas, no fine detail. No letters, text, borders or interface. A monochrome nocturne. ONLY deep cobalt blue, through foggy blue to white-blue. Rough soft charcoal rubbed into blue pigment, big soft eraser marks, heavily backlit silhouette staging. A great circular ventilation fan like a moon fills the back wall of the upper RIGHT loft behind the bunks, blades stopped against brilliant light from the mineshaft. One tiny sentry on the upper gallery silhouetted in front, struggling with a billowing bedsheet. A fan of soft slanted dusty light shafts crosses behind the ladder down to the table. Unlit lamp a simple black droplet. Distinct depth planes with almost black near objects, ghostly ones behind, soft-edged rock. A study of darkness and one gigantic circle of light. No other light source, no other hue.
```

## [b6-v2.png](source/b6-v2.png)

Reference image [b6.png](source/b6.png). Rejected. The generator removed the extra figure but the windswept pose reads as three legs against the rail. Returned to the first image for a simpler correction.

```text
The attached blue charcoal thumbnail is the edit target. Remove the downstairs guard and the spear in his hand completely, leaving mist and the shaft of light there between the weapons rack and ladder. Keep exactly ONE guard in this picture, upstairs. Show this one as a funny dark silhouette clinging with both hands to the railing as the great fan blows his legs and long scarf sideways to the left, lose the bedsheet in his hands. Preserve the huge round fan backlighting him, soft crossing shafts of light, both bunks, both weapon racks, ladder, unlit lamp and table. No other people anywhere. Keep the same two-storey side-on composition and 3:2 aspect. Rough charcoal block-in in cobalt, deep blue-black and blue white only. Keep the drawing loose. No text.
```

## [b6-v3.png](source/b6-v3.png)

Reference image [b6.png](source/b6.png). Kept. One clear silhouette against the fan. This and B4 both use bedding in the upper right. The cool beams and backlit outline take the place of B4's reflected warmth and soft volumes.

```text
Correct the number of people in the reference. Erase the silhouetted man downstairs and the spear in his hand. Leave empty blue mist in that space, between the left weapon rack and the ladder. Keep the ONE person upstairs holding a billowing white sheet exactly as is. Keep everything else as it is, including the rough blue charcoal texture, dramatic shafts of blue light, huge ventilation fan and the whole two-storey side-on composition in 3:2. No other changes. No words.
```

## [b7.png](source/b7.png)

Kept. The gate and long shadows carry alarm across both levels. The fleeing guard is much darker than the doorway.

```text
Single wide landscape 3:2 image, a very ROUGH thumbnail for a lighting and style exploration. Straight SIDE ELEVATION cutaway into an underground guard barracks. Front wall gone, look square-on, both whole storeys visible at once edge to edge, no isometric or overhead view. Upstairs is the sleeping loft with stacked bunks at left and right. One rung ladder just to left of centre connects both floors through a hatch. Downstairs a mess table right of centre, a rack of pole weapons at the left end and another at the far right, one small lone caricature guard for scale, ONE hanging lamp over the table. No other people. Dark stone frames it. Group the details at the light, let at least half of the image fall into real darkness. Depth, soft light and weight. Very loose early sketch with big economical marks, deliberately unresolved areas, no fine detail. No letters, text, borders or interface. A violent red alarm. Draw with a blunt gouge, a scratchboard print study over black ink and red chalk rubbed into the paper. Furious slashing strokes, long parallel cuts and black wedges, theatrical red mist and soft crimson bounce. A barred gate flung open at the extreme left of the ground floor blasts a nearly white red wedge horizontally across the floor to the ladder, flinging long barred shadows across the table like claws. One tiny startled guard racing right away from it in an absurdly tall hat, spear behind. Long swags of black banners upstairs, three quick pale scratches to suggest a pillow. Lamp swinging dark, no warm glow. Radical diagonal graphic composition within the two horizontal storeys, drastic lost edges, real volumes emerging from the dark. Keep dense marks only near the gate. No orange or blue.
```

## [b8.png](source/b8.png)

Kept. The tilted lamp yields to the mushrooms. The left rack and bed get very dark and the central cluster swallows much of the table.

```text
Single wide landscape 3:2 image, a very ROUGH thumbnail for a lighting and style exploration. Straight SIDE ELEVATION cutaway into an underground guard barracks. Front wall gone, look square-on, both whole storeys visible at once edge to edge, no isometric or overhead view. Upstairs is the sleeping loft with stacked bunks at left and right. One rung ladder just to left of centre connects both floors through a hatch. Downstairs a mess table right of centre, a rack of pole weapons at the left end and another at the far right, one small lone caricature guard for scale, ONE hanging lamp over the table. No other people. Dark stone frames it. Group the details at the light, let at least half of the image fall into real darkness. Depth, soft light and weight. Very loose early sketch with big economical marks, deliberately unresolved areas, no fine detail. No letters, text, borders or interface. Lush damp dark green cavern. Draw this as a ghostly botanical night study in loose sweeping strokes of green and pale citron chalk on black paper. The barracks is built INSIDE the hollow fossil ribcage of an immense extinct animal, ribs curving from ground floor to arch over the loft as structural supports. Thick velvet moss on the bunk planks. One glowing cluster of great pale lemon mushroom caps sprouts THROUGH the mess table, pushing the lamp aside. Their luminous undersides throw an eerie diffuse uplight onto one tiny scowling sentry chopping a mushroom like firewood, the undersides of the bunks and a few bone arches. Emerald spore dust in the central light dies into pitch dark bottle-green shadows. Strong organic curves, rough powdery smears. Huge impenetrable still areas, spend the few sharp marks near the fungi. No sky or daylight.
```

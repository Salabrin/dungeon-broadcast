# ART.C1   /   Round 6 sources

The built-in `image_gen.imagegen` tool made every picture. Each entry below records one call, its ordered image inputs, complete submitted prompt and disposition. Opaque output throughout (`transparent_background: false`). No seed, model version or quality setting was reported. The [source](source/) files are byte copies of the generator outputs. No hand edits.

[Brief and results](../../../docs/stages/ART.C1/ROUND-6.md) · [Cast references](../round5/SOURCES.md) · [Stone painting reference](../round4/source/m3-v3.png)

The veteran in P1, P2 and the first costume in P3 sets the facial structure, silhouette and colour. The figures in V use P1 and P3 for the manner of drawing. M3 sets the material, colour, depth and detail of the objects and architecture. Only the guides from [blockout.mjs](blockout.mjs) set the layout. A rejection can serve as the starting point for another attempt.

## Building the comparisons

Use Node 24 and the repository's existing dependencies from `npm ci`. Run `node art/concept/round6/pick.mjs` from the root. Set `CHROME` to the browser executable if necessary. [pick.mjs](pick.mjs) uses [the previous canvas runner](../round5/canvas.mjs) and rebuilds the plans and checks first. To regenerate the plans and a single overlay on their own, run e.g. `node art/concept/round6/blockout.mjs x1-v4`. Neither script writes to the paintings.

- [U](pick-model.png) uses the whole turnaround for U1 and repeats its actual third view for U2. There is no second interpretation of the profile. The script uses landmarks measured on that view and samples one sRGB pixel per swatch. The scale counts the hair. Joint positions hidden inside the coat and trousers are estimates.
- [V](pick-enemies.png) uses four painted lineups. The script groups connected marks by centre of mass on the grey field. The threshold is 20 channel levels from mid-grey. It discards specks below 38 pixels and fills tiny enclosed holes for the grey silhouette only. It matches each figure to both dimensions in [sizes](../../../src/sim/provingFloor.ts), including carried gear. This narrows some bodies, especially the squatters. Open the linked source paintings to see the original proportions. Each alternative has a veteran beside it. The small creatures share the silhouette between each pair. The strip uses 12 ÷ 1.95 px per step, dimensions rounded to whole pixels, and repeats each pixel at 4×. Compare at 100%.
- [W](pick-props.png) shows two entire paintings at native resolution. The dark lines beneath the objects and all visible fixings are part of the generated pictures.
- [X](pick-places.png) uses [three line plans](layout/) and a separate [overlay for every painting](checks/). The script clips the proving floor spaces and line segments to each window, retaining the shortened ends of walking lines. Door height and hatch cuts come from the solids. Ladder rails illustrate the centre lines. Their spacing is illustrative. A ladder meeting a deck leaves a gap in the guide. The paintings can also show a climb over the front edge. The script fits the complete image to the original plan for each overlay. Cyan traces surfaces, pink the climbs and doors. The two yellow boxes are size comparisons on the boss floor and left ledge, at example positions. The reduced paintings are a quarter of the width and height of the large copies on the sheet.

## Attempts

29 calls, 10 selections and 19 rejections. U2 uses the selected turnaround directly. All 16 room attempts have individual overlays.

## [u1.png](source/u1.png)

Rejected. Stood him too straight and made the head small for the shoulders. The front lost the streak.

Inputs in order — [p1.png](../round5/source/p1.png), [p2.png](../round5/source/p2.png), [p3.png](../round5/source/p3.png).

```text
Make one wide 5:2 character model turnaround of the SAME man from the first standing pose at upper left of reference 1. Reference 2 fixes his face, reference 3 first man fixes the clothes. Match the painted cartoon line, warm rim and blocky expressive brushstrokes exactly. Four complete standing views of this older, very lanky, tired man, equally spaced in ONE row. Left to right: looking straight toward us with BOTH eyes equally visible, turned forty-five degrees toward the right, exact right-facing profile as at top left of reference 1, and squarely away with only the back of his head showing. Neutral idle stance of that first pose throughout, feet planted close together, same stooped shoulders and long crane of his neck, both hands deep in the coat pockets. Same scale, all four crowns level, shoe soles touching one common imaginary baseline, no crop. His height including hair is four head lengths. Keep the long bony face with hooked nose, weary heavy lids and stubble, wind-swept tangle of dark hair with one narrow silver streak at the temple. Open throat, dusty pink mauve long coat, wide notched lapels, cuffed sleeves, brass buttons, olive waistcoat, baggy cropped honey trousers, very thin dark shins and oversized scuffed brown lace-up shoes. Same coat split at back. NO scarf, neckwear, hat or extra mark. Plain uniform mid-grey #808080 background right to the edges. Generous grey margins and clear gaps. No shadows on ground, no text, no lines or props.
```

## [u1-v2.png](source/u1-v2.png)

Rejected. His head grew too far and the neck reached too far forward. Both middle heads read as profiles.

Inputs in order — [p1.png](../round5/source/p1.png), [u1.png](source/u1.png), [p2.png](../round5/source/p2.png), [p3.png](../round5/source/p3.png).

```text
Use the top left man from the first image for EXACT proportions including large head and his very bent back. Produce the four view turnaround in image two with those corrected proportions. Those feet and heads must be at the same level in all views. Important: make the head of each figure 25 percent bigger, enlarge the tousled hair and match the drooping hook of his upper back, short skinny shins and large scuffed brown laceups of reference ONE. Hunched right over, head forward like first picture. About FOUR head lengths tall with hair. He is sagging inside an outsized coat. Keep his face as expressive and paint as textured as in reference three, warm rim, his narrow silver streak in ALL views including the front. Fourth reference for the clothes of its leftmost man only. Bare neck. Pose as in second picture, four full-body standing idle views with hands buried in coat pockets in one row: straight on, three quarter toward right, exact rightward profile, straight back view. Keep him in those proportions throughout. Warm mauve long coat with back vent, olive waistcoat, baggy ochre trousers. No scarf, no new marks, no props, no text or ground. Grey #808080 uniform neutral field behind, ample margins, absolutely no crops or overlapping. Landscape 5:2.
```

## [u1-v3.png](source/u1-v3.png)

Rejected. Stance and streak returned but the far eye was a sliver. The second and third heads still looked too similar.

Inputs in order — [u1.png](source/u1.png), [u1-v2.png](source/u1-v2.png), [p1.png](../round5/source/p1.png), [p2.png](../round5/source/p2.png), [p3.png](../round5/source/p3.png).

```text
Refine the FIRST full character turnaround. Take exactly the middle ground between the first two pages in head size and lean. First is too upright, second is too bent and his hair too huge. Match the TOP LEFT man in image THREE. Make his head exactly a FIFTH larger than first, stoop his neck just a little more. Keep all four views of image ONE exactly in that order, align the shoes. View two must be CLEARLY a three-quarter turn, nose still inside the outline of his cheek, show his other eye too. View three his exact profile to the right, showing one eye. View one directly front, fourth straight from the back. Same eyes, hawk nose, stubble, thin grey lock at the temple, wry and exhausted as in fourth picture. The same clothes as leftmost figure in fifth picture: keep the long dusty rose coat and cuffs, olive waistcoat, gold button, baggy buff breeches and laceups. All views hands deep in pockets, shoes planted level. No scarf. Slim, loose-limbed and exaggerated, same dark line and witty cartoon brushwork. Wide 5:2 mid-grey #808080, no floor, shadows, text or extras. Comfortable clear margins.
```

## [u1-v4.png](source/u1-v4.png)

Kept. Two eyes in the turn and one in profile. The cuffs, pockets, stoop and split hem hold together. The front looks a little straighter and the hair sweeps differently at the back.

Inputs in order — [u1-v3.png](source/u1-v3.png), [p2.png](../round5/source/p2.png), [p1.png](../round5/source/p1.png), [p3.png](../round5/source/p3.png).

```text
Change ONLY view two in the first picture, counting from left. Turn his whole head and body TOWARD the viewer a further 30 degrees so that it reads as a true three-quarter view. BOTH eyes must be completely visible in this second view. Show the far cheek and both sides of the chin. Keep him stooped, same rueful tired expression, drooping lids, grey streak, stubble, long face and lanky thin build. Hands in pockets. Keep EVERY other view exactly as in the first picture. Match brushwork texture, clothes, the big boots, the sizes and precise alignments and grey background of the first image. Second image only for the face and remaining two only for the character look. No added marks or scarf, absolutely no words. Complete wide 5:2 turnaround with all head and shoe edges matching the original.
```

## [v1.png](source/v1.png)

Kept. The bundle, skillet and basket give the scavengers different weights and professions. The loupe and spoons recede first.

Inputs in order — [p1.png](../round5/source/p1.png), [p3.png](../round5/source/p3.png).

```text
Paint new adversaries in the caricature manner of the two supplied cast sheets. Use the references only for lively tapering dark contours, expressive angular faces, bold proportions, hot bevels of light, hand-painted cloth and warm shadows. No one from the references appears. Full colour against absolutely flat mid-grey #808080, no ground shadows, no writing or frames. Threatening, funny and distinct, never cute, never realistically proportioned. Leave generous grey gaps and outer margins around the full silhouettes, with absolutely no overlap. One wide 5:2 lineup of THREE completely different small adult scavengers who live underground. Full bodies at identical height, three distinct outlines centred in equal thirds of the canvas, boots on one baseline, looking toward the right. Each figure about 1.8 times as tall as wide, compact, with weapon and bags tucked in close. LEFT a wiry elderly woman all elbows with a towering scarlet wrapped turban made of stolen dishrags, one squinting eye and a gold tooth, a huge pair of closed tailor's shears in both hands poised to snip, patchwork ochre skirt and pointed boots. CENTRE a bald pugnacious pear-shaped red-haired little man with his chin jutting out, hairy brows, a round black skillet strapped to his belly as armour over a blue smock, fist cocked around a short iron meat tenderiser and stupidly small shoes. RIGHT a vicious bony adult tunnel dweller crouched under an oversized moss-green wicker creel with stolen spoons sticking out like spines, long pointed ears, patched jerkin, bent knees, buck teeth and a nasty curved oyster knife, one eye magnified by a loupe. All visibly grown, weary, fully clothed people.
```

## [v2.png](source/v2.png)

Kept. The spoon, empty purse and time clock give the guards three different complaints. Only the tall helm and the bright red uniform stand a chance at a distance.

Inputs in order — [p1.png](../round5/source/p1.png), [p3.png](../round5/source/p3.png).

```text
Paint new adversaries in the caricature manner of the two supplied cast sheets. Use the references only for lively tapering dark contours, expressive angular faces, bold proportions, hot bevels of light, hand-painted cloth and warm shadows. No one from the references appears. Full colour against absolutely flat mid-grey #808080, no ground shadows, no writing or frames. Threatening, funny and distinct, never cute, never realistically proportioned. Leave generous grey gaps and outer margins around the full silhouettes, with absolutely no overlap. Wide 5:2 row of THREE dangerous underpaid adult guards, all armoured with the same small gold hand badge, all around three and a half heads tall. Three distinct full body silhouettes, boots on one line, crowns same height. Centred in three equal thirds of page, facing right. Keep width about half the height and weapons held close to the body, below head level. LEFT a stout strutting middle-aged man with a red walrus moustache and one black eye, a dented iron kettle helmet, vast barrel breastplate with a too-tight belt and blue sleeves, scarred chopping sword point down held close to boot, a metal spoon tucked through the belt. MIDDLE a severe middle-aged woman built like a spear point with narrow eyes and a protruding jaw, black hair in a tight knot through an open brass sallet, red quilted gambeson with overlapping gold scale skirt, one hand on a wicked hooked truncheon and the other holding out a visibly empty little purse upside down. RIGHT a sinister gaunt stooped man completely encased in ill-fitting rectangular dark steel armour and a comically tall closed visor with two glaring eyes through a slit, a faded green surcoat, a stamped little punch clock on his hip, oversized knuckle gauntlets clasping a fat padlock on a short chain like a flail. Fully clothed. Capture three different personalities.
```

## [v3.png](source/v3.png)

Rejected. The pairs of rats and bats shared too much of the same outline. The second slime had two eyes and no crest.

Inputs in order — [p1.png](../round5/source/p1.png), [p3.png](../round5/source/p3.png).

```text
Paint new adversaries in the caricature manner of the two supplied cast sheets. Use the references only for lively tapering dark contours, expressive angular faces, bold proportions, hot bevels of light, hand-painted cloth and warm shadows. No one from the references appears. Full colour against absolutely flat mid-grey #808080, no ground shadows, no writing or frames. Threatening, funny and distinct, never cute, never realistically proportioned. Leave generous grey gaps and outer margins around the full silhouettes, with absolutely no overlap. Landscape sheet, TWO rows of THREE creatures each, evenly spaced in a strict invisible 3 columns by 2 rows array. Each column is one species. Six equally wide drawings, roughly 80 percent of the width of their own cell. LEFT column shows long low monstrous rats in right-facing profile, each 2.5 times wider than tall including ragged tail. Top left a rust-red sewer rat with a huge broken yellow fang, snarling, hunched shoulders, bristly spine and torn ear with a stolen earring. Bottom left a white laboratory escapee with a black ink stain around one eye, angry red eyes, long jutting incisors and an iron spring mousetrap still clamped on its curling tail. MIDDLE column two menacing translucent slime creatures resting in low heaps 1.5 times wider than tall. Top middle acid green jelly swallowing a whole iron helmet, narrow malicious eyes above a grin of crooked spoons. Bottom middle an angry climbing wave of burnt orange marmalade with a single bloodshot eye and a half-dissolved boot visible inside. RIGHT column two different big bats from the front in flight with wings held out to the sides, each 2.5 times wider than tall. Top right midnight blue with pale vein patterns, huge fox ears and a screaming fanged maw. Bottom right a bald elderly bat with livid wine-red torn wing membranes, a flat pig snout, huge white moustache and two red pinprick eyes. Keep every wingtip and tail inside its own cell with space all around. No people, text or extra objects.
```

## [v3-v2.png](source/v3-v2.png)

Kept. A low, heavy rat, lunging breaking wave and raised red wings provide real changes of outline. The wing shapes and trap all but disappear in reduction.

Inputs in order — [v3.png](source/v3.png), [p1.png](../round5/source/p1.png), [p3.png](../round5/source/p3.png).

```text
Repeat the first sheet. Keep the ENTIRE top row including the rust rat, the yellow green helmet slime and the blue bat exactly the same. Keep the bottom three as alternatives of their species but push the silhouettes. Lower left: a snarling filthy white rat, dark eye patch and spring trap attached to tail as supplied, but FAT and low-slung like a charging boar with absurdly hefty shoulders. Foreshortened muzzle low to the ground, tiny ears. Lower centre: orange translucent goo still with a half-digested boot, but taller, tipping forward into a top-heavy curl like a breaking wave, a single enormous glaring bloodshot eye in the crest. Lower right: the same red moustachioed bat but with wings swept upward in a shallow V, a bald crown, lips pursed around two long white fangs, eyes a malicious squint, curled pale moustache. Keep the overall widths close to the originals. Every character isolated and separate with definite grey margins, all ears, wings and tails inside frame. No writing or lines or shadows on the flat mid-grey ground, full wide 3:1. References two and three for painterly cartoon line and manner of exaggeration only, no humans.
```

## [v4.png](source/v4.png)

Kept. Snapped key, drawbridge jaw and teacup read as three distinct threats. The ape’s front fists crowd the chain and obscure the leg count.

Inputs in order — [p1.png](../round5/source/p1.png), [p3.png](../round5/source/p3.png).

```text
Paint new adversaries in the caricature manner of the two supplied cast sheets. Use the references only for lively tapering dark contours, expressive angular faces, bold proportions, hot bevels of light, hand-painted cloth and warm shadows. No one from the references appears. Full colour against absolutely flat mid-grey #808080, no ground shadows, no writing or frames. Threatening, funny and distinct, never cute, never realistically proportioned. Leave generous grey gaps and outer margins around the full silhouettes, with absolutely no overlap. Panoramic 3:1 lineup of THREE radically different enormous chained gate monsters on one baseline in equal thirds. Each hulking figure separately fits an invisible 5 wide by 6 high rectangle. Same height, each almost as wide as tall, complete to the feet, all in a three quarter view facing slightly right. A heavy shackle and a few links of trailing iron chain lie entirely within EACH outline between its feet. LEFT: a gargantuan, thick-legged, all-muscle brick red troll jailer with tiny glaring spectacles, chipped ivory tusks, a tiny official peaked cap and filthy leather apron sagging under a hundred keys. His two massive hands are about to snap a huge brass key across his belly. MIDDLE: a hulking squat animated bronze gatehouse, two battered columns for legs, giant gauntlets like battering rams, glaring furnace eyes under a peaked roof and an open laughing drawbridge mouth full of portcullis teeth with one tiny bell as uvula. Patinated teal roofs, rich verdigris. RIGHT: a wild avalanche of cream matted fur, a looming hunched six-limbed white ape with two feet and four fists like boulders, an improbably small purple grumpy face, luxury ruff of red velvet and a dainty teacup pinched carefully in one fist while other fists smash down. A separate heavy iron cuff and chain on each beast. Preserve the exaggerated faces and wonderfully absurd terrifying weights. No small people, no scenery.
```

## [w1.png](source/w1.png)

Kept. Both ladder hooks turn around the top bar, both hinges of the hatch are visible, and the lamp can be traced all the way up to the ceiling plate. The open door does not show the full swing clearance.

Inputs in order — [m3-v3.png](../round4/source/m3-v3.png).

```text
One landscape 3:2 painted prop sheet. Reference 1 gives the visual language of hammered bronze with glinting edges, chunky wood, chipped blue stone, dark drawn contours and lively strokes, warm raking light. Copy the surface painting and material detail. Absolutely flat plain #808080 grey background. Individual objects, separated by broad grey air, no surrounding scene or panels, no people, no writing, no measuring marks. Each study is complete including its support. Draw a short thin contact line or narrow piece of stone under each standing object. Show joints, bolts and bearing points. All lamps, rods and brackets must visibly attach. Construction of access and lighting. Eight isolated studies in TWO rows of FOUR, same centres and clear gaps. Reading left to right across the upper row: (1) one entire vertical oak ladder with seven rungs, iron shoes on both feet resting on a floor and two curved iron top hooks actually wrapped over a short horizontal bar, in slight side view to see the hooks. (2) A square wooden trapdoor shut FLUSH inset in a small slab of blue flagstones viewed diagonally from above. Recessed pull ring and two black strap hinges. (3) The identical floor hatch swung fully up on those two back hinges with the full dark square hole visible through the thickness of the slab. (4) One brass pendant light, amber glow, its whole short chain taut and visibly joining the eye of a flat ceiling plate bolted under a stone. LOWER ROW: (1) A closed deep blue arched plank door with brass hoop and two hinge straps, set into a complete dressed stone archway with jambs and sill. (2) The identical door in identical frame swung outward on left hinges revealing its dark passage. (3) A small oak shelf supported on two triangular blacksmith's brackets screwed to an upright patch of blue stone wall. (4) An iron lever with red wooden ball grip on a clearly pivoting geared foot bolted to a heavy floor plate. All eight objects separate. Keep the greys between them empty.
```

## [w2.png](source/w2.png)

Rejected. The rear bedpost looks short. Front hinges on the locked side of the chest would prevent the lid opening.

Inputs in order — [m3-v3.png](../round4/source/m3-v3.png).

```text
One landscape 3:2 painted prop sheet. Reference 1 gives the visual language of hammered bronze with glinting edges, chunky wood, chipped blue stone, dark drawn contours and lively strokes, warm raking light. Copy the surface painting and material detail. Absolutely flat plain #808080 grey background. Individual objects, separated by broad grey air, no surrounding scene or panels, no people, no writing, no measuring marks. Each study is complete including its support. Draw a short thin contact line or narrow piece of stone under each standing object. Show joints, bolts and bearing points. All lamps, rods and brackets must visibly attach. Barracks furnishings. Seven separate studies, TWO well-spaced rows. TOP row, three larger studies: LEFT a sturdy stacked two-tier wooden bunk bed, four continuous corner posts bearing both beds, cross-braces, mattresses with red striped folded wool blankets and plump ivory pillows, a short cleated ladder hooked to upper rail with feet on the ground. CENTRE a heavy trestle dining table with separate matching low bench in front, all feet resting on one floor. RIGHT a tattered deep scarlet swallowtail banner with a square stitched patch, threaded by loops onto a horizontal brass rod resting on a pair of hooks visibly bolted to little stone wall mounts. BOTTOM row, FOUR independent objects with floor contact: LEFT one closed pine shipping crate with a diagonal brace and iron nails. NEXT a fat upright oak barrel with iron hoops. NEXT one closed dark walnut treasure chest, arched lid, visible hinges and big brass lock. FAR RIGHT freestanding wooden weapon rack on a wide shoe base, three polearms with blades up and butt ends resting in sockets in the base, shafts passing through an upper guide bar. Keep empty grey between all studies, keep every object whole and completely in view.
```

## [w2-v2.png](source/w2-v2.png)

Rejected. The bunk now bears on all four feet but the padlock hangs from just the lid, and the two steel straps cross the lid seam.

Inputs in order — [w2.png](source/w2.png), [m3-v3.png](../round4/source/m3-v3.png).

```text
Extremely close copy of the first prop sheet with two corrections to how things stand and fasten. At upper left finish the missing bottom of the back left post of the bunk, it needs to stand on the same floor as its other three legs with its shoe reaching the narrow contact line. A thin continuous patch of floor connects all four feet of the bunk. At bottom the treasure chest has its hinges on the wrong side. Keep the padlock and the two iron bands but remove the front pair of hinge mechanisms, replace them with two smooth flat riveted straps with a clean gap at the lid seam. The lid must be free to lift from the front when unlocked. Rear hinges will be hidden by the chest. Keep every study otherwise identical, especially the strong silhouettes and warm painterly light of the wood. Clear a little more grey air beneath the red banner by removing the unnecessary ground line directly below that hanging banner. Same 3:2 landscape sheet. Flat clean medium grey ground. Second picture for material handling only. No writing.
```

## [w2-v3.png](source/w2-v3.png)

Kept. The lock now passes through a hasp and staple joining lid to box. Both brackets support the banner, three polearms stand in sockets and all bedposts reach the ground.

Inputs in order — [w2-v2.png](source/w2-v2.png), [m3-v3.png](../round4/source/m3-v3.png).

```text
Make a single small mechanical correction to the lid of the treasure chest at the bottom of the first sheet. Keep the lid closed, but give it a proper locking HASP. The horizontal seam between the lid and box must run uninterrupted from edge to edge except at the centre. The two decorative steel bands must END on top of the brass rim on the lid so neither of them fastens the lid shut. Hang the big brass padlock from a heavy vertical hinged black iron hasp in the middle, riveted at the top to the lid, folded down OVER the horizontal join and secured by a steel staple in the wooden body below. The lock passes through that staple. Keep the wooden slats and dark iron, bevels, gleam on the padlock. Every single other object in the first image unchanged, same positions, all hooks, wood grain, feet and contacts and all other details preserved. Keep the entire medium grey 3:2 sheet. Second image for surface feel only. No text.
```

## [x1.png](source/x1.png)

[Check against the floor](checks/check-x1.png) · Rejected. Solid deck over the ladder. Upper deck and ground too low by about 35 and 65 px. The scavengers would dwarf the intended bodies.

Inputs in order — [plan-x1.png](layout/plan-x1.png), [m3-v3.png](../round4/source/m3-v3.png), [v1.png](source/v1.png), [v2.png](source/v2.png).

```text
Use image ONE as a precise tracing under the painting. Preserve this full framing and EVERY dark stroke as the TOP edge of a walkable surface, doorway, ladder or stair. All guides invisible in the finished painting. Treat grey beyond the open space as a cut through elaborately carved architectural mass. No drawn frame. Image TWO for the manner of painting, depth, colour and fine detail ONLY, ignore its layout. Side-on orthographic cutaway, no tilt. Create rich depth with nested receding arches, carved keystones, fluted engaged columns in front of dark recessed niches, dressed blue slate stone catching cold blue highlights, warm gold raking light on bevels and silhouettes, crisp dark edges and confident textured brushstrokes. Keep clear order: deep shadowy back wall, small furnishings against it, figures on the front walking surfaces, then near lips of masonry below their boots. Show the load-bearing joints. Every overhead fixture physically bolted into structure. Keep empty space around ladders, hook both rails over a real gap in the floor above, plant both feet on the floor below. No lettering, maps or UI. Exact wide panoramic 3:1. Four small lived-in barracks rooms in TWO rows and TWO columns. Thin partition at dead centre, walk THROUGH the open arched door passage in it on BOTH floors. Also a narrow exit at the right end of each floor. Roof at 13% image height. Upper floor at 46% image height, lower at 87%. Make just ONE slender vertical wooden ladder exactly in the first picture's position at 28.5 percent across, only 3.6 percent of total width. Open hatch cut completely through the dividing slab. Far left downstairs a worn stacked bunk with a folded red striped blanket and soldier's chest, clear ladder then a rack of spears. Top left two small, fully clothed angry scavengers sorting their spoons among bedrolls and baskets to the left of the open hatch, from picture three, about 100 pixels tall. On right upstairs an armoury with old round shields and a faded red standard hanging by its loops on a bolted brass rod. Below that a cosy mess with bench and a crust of bread, jug and mug on a worn oak trestle table, a weary kettle helmet guard at right, about 140 px tall like first guard in picture four. Two short chained pendant lamps hooked into stone arches make local pools of light. Floor reflections. Keep all the central and right doorways clear and make the deck sit on beautifully carved stone arcades with the deep atmosphere of reference two. No foreground rails blocking the people.
```

## [x1-v2.png](source/x1-v2.png)

[Check against the floor](checks/check-x1-v2.png) · Rejected. Good landing and lid, but the left ladder rail is nearly a whole ladder width left of the plan. The banner rod has no visible fastening.

Inputs in order — [x1.png](source/x1.png), [plan-x1.png](layout/plan-x1.png), [m3-v3.png](../round4/source/m3-v3.png).

```text
Keep the first illustration, match its architecture, four rooms, details, faces, warm glints, raking light on the arches and colours. Correct the following construction to fit the second picture, a strict tracing of the walking surfaces, ladder and doorways. Third picture shows hatch detail. Shrink both scavengers upstairs to HALF height and put them both LEFT of the opening. Reduce the guard one third too. We need more space to move. Make the ladder 50 percent wider. At its head cut an obvious dark notch THROUGH the entire upper slab exactly as wide as the ladder, its two silver iron hooks resting on the lip either side of this gap. Add a small upright wooden open trapdoor lid hinged at the BACK edge of that open dark hole like in the third picture. The hole must be clear to climb through. Keep ladder feet grounded in metal shoes. Move the upper floor UP 35 pixels to just above halfway up the painting. Raise the bottom floor by 65 pixels, showing a deeper shadowy stone foundation at the bottom, a full eighth of the height. Keep all furniture and boots planted on the raised floor lines. Keep passages open and everything still supported including ceiling lamps on hooks and the rod of the lion pennant. Full wide panoramic 3:1. No lines, letters or overlays.
```

## [x1-v3.png](source/x1-v3.png)

[Check against the floor](checks/check-x1-v3.png) · Rejected. Hardware returned, but the ladder and hatch still sit about 38 px left and the scavengers are small.

Inputs in order — [x1-v2.png](source/x1-v2.png), [plan-x1.png](layout/plan-x1.png), [m3-v3.png](../round4/source/m3-v3.png).

```text
Keep first illustration except for two very small corrections. Thin the ladder and its open hatch to TWO THIRDS of their width. The RIGHT stile stays exactly where it is now, only the LEFT stile and left edge of the open hatch come closer. Keep its two iron hooks and feet, the full clear dark opening and the battened lid attached to two hinges. Leave more walking room around the little people beside this hatch by moving the basket of spoons to their left. The second guide gives the exact footprint of the ladder and its opening. Add two visible bronze brackets bolted to the stone, one at either end of the red banner rod. Aim the rightmost two doors all the way to the right, at the edge of the image. Do not change any other dimensions, rooms, items or characters. Preserve beautiful lively details, colours and texture from the first picture. Third picture only for texture reference. 3:1, no writing or guide lines.
```

## [x1-v4.png](source/x1-v4.png)

[Check against the floor](checks/check-x1-v4.png) · Kept. Ladder shoes on the floor, hooks over a dark cut with clear hinged lid, clear landings and plates holding the banner. Both deck lips are close. The doors read as passages into the back wall and the bunk is deep in shadow.

Inputs in order — [x1-v3.png](source/x1-v3.png), [plan-x1.png](layout/plan-x1.png), [m3-v3.png](../round4/source/m3-v3.png).

```text
Tiny alignment fix in first illustration. Slide the whole ladder with its open hatch, hooks, hinges and wooden lid RIGHT by just half a ladder width or 38 pixels. Exactly the position in the second picture. The right ladder rail should now almost touch the left edge of the arch of the receding tunnel behind it. Pull the whole landing slightly wider to match the plan. The upper opening must be completely clear. Keep all the ladder feet, rungs, metal hardware intact. Keep BOTH storeys, thresholds, banners, baskets, bronze lights and furniture exactly as they are in first picture. Increase the height of the two little scavengers to the left of the hatch just a quarter, so they come a little taller than the upright wooden lid. Keep them well clear of it. Keep all other aspects precisely, particularly the warm light, brushwork, layered arches and all the original detail. Third picture is for material feel. Landscape panorama 3:1. No guide marks or words.
```

## [x2.png](source/x2.png)

[Check against the floor](checks/check-x2.png) · Rejected. The tent passes through a deck. The lower deck sits too high. The poles make the upper landing look fenced off.

Inputs in order — [plan-x2.png](layout/plan-x2.png), [m3-v3.png](../round4/source/m3-v3.png), [v1.png](source/v1.png).

```text
Use image ONE as a precise tracing under the painting. Preserve this full framing and EVERY dark stroke as the TOP edge of a walkable surface, doorway, ladder or stair. All guides invisible in the finished painting. Treat grey beyond the open space as a cut through elaborately carved architectural mass. No drawn frame. Image TWO for the manner of painting, depth, colour and fine detail ONLY, ignore its layout. Side-on orthographic cutaway, no tilt. Create rich depth with nested receding arches, carved keystones, fluted engaged columns in front of dark recessed niches, dressed blue slate stone catching cold blue highlights, warm gold raking light on bevels and silhouettes, crisp dark edges and confident textured brushstrokes. Keep clear order: deep shadowy back wall, small furnishings against it, figures on the front walking surfaces, then near lips of masonry below their boots. Show the load-bearing joints. Every overhead fixture physically bolted into structure. Keep empty space around ladders, hook both rails over a real gap in the floor above, plant both feet on the floor below. No lettering, maps or UI. Wide 2:1. The left end of a spectacular open clan hall lit by a huge recessed luminous peacock-coloured rose window high on the LEFT. Four levels of AIR in ONE soaring blue vaulted nave. Preserve all the empty vertical space at right. A flat continuous stone ground at 91 percent height with a doorway far left. EXACTLY as traced: a broad stair of 13 treads goes UP TO THE LEFT from the ground at x85% to x64% y70%, reaching the LOWER PLATFORM which goes horizontally all the way to the left wall. A SECOND separate SHORTER platform at HALF picture height goes from that same left wall only to x49%. They are two stout timber balconies, complete with triangular oak knee braces attached to thick masonry pilasters on the rear wall. EXACTLY TWO short ladders, one immediately above the other staggered slightly to the right. The first starts ON LOWER PLATFORM at x42%, climbs only to second platform at y50%, the second starts there at x46% and runs up to the open slot in a HIGH bridge at y30%. That horizontal iron and timber bridge starts almost dead centre at x42%, passes over the big staircase and goes off the right side of the painting. Support the near end by an immense stone pier BEHIND the ladders, and suspend the bridge with taut iron chains pinned into roof arches. NO ladder to ground. A little encampment ON LOWER PLATFORM at left: two very small wiry scavengers like third picture, 82 px high, a copper pot on a trivet, bedrolls, crate and red canvas stretched over two poles. Great ragged crimson standards on bolted rods on the rear pillars, brass wall sconces, carved gilded beasts and mysterious lit corridors far behind. No other levels, no rails obscuring ladders.
```

## [x2-v2.png](source/x2-v2.png)

[Check against the floor](checks/check-x2-v2.png) · Rejected. Camp now fits under the landing. A flag under the bridge has no clear fixing and a chandelier vanishes into shadow overhead.

Inputs in order — [x2.png](source/x2.png), [plan-x2.png](layout/plan-x2.png), [m3-v3.png](../round4/source/m3-v3.png).

```text
Precisely reproduce the FIRST painting of the tall clan hall in full, preserve all detail and beautiful stonemasonry, timber platforms and iron bridge supports. Construction fixes to trace image two more closely. REMOVE the red tent and its two poles above the two people cooking, they pierce the deck. Leave both small people and pot ON that lower platform, reduce them to two thirds size, so their camp is tucked under a CLEAR continuous deck. Remove the two small hanging chandeliers very far away at right, keep the lights in the arches. Keep all three support chains and the peacock window exactly. LOWER the lower wooden balcony and the little people about 35 pixels and RAISE the ground floor by 30 pixels by making a deeper dark foundation. Make the stone stairs connect them precisely as pictured in image two. Keep the upper platform in same place. Keep both rung ladders staggered just as they are, adjust their ends so bolted feet rest flush on the top of their decks and iron hooks loop over the actual top of the deck at their heads. No rung above a landing. Roof and floor margins equal. Image three supports the material quality. No words, full borderless 2:1 landscape.
```

## [x2-v3.png](source/x2-v3.png)

[Check against the floor](checks/check-x2-v3.png) · Rejected. The big gold bracket under the bridge sits in midair between the columns. Better step alignment and ladder shoes.

Inputs in order — [x2-v2.png](source/x2-v2.png), [plan-x2.png](layout/plan-x2.png), [m3-v3.png](../round4/source/m3-v3.png).

```text
Keep the beautiful first painting. Four construction adjustments. 1. LOWER the lower wooden deck with its campsite 28 pixels, making the lower ladder just as tall as its upper neighbour. The deck is one step too high. Raise the foot of the stair by one step to make up for that. 2. Remove the single round floating chandelier high in the shadows over the iron bridge. 3. Anchor EVERY red banner rod securely in masonry with a visible golden bracket extending from the closest stone pillar. 4. Make the two timber ladder feet sit on metal shoes bolted on the TOPS of the decks. Keep both iron hooks at the head of each ladder. Keep these ladders in front of the walkway edge. Keep the exact same bridge, its pinned suspension chains and diagonal supports. Leave everything else in first painting the same including all the details of the rose window, carving, tiled floor, bronze animal statues, the tiny camp and the light. Picture two for checking positions, last one material reference. No text or diagram lines. Whole landscape painting 2:1.
```

## [x2-v4.png](source/x2-v4.png)

[Check against the floor](checks/check-x2-v4.png) · Kept. Staggered climbs meet the front edges of the platforms. Oak braces land on piers, both chains have pins, and the only remaining banner has a bracket. There is barely any room to step sideways between the ladders.

Inputs in order — [x2-v3.png](source/x2-v3.png), [plan-x2.png](layout/plan-x2.png), [m3-v3.png](../round4/source/m3-v3.png).

```text
The FIRST scene exactly, except remove the two banners that appear to float under the bridge, including their gold arms. All three red flags except the ONE nearest the peacock window must go. Repaint the blue stone behind the two removed flags with the existing depth of stone pillars and vaults. Keep the red banner beside the glowing stained glass window pinned to its bolted bracket. Keep the big pulley chains, staggered hooked ladders with iron feet, corner bracing, beautiful carved griffins and all surfaces including stair steps exactly intact. The two people, pot and blanket rolls stay. Put a small low iron pan under the fire under the pot to protect the wood from sparks. Absolutely no other changes. Second illustration for layout only and third for the material details. Same light and colours as first, grand vaulted hall. No lines, no lettering or changes in shape. Landscape 2:1.
```

## [x3.png](source/x3.png)

[Check against the floor](checks/check-x3.png) · Rejected. The bridge and hooks work, but both characters are about double size and the floor of the pit is much too low.

Inputs in order — [plan-x3.png](layout/plan-x3.png), [m3-v3.png](../round4/source/m3-v3.png), [v4.png](source/v4.png), [p1.png](../round5/source/p1.png).

```text
Use image ONE as a precise tracing under the painting. Preserve this full framing and EVERY dark stroke as the TOP edge of a walkable surface, doorway, ladder or stair. All guides invisible in the finished painting. Treat grey beyond the open space as a cut through elaborately carved architectural mass. No drawn frame. Image TWO for the manner of painting, depth, colour and fine detail ONLY, ignore its layout. Side-on orthographic cutaway, no tilt. Create rich depth with nested receding arches, carved keystones, fluted engaged columns in front of dark recessed niches, dressed blue slate stone catching cold blue highlights, warm gold raking light on bevels and silhouettes, crisp dark edges and confident textured brushstrokes. Keep clear order: deep shadowy back wall, small furnishings against it, figures on the front walking surfaces, then near lips of masonry below their boots. Show the load-bearing joints. Every overhead fixture physically bolted into structure. Keep empty space around ladders, hook both rails over a real gap in the floor above, plant both feet on the floor below. No lettering, maps or UI. Whole vast gatekeeper chamber, distant panoramic 3:1. Absolute symmetry of the first guide, a giant sunken quarry arena in a dark fortress. Deep shadowed carved vaults in the margins. Top 19 percent and bottom 19 percent of the painting are the cut through vaulted roof and bedrock. Air between them. MANY enormous pillars and great ribbed receding arches, tarnished bronze, long red pennants on bolted rods, lit brass wall braziers and tiny orange reflections in cold damp floors. ONE perfectly level, very long iron truss footbridge at 45% image height spans almost the whole width from x11% to 89%, anchored across the backs of two massive tower piers and suspended at intervals by taut chains visibly fixed into overhead vaulted stone ribs with iron plates. On EACH side a short stone ledge at 70.5% image height projects inward 18% of the image width from an arched side exit. Each ledge rests on projecting corbel arches, then descends a short flight of stairs toward the middle of the pit at 81% image height. Keep the centre broadly open. One long straight thin vertical rung ladder at x13% on the left and one at x87% on right exactly connecting EACH ledge surface to an opening in the bridge. Additional tiny low arched door bottom left at pit level under the ledge. On the pit floor just left of centre, only 19 percent of image height, a huge red troll in cap with keys like LEFTMOST beast in picture three. An unbroken heavy chain from his ankle cuff to a large iron staple fixed into the very centre of the pit floor. On left ledge to left of ladder a tiny lone hunched veteran from top left of fourth reference in a dusty mauve long coat, lanky, bare neck, no scarf, dark hair with thin grey streak, clear silhouette walking right. He is just SIX percent of the whole picture height from hair to boots, one third troll height. Nobody else. Keep this scale, no crops.
```

## [x3-v2.png](source/x3-v2.png)

[Check against the floor](checks/check-x3-v2.png) · Rejected. The gap between the veteran’s ledge and the foot of the ladder breaks the walk across the room.

Inputs in order — [x3.png](source/x3.png), [check-x3.png](checks/check-x3.png), [plan-x3.png](layout/plan-x3.png), [m3-v3.png](../round4/source/m3-v3.png).

```text
CORRECT SCALE in the FIRST painting. The second image shows the scale errors in the first image. Put the tiny veteran EXACTLY inside the tiny yellow rectangle at left, he needs to be less than HALF of his current size, on that same ledge. Reduce the red troll gatekeeper to HALF of its current height and width, and move him closer to the centre so he fits perfectly into the other yellow rectangle. Keep the troll ankle cuff chained to a staple in the centre of the pit, all links and fittings half size too. Raise the pit floor a full 80 pixels to the flat cyan line under that yellow box. This will leave a wide thick band of nearly black cut rock under the whole room for the bottom fifth of the canvas. SHALLOW stairs, half as many steps on both sides. Keep ledges and their ladders in exactly the same place. The two tiny side entrance arches should be at either end of the LEDGES instead of high up at the bridge. Keep all chains visibly pinned to the vaults by hooks, brasier light, carving, red flags, receding arches, palette, brushwork and exactly the same extraordinary atmosphere of picture ONE. Third image is tracing to align with. Fourth is texture reference only. Finished painting ONLY with no guides, no coloured lines, frames or words. Keep complete far view 3:1 ratio.
```

## [x3-v3.png](source/x3-v3.png)

[Check against the floor](checks/check-x3-v3.png) · Rejected. Better alignment and one continuous walk again, but the ledges are about two steps too high. The side doors are up by the bridge.

Inputs in order — [x3.png](source/x3.png), [x3-v2.png](source/x3-v2.png), [plan-x3.png](layout/plan-x3.png), [m3-v3.png](../round4/source/m3-v3.png).

```text
Start with picture ONE and keep its EXACT original ledges where they are. Everything the same except character sizes and the ground height. The ledges must be FLAT, one continuous walk from each side wall all the way to the head of the stairs, ladder feet planted squarely on the ledges. The second image shows the much SMALLER sizes I want for the characters. Red troll exactly as small and as centrally placed on a short chain as in second picture. Tiny stooped man in mauve even smaller than in picture two, head to toe one THIRD as tall as the reduced troll. Both feet on the original flat stone ledge just left of the left ladder in first image. The floor of the pit should rise so there are just SIX steps to the top of each staircase. Keep the bottom 18 percent of the painting dark cut rock underneath the floor. Keep the two tall ladders of the first picture fixed to the same bridge as the FIRST picture, the bridge and its chains unchanged. Pin each red pennant's crossbar into the adjacent column with a visible metal bracket. The third image is the exact construction plan, the fourth shows materials. Same wide 3:1 view as FIRST, do not crop. Preserve the atmosphere, carvings and colour. No text, guides or other marks.
```

## [x3-v4.png](source/x3-v4.png)

[Check against the floor](checks/check-x3-v4.png) · Rejected. Repaired both ledges and their doors, but the veteran grew to about 60 px and acquired a flat hat.

Inputs in order — [x3-v3.png](source/x3-v3.png), [plan-x3.png](layout/plan-x3.png), [m3-v3.png](../round4/source/m3-v3.png).

```text
Start with the FIRST fully painted room. Keep all of it exactly as is except for these precise tweaks. The twin ledges are ONE THIRD of a ledge-height too high. Remove two treads off the top of EACH staircase. Lower the two whole ledges left and right to meet the new head of the stairs, each completely continuous flat ledge INCLUDING the tiny walking man. Lengthen both ladders downwards accordingly, firmly planted on the ledge at one end and hooked over the bridge at the other. Match the second reference tracing for their sizes. Punch one small arch-topped deep blue door through the base of each tower immediately behind the walking surface of the two ledges, a little taller than the tiny man. Increase the heights of BOTH the tiny mauve coated man and the red troll on his chain by 15 percent. Keep the iron ground ring fastened to the floor and chain attached. Maintain the beautiful light, depth, colour and crispness of reference one. KEEP bridge, pit floor, roof, all visible supports and attachments, pennants and chains absolutely identical to the first picture. Third reference is for the brushstrokes. Finished painting, entire 3:1 panorama no letters or guides.
```

## [x3-v5.png](source/x3-v5.png)

[Check against the floor](checks/check-x3-v5.png) · Rejected. Hat gone, but the veteran still measures about 52 px against a 45 px target and the chain appears to run through the other boot.

Inputs in order — [x3-v4.png](source/x3-v4.png), [p1.png](../round5/source/p1.png), [plan-x3.png](layout/plan-x3.png), [m3-v3.png](../round4/source/m3-v3.png).

```text
Tiny correction of just one little person in image ONE. Keep the entire structure and all dimensions precisely as in the first picture. The tiny figure in the mauve coat standing on the left ledge beside the ladder must be just THREE ladder rung spacings tall. Make him one quarter smaller, approximately 45 pixels tall instead of 60, boots on that same spot. He is walking like the upper middle figure from image TWO. Tired, thin and stooped with windswept messy dark curls and grey streak, open neck. NO HAT, no headgear, no scarf. Same mauve coat with long tails, honey coloured trousers, walking shoes. Match the warm light. No changes anywhere else, identical troll with ankle chain and tiny blue doors. Preserve all carving and colours; every column, supported ledge, staircase, pinned overhead chain and both ladders untouched. Third image is the layout, fourth for the surface texture. No marks or lettering. Match the whole of the original panoramic 3:1 painting.
```

## [x3-v6.png](source/x3-v6.png)

[Check against the floor](checks/check-x3-v6.png) · Rejected. Almost identical scale and that same ambiguous overlap of chain and foot.

Inputs in order — [x3-v5.png](source/x3-v5.png), [plan-x3.png](layout/plan-x3.png), [m3-v3.png](../round4/source/m3-v3.png), [p1.png](../round5/source/p1.png).

```text
Keep the first painting intact. Correct the tiny pedestrian's scale only. Make this veteran a tiny bit smaller, about 88 percent of his current height. He should come up only as high as the third rung on the ladder beside him, exactly 45 pixels tall with his shoes on the same spot. Same walk cycle, looping bent posture, bare head with long messy hair, coat tails and skinny bony shins, same bright outline, facing right. No scarf or hat. Keep all other structures and characters of the first painting identical. Leave the ground, chains and troll where they are, exact same details. The second picture is for the layout, the third for brushstrokes only. Fourth image top middle pose for pedestrian's appearance only. No lettering, full panoramic 3:1 painting.
```

## [x3-v7.png](source/x3-v7.png)

[Check against the floor](checks/check-x3-v7.png) · Rejected. The chain comes forward, but the veteran grew back to roughly 56 px.

Inputs in order — [x3-v5.png](source/x3-v5.png), [check-x3-v5.png](checks/check-x3-v5.png), [plan-x3.png](layout/plan-x3.png), [m3-v3.png](../round4/source/m3-v3.png), [p1.png](../round5/source/p1.png).

```text
Keep every detail of the FIRST painting unchanged except for the placement and size of two tiny characters. Image two shows the exact desired locations as little yellow rectangles. Move the tiny man on left ledge one stride LEFT, closer to blue door, into that yellow rectangle. From boots to crown he is exactly the same height as the little yellow rectangle, a few pixels SMALLER than now. His face should be level with the brass ring handle on the door. Stooped forward in his mauve coat with both hands in his pockets like top left pose of image five. Head bare with windswept dark hair streaked grey. No scarf. Make the troll exactly the size of the central yellow rectangle, slightly smaller than now. Lay the iron chain from his shackle clearly in FRONT of his other foot and link through the central iron ring. Keep both characters fully clothed. No other changes at all to the first painting, identical structure, depths and light. Third is layout guide, fourth shows desired detailed surfaces. Show the finished painting ONLY, no guide lines, brightly coloured boxes, markings or writing. Whole 3:1 panorama.
```

## [x3-v8.png](source/x3-v8.png)

[Check against the floor](checks/check-x3-v8.png) · Kept. The walking figure is about 48 px against 45 and the gatekeeper about 149 against 138. Continuous walk down both stairs and a clear run of chain from shackle to floor. The stair runs are short, the ladders broad and the blue doors inset from the side boundaries.

Inputs in order — [x3-v7.png](source/x3-v7.png), [x3-v3.png](source/x3-v3.png), [plan-x3.png](layout/plan-x3.png), [m3-v3.png](../round4/source/m3-v3.png).

```text
First image as is. Only change the HEIGHT of the lone man on the left shelf in the pink coat. He should be the tiny height he has in the SECOND image. Reduce him to 75 percent size, in both width and height. Make his hair line up with the brass handle of the little blue door. Same tired profile, no hat, no scarf, same spot for his feet as in first. Absolutely everything else in the FIRST image stays the same. Last two images are the plan and brushwork reference only. No words or lines. Entire panorama 3:1.
```

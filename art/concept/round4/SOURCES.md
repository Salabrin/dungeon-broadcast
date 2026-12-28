# ART.C1   /   Round 4 sources

The built-in `image_gen.imagegen` tool made every picture. Each entry below records one call, its ordered image inputs, complete submitted prompt and disposition. Opaque output throughout (`transparent_background: false`). No seed, model version or quality setting was reported. The [source](source/) files are byte copies of the generator outputs. No hand edits.

[Round 4 brief](../../../docs/stages/ART.C1/ROUND-4.md) · [Round 3 sources](../round3/SOURCES.md) · [Round 2 sources](../round2/SOURCES.md)

Of 29 new generations, 12 appear on the sheets. The other 17 are retained so the attempts, including intermediate references, can be compared.

## Assembly

From the repository root after `npm ci`, run `node art/concept/round4/pick.mjs`. Used Node 24 and local Chrome via the existing Puppeteer dependency. Set `CHROME` to the browser executable if installed elsewhere. The script uses this folder's sources only. It labels and fits the whole pictures, pairing each 648 × 432 room view with a 162 × 108 reduction. The pair is at original size.

On L the extra samples use the Round 3 reduction method. Only for those samples, the script drops pixels within 18 levels of mid-grey (128) in every colour channel, then groups connected areas by the quarter containing their mean horizontal position. This keeps an overhanging scarf with its owner. It ignores specks under 32 pixels. It averages the bounding box of each figure including its kit down to 12 pixels high on the dark strip, then repeats each pixel in a 4 × 4 block beside it. Thin details and near-grey highlights can be lost. View at 100% to judge the small copies.

## Unchanged inputs

These two files are included for a self-contained rebuild. Neither required a new call. Their original prompts follow.

### [g1-v2.png](source/g1-v2.png)

F1's first four kits, identical to [G1](../round3/source/g1-v2.png). Original references in order were [G1 first attempt](../round3/source/g1.png), [F1](../round3/source/f1.png) and [C2](../round2/source/c2.png).

```text
Stay absolutely faithful to the FIRST image, a rough wide 3:1 lineup in colour on grey. Same spacing, every face, white streak, signature scarlet scarf and hunched stride. SAME woman four times, same scale, feet aligned. Entirely in frame on the page. Leave a little gap between staff and next scarf. First starting clothes, second plate, third purple caster with staff, fourth duck bathrobe with colander. One specific change to the SECOND figure: make her heavy plate armour OBVIOUSLY MISMATCHED and scavenged. Plates fit her awkwardly. Oversized single sea-green shoulder guard with scuffed enamel on her near shoulder and rusted orange metal on the other. One narrow bright brass leg plate contrasted with one wide battered black iron boot. A heavy dented silvery cuirass fastened to a giant buckled belt. No matching fancy gold trim. Still has hands in pockets. No other design changes. Keep all four tired, dry, amused, with warm light accents and sketchy outlines like the references. No writing.
```

### [d1.png](source/d1.png)

Frozen room comparison, identical to [D1](../round2/source/d1.png). Original reference was [B5](../round1/source/b5.png).

```text
A rough 3:2 landscape mood sketch. The FIRST reference is the anchor for drawing, lighting, materials, structure and figure scale. Keep its straight side-on underground guard room, front wall removed, both complete storeys seen at once, one ladder just left of centre through a hatch, weapon racks, one small stocky adult guard with a funny problem. Use the same dry toothy gouache, firm broken ink and chalk hatching, precise silhouettes, rubbed light on rough stone as in that reference. Dark corners but clearly readable middle values, deep overlapping planes and soft reflected light on crisp edges. Details in clusters with quiet space between. No airbrush, wobbly contours, rounded cute mascot, miniature model, isometric view, frame or lettering. Unfinished brushwork, a colour study. Keep this exact frozen barracks arrangement, including clumps of icicles, bunk beds, the comedy of stiff upright frozen socks on the beds, the man in the lower right thawing his boots by the round stove, his breath, his red nose, the unlit hanging lamp and the mess table. Change the WALLS: above and between the bunks a single colossal ancient fish fossil frozen into a striated glacier, long fan of ribs and one gaping skull with a glassy eye socket, following the vault in subtle relief. It is part of the blue wall, no living creature. Lower wall is cracked glacial masonry with glinting frost seams. Ice of desaturated midnight blue, pale glacial turquoise in the cracks, a dull ochre blanket. Let the stove be the one strong vermilion-orange light against the cold, its red bounce grazing the guard's face and bench and shining on the icy floor. The man and his stove are the focal point, leave room around them.
```

## [j1.png](source/j1.png)

Rejected. Her scarf flew out at full stretch even when seated and the hammer looked like a push.

Inputs in order — [f1.png](../round3/source/f1.png), [g1-v2.png](../round3/source/g1-v2.png).

```text
A landscape 3:2 action sheet of exactly SIX separated FULL BODY poses in a 3 column by 2 row grid, viewed from the side or slight three-quarter towards right. Centre one per equal square cell, same character scale throughout, complete hair, props and feet within each cell, room between poses. No overlapping. Starting clothes only. Exact older woman in the first reference. Broad, short, stout, habitually slouched with head low between shoulders. Same olive-brown lined face, long hooked nose, hooded eyes, black curly low bun, WIDE silver-white temple streak and one small gold HOOP EARRING on the visible ear. Her thick vivid RED scarf with two loose ends stays on in every single study. Patched grey-teal pocket jacket, huge round marigold patchwork trousers over short legs and stubby scuffed brown boots in every pose. Stay in the hand of the reference, same exaggerated proportions and restrained human acting. A rough colour study with confident broken dark lines, stray strokes, patches of warm rim light and lively opaque brush colour. No extra ornament or smooth plastic finish. Plain uniform medium grey #808080 everywhere behind the figures, no floor lines, panels, shadows, symbols, movement graphics, labels or text. Use the second reference only for consistency of identity. No kit changes. TOP ROW in order: left standing still weight on back foot, hands in pockets, tired gaze. Centre in a long walking stride, one foot swinging forward, hands in pockets. Right actively CLIMBING a short upright wooden ladder facing right, one hand reaching up for the next rung, one knee bent high, face visible in profile, both boots on separate rungs. Only this pose has a ladder. BOTTOM ROW in order: left swinging one short heavy iron-headed hammer in two hands forcefully mid-blow, low wide forward lunge, torso twisting, hammer head flying out to the right, fabric flying back. Centre recoiling backwards from an unseen hit, head down, eyes squeezed shut, forearms up shielding face, knees buckling, weight thrown back onto one heel. No impact marks or wounds. Right sitting on a plain low wooden crate resting, shoulders collapsed, wearily holding a steaming tin cup for a drink. No other props, no other people. Preserve the vivid scarf and grey streak throughout.
```

## [j1-v2.png](source/j1-v2.png)

Rejected. Better weight in the strike and the resting pose, but there appeared to be a third scarf end down the front when idle.

Inputs in order — [j1.png](source/j1.png), [f1.png](../round3/source/f1.png), [g1-v2.png](../round3/source/g1-v2.png).

```text
Preserve all six matching full-body figures and all six actions from the FIRST sheet. Keep her unique short slouching shape, long hooked nose, silver streak, dark curly bun and little gold hoop earring visible against ear in EVERY pose, very bright red scarf. Two small corrections. 1. The scarf hangs down naturally with gravity at rest, particularly in the top left idle pose and over the back edge of the crate as she sits with a cup in the lower right. Keep both red ends visible. The scarf should stream out behind her only during the walk, hammer blow and flinch. 2. Bottom left make the hammer strike a more dynamic diagonal downswing mid-blow, iron hammer head higher than her hands, visible in front of her, weight over bent forward knee, intense eye on the target. Keep both hands around the hammer handle. Same clothes, ear hoop, same hair, keep her looking like herself. No changes to walking stride, climbing ladder and flinching recoil. Same landscape 3:2 three figures on top and three below spaced apart, same drawing scale and rough painterly line, medium grey flat background, full bodies with margins, no writing or movement graphics.
```

## [j1-v3.png](source/j1-v3.png)

Kept. Clearer two-handed downswing, two tails again and a quiet seated pose. The scarf still lifts when she stands. The hoop is small during the blow.

Inputs in order — [j1-v2.png](source/j1-v2.png), [f1.png](../round3/source/f1.png).

```text
A very small continuity correction of the FIRST six-pose colour sheet only. In the idle pose (upper left), remove the extra red scarf tail hanging down the FRONT of her teal jacket, keeping both tails falling behind her back. There are exactly TWO red scarf tails in every drawing. Keep her small gold hoop, grey streak, slouch and same face. Keep the six actions and the full palette and brushwork of the FIRST picture including that dynamic raised hammer swing. Do not change poses or clothing colours. Same full-body drawings on the same 3:2 medium grey background. No words, nothing cropped. Second picture only for reference to her original clothing.
```

## [j2.png](source/j2.png)

Rejected. His sword read as a thrust and his actions copied too much of J1, including the airborne resting scarf.

Inputs in order — [f3-v2.png](../round3/source/f3-v2.png), [j1.png](source/j1.png).

```text
A landscape 3:2 action sheet of exactly SIX separated FULL BODY poses in a 3 column by 2 row grid, viewed from the side or slight three-quarter towards right. Centre one per equal square cell, same character scale throughout, complete hair, props and feet within each cell, room between poses. No overlapping. Starting clothes only. Exact rangy older male veteran in the first reference. Slumped narrow shoulders, stoop, scruffy black hair swept back with loose cowlick over forehead and strong white-grey streak at temple. Same very long angular human face, large down-pointing nose, dark under-eye pockets, dark stubble, and his broad brilliant CYAN BLUE scarf trailing back in a single zigzag. Keep those features in every single study. Same long rumpled faded lilac trench coat with flapping tails, tan trousers cuffed above thin ankles, oversized worn brown shoes in every pose. Stay in the hand of the reference, same exaggerated proportions and restrained human acting. A rough colour study with confident broken dark lines, stray strokes, patches of warm rim light and lively opaque brush colour. No extra ornament or smooth plastic finish. Plain uniform medium grey #808080 everywhere behind the figures, no floor lines, panels, shadows, symbols, movement graphics, labels or text. The second reference is a guide only to the six poses and layout. Replace ALL characters by the taller, rangy, stooping MALE in the first image in HIS own clothes. No red scarves. TOP ROW in order: left standing still weight on back foot, hands in pockets, tired gaze. Centre in a long walking stride, one foot swinging forward, hands in pockets. Right actively CLIMBING a short upright wooden ladder facing right, one hand reaching up for the next rung, one knee bent high, face visible in profile, both boots on separate rungs. Only this pose has a ladder. BOTTOM ROW in order: left swinging a single battered broad-bladed short sword in two hands forcefully mid-blow, low wide forward lunge, torso twisting, blade flying out to the right, fabric flying back. Centre recoiling backwards from an unseen hit, head down, eyes squeezed shut, forearms up shielding face, knees buckling, weight thrown back onto one heel. No impact marks or wounds. Right sitting on a plain low wooden crate resting, shoulders collapsed, wearily holding a steaming tin cup for a drink. No other props, no other people. Preserve the vivid scarf and grey streak throughout.
```

## [j2-v2.png](source/j2-v2.png)

Kept. The hatchet swing, deep duck and elbows on knees give him his own timing. The short ladder is a pose prop and the coat hem changes a little in length.

Inputs in order — [j2.png](source/j2.png), [f3-v2.png](../round3/source/f3-v2.png).

```text
A second action pass on the FIRST sheet. Keep this exact stooped older man with his long tired face, stubble, grey streak and CYAN blue scarf, thin ankles and scuffed big shoes. Keep the 3:2 landscape, charcoal outlines and sketchy colour strokes on plain medium grey, one separate fully visible figure in each cell of an invisible 3 column by 2 row grid. All at same scale. Make the body language particular to this gangly, long-limbed man. Top left IDLE head down, weight on one leg, both hands in pockets, his scarf and lilac coat tails hanging loose and still. Top middle long loping WALK with swinging coat. Top right CLIMB keep him on that ladder, one hand higher. Lower left STRIKE change the sword thrust to a decisive diagonal DOWNWARD SWING mid-blow with a single one-handed iron hatchet, weapon visible up above and in front of him, twisting torso, free arm flung back to balance, bent knees. Lower middle FLINCH ducking low, shoulders scrunched, one arm across head and eyes closed. Lower right SEATED with drink, elbows resting on knees, gazing into a dented cup, sitting quietly on an ordinary wooden crate, let blue scarf droop down back and long coat drape over crate. Scarf reacts to motion and gravity, no wind indoors. SAME clothes throughout, no text, no marks or action lines. Nothing cropped.
```

## [k1.png](source/k1.png)

Kept. The earring, drooping nose, painterly lines and low bun stay put. The two downcast looks are close. Compare the set of the brows, the eyes and lip for effort versus fatigue.

Inputs in order — [f1.png](../round3/source/f1.png), [g1-v2.png](../round3/source/g1-v2.png).

```text
Landscape 3:2 head and shoulders character acting sheet. SIX drawings of ONE person. Two rows of three, an equal square for every head, absolutely no dividers or overlaps, just generous grey gutters. Each is a close view from the upper chest, include ALL hair and scarf at neck. Same age, same anatomy, face length, size of nose, jaw, jawline, eyes, eyebrow shapes, hairline and proportions. Look mostly three-quarter to the right, only slight tilt or turn. Use the facial muscles and eyes to sell this, keep it underplayed. No visual shorthand, drops of sweat, hearts, icons, caricature grimaces or enormous open mouths. Exact older woman in the first reference. Broad, short, stout, habitually slouched with head low between shoulders. Same olive-brown lined face, long hooked nose, hooded eyes, black curly low bun, WIDE silver-white temple streak and one small gold HOOP EARRING on the visible ear. Her thick vivid RED scarf with two loose ends stays on in every single study. Patched teal coat. Let the mouth show above her soft red scarf and make the gold hoop clear in every pose. Stay in the hand of the reference, same exaggerated proportions and restrained human acting. A rough colour study with confident broken dark lines, stray strokes, patches of warm rim light and lively opaque brush colour. No extra ornament or smooth plastic finish. Plain uniform medium grey #808080 everywhere behind the figures, no floor lines, panels, shadows, symbols, movement graphics, labels or text. Top left DRY AMUSEMENT, knowingly skeptical side glance from heavy lids, one corner of the mouth raised. Top centre ALARM, suddenly alert, eyes round, brows lifted, breath catches through parted lips. Top right ANGER, brows low into a deep V, hot glare, nostrils flared and jaw clenched. Bottom left EXHAUSTION, chin sunk into scarf, eyes all but shut, brows aching, mouth slack. Bottom centre CONCENTRATION, intent downward gaze fixed on a tiny task, slight squint, pursed lips. Bottom right REAL DELIGHT, warmth breaking through the exhaustion, both cheeks lift and eyes crinkle on a genuine spontaneous smile showing a little upper teeth. Hold on to that very particular person through all six changes.
```

## [k2.png](source/k2.png)

Kept. The chin, temple streak, under-eye creases and stubble hold from alarm through delight. The big smile leans towards a knowing grin.

Inputs in order — [f3-v2.png](../round3/source/f3-v2.png).

```text
Landscape 3:2 head and shoulders character acting sheet. SIX drawings of ONE person. Two rows of three, an equal square for every head, absolutely no dividers or overlaps, just generous grey gutters. Each is a close view from the upper chest, include ALL hair and scarf at neck. Same age, same anatomy, face length, size of nose, jaw, jawline, eyes, eyebrow shapes, hairline and proportions. Look mostly three-quarter to the right, only slight tilt or turn. Use the facial muscles and eyes to sell this, keep it underplayed. No visual shorthand, drops of sweat, hearts, icons, caricature grimaces or enormous open mouths. Exact rangy older male veteran in the first reference. Slumped narrow shoulders, stoop, scruffy black hair swept back with loose cowlick over forehead and strong white-grey streak at temple. Same very long angular human face, large down-pointing nose, dark under-eye pockets, dark stubble, and his broad brilliant CYAN BLUE scarf trailing back in a single zigzag. Keep those features in every single study. Keep his frayed lilac trench coat collar in every study. Long stubbled jaw, visible mouth, deep planes of a worn human face. Stay in the hand of the reference, same exaggerated proportions and restrained human acting. A rough colour study with confident broken dark lines, stray strokes, patches of warm rim light and lively opaque brush colour. No extra ornament or smooth plastic finish. Plain uniform medium grey #808080 everywhere behind the figures, no floor lines, panels, shadows, symbols, movement graphics, labels or text. Top left DRY AMUSEMENT, knowingly skeptical side glance from heavy lids, one corner of the mouth raised. Top centre ALARM, suddenly alert, eyes round, brows lifted, breath catches through parted lips. Top right ANGER, brows low into a deep V, hot glare, nostrils flared and jaw clenched. Bottom left EXHAUSTION, chin sunk into scarf, eyes all but shut, brows aching, mouth slack. Bottom centre CONCENTRATION, intent downward gaze fixed on a tiny task, slight squint, pursed lips. Bottom right REAL DELIGHT, warmth breaking through the exhaustion, both cheeks lift and eyes crinkle on a genuine spontaneous smile showing a little upper teeth. Hold on to that very particular person through all six changes.
```

## [l2.png](source/l2.png)

Rejected. F1’s bowstring intersects her face. The tinkerer's goggle strap also cuts across the white streak.

Inputs in order — [f1.png](../round3/source/f1.png), [g1-v2.png](../round3/source/g1-v2.png).

```text
Very wide horizontal 3:1 colour wardrobe lineup. Exactly FOUR full body figures of ONE person, side by side in a single row at the same scale, all shoes on one baseline, eyes at one level. Wide enough to fit four equal cells, each whole figure INCLUDING trailing scarf and all equipment fits comfortably within its own quarter with grey space around, no touching. The same head, face, gaze, silhouette of hair, expression, pose and proportions four times, slight three-quarter towards right. Make each class read by an unmistakable different outer shape. Keep all faces, hair streaks and scarves in full view. No hoods or masks. Exact older woman in the first reference. Broad, short, stout, habitually slouched with head low between shoulders. Same olive-brown lined face, long hooked nose, hooded eyes, black curly low bun, WIDE silver-white temple streak and one small gold HOOP EARRING on the visible ear. Her thick vivid RED scarf with two loose ends stays on in every single study. Stay in the hand of the reference, same exaggerated proportions and restrained human acting. A rough colour study with confident broken dark lines, stray strokes, patches of warm rim light and lively opaque brush colour. No extra ornament or smooth plastic finish. Plain uniform medium grey #808080 everywhere behind the figures, no floor lines, panels, shadows, symbols, movement graphics, labels or text. Maintain the exact layout, short sturdy body, slouch, attitude and scale of the second image but replace all four outfits. Preserve red scarf, round low bun, white streak and visible gold hoop every time. From left to right. ONE: sneak, close fitting dark charcoal light leathers with a separate KNIFE IN EACH HAND. Show the two gleaming angled blades low to either side of the body against grey. No pack. TWO: archer, visible tall gracefully curved strung bow held upright AHEAD of body, and a conspicuous quiver of long feathered arrows above the opposite shoulder, forest green short asymmetric cloak. THREE: alchemist, bottle-green glass flasks swinging from leather satchels at both hips, ochre work apron, holding by the neck ONE very large round glass flask of glowing bright chartreuse potion up and out from the body in profile. FOUR: tinkerer, brass goggles pushed up onto hairline above the streak, rust work shirt, heavy tool belt bristling with spanners and an outlandish homemade clockwork contraption with copper coils, gauge, winding key and crooked antenna projecting up from the back and over one shoulder. Individual silhouettes, spare brushwork. Each wears the signature scarf over every outfit.
```

## [l2-v2.png](source/l2-v2.png)

Kept. Higher goggles bring back the streak. There is more space in front of her nose. Bow almost touches her boot and the clockwork pack takes a bite out of her scarf.

Inputs in order — [l2.png](source/l2.png), [f1.png](../round3/source/f1.png).

```text
Precise continuity pass on the FIRST colour sketch. Keep the same 3:1 extra wide sheet, all FOUR full-length kits on grey and precisely this same woman from the second image. All four faces, heads and scales match. Keep the visible silver-white TEMPLE STREAK of the second image on ALL FOUR heads, especially the TINKERER AT FAR RIGHT where it is currently hidden! Move the tinker's brass goggles and the strap high onto the very TOP of the head well ABOVE the temples to allow that bright grey wave of hair to show below them. Make the two small brass lenses visible on top. Keep the tinkerer's crooked copper coil device, winding key and spanners on belt. Also bring the SECOND figure's strung wooden bow a little ahead of the face so there is clear grey between the bowstring and nose, and make the bow tip clear of the boot. Shorten the flying scarf tails a little to allow more grey air between figures. Preserve the first one's two separate knives and dark leathers and the alchemist's round luminous flask, satchels and apron. Preserve the red scarves, visible gold hoop earrings, low bun and compact slouch. Same warm sketchy outlines and rough vivid brush colours. No letters, no new characters or ground shadows. Fit all four entire figures with all tools and shoes clearly separate.
```

## [l3.png](source/l3.png)

Rejected. The red comb on the chicken suit grazes the top of the page and the crescent staff is too close to his nose.

Inputs in order — [f3-v2.png](../round3/source/f3-v2.png), [g1-v2.png](../round3/source/g1-v2.png).

```text
Very wide horizontal 3:1 colour wardrobe lineup. Exactly FOUR full body figures of ONE person, side by side in a single row at the same scale, all shoes on one baseline, eyes at one level. Wide enough to fit four equal cells, each whole figure INCLUDING trailing scarf and all equipment fits comfortably within its own quarter with grey space around, no touching. The same head, face, gaze, silhouette of hair, expression, pose and proportions four times, slight three-quarter towards right. Make each class read by an unmistakable different outer shape. Keep all faces, hair streaks and scarves in full view. No hoods or masks. Exact rangy older male veteran in the first reference. Slumped narrow shoulders, stoop, scruffy black hair swept back with loose cowlick over forehead and strong white-grey streak at temple. Same very long angular human face, large down-pointing nose, dark under-eye pockets, dark stubble, and his broad brilliant CYAN BLUE scarf trailing back in a single zigzag. Keep those features in every single study. Stay in the hand of the reference, same exaggerated proportions and restrained human acting. A rough colour study with confident broken dark lines, stray strokes, patches of warm rim light and lively opaque brush colour. No extra ornament or smooth plastic finish. Plain uniform medium grey #808080 everywhere behind the figures, no floor lines, panels, shadows, symbols, movement graphics, labels or text. Reference two is the exact 3:1 layout template, humour and drawing ONLY. Replace the woman by the rangy older MAN from the first reference in ALL FOUR positions. No red scarves. Keep his muted, weathered, unimpressed expression, worn-out stride, the thin ankles, big shoes, stubble, swooping forelock and the vivid blue scarf everywhere. ONE: starting clothes, Same long rumpled faded lilac trench coat with flapping tails, tan trousers cuffed above thin ankles, oversized worn brown shoes in every pose. TWO: mismatched heavy fighter in massive scrounged plate, an oversized rusted fluted iron shoulder plate with blunt spikes, other side smooth brass, cracked enamel chest plate, odd metal boots, never a helmet. THREE: caster wrapped in sweeping dark plum robes with sage lining clutching a fat leather grimoire, big crescent at tip of tall twisted staff. FOUR: the absurd outfit he pulled out of a crate, a comically voluminous bright butter-yellow quilted chicken suit with folded wings and tail feathers above the rump, heavy orange webbed slippers. A little floppy red comb on a thin headband, whole human head and hair unchanged and uncovered. Still his BLUE SCARF OVER the chicken suit and the same weary long face with nothing to say about it. Keep plain grey gaps between the figures.
```

## [l3-v2.png](source/l3-v2.png)

Kept. The comb fits inside the frame and there is air between the crescent and his nose. The blue scarf, stoop and stubble hold, though the yellow suit swallows his lanky shape.

Inputs in order — [l3.png](source/l3.png), [f3-v2.png](../round3/source/f3-v2.png).

```text
Identical four full body drawings to the FIRST image, a single extra wide 3:1 grey page, with a little more breathing room. Scale all four people down uniformly just 6 percent within the same page so the full red chicken comb fits well INSIDE the grey frame with space above, all feet still in an even line. Move the caster staff slightly away from his nose. Make no changes to gear, colours or poses. Same stooped tired man with the long face, grey hair streak, stubble and bright blue scarf in all four, even the fourth chicken suit. Same scale, long lilac coat, mismatched fighter plate, plum caster robes with crescent staff and leather spellbook, goofy yellow chicken suit with red comb headband, fully visible human face and bare hair. Keep the same lively rough colourful brush and dark drawing quality. Pure uniform medium grey #808080 background, no words, ground or shadows.
```

## [l4.png](source/l4.png)

Rejected. The strap across F3’s temple almost removes the white streak. His bow reaches into his shoe.

Inputs in order — [f3-v2.png](../round3/source/f3-v2.png), [g1-v2.png](../round3/source/g1-v2.png).

```text
Very wide horizontal 3:1 colour wardrobe lineup. Exactly FOUR full body figures of ONE person, side by side in a single row at the same scale, all shoes on one baseline, eyes at one level. Wide enough to fit four equal cells, each whole figure INCLUDING trailing scarf and all equipment fits comfortably within its own quarter with grey space around, no touching. The same head, face, gaze, silhouette of hair, expression, pose and proportions four times, slight three-quarter towards right. Make each class read by an unmistakable different outer shape. Keep all faces, hair streaks and scarves in full view. No hoods or masks. Exact rangy older male veteran in the first reference. Slumped narrow shoulders, stoop, scruffy black hair swept back with loose cowlick over forehead and strong white-grey streak at temple. Same very long angular human face, large down-pointing nose, dark under-eye pockets, dark stubble, and his broad brilliant CYAN BLUE scarf trailing back in a single zigzag. Keep those features in every single study. Stay in the hand of the reference, same exaggerated proportions and restrained human acting. A rough colour study with confident broken dark lines, stray strokes, patches of warm rim light and lively opaque brush colour. No extra ornament or smooth plastic finish. Plain uniform medium grey #808080 everywhere behind the figures, no floor lines, panels, shadows, symbols, movement graphics, labels or text. Reference two ONLY sets page layout, grey field and style. All four figures are the older, tall, stooping MAN from the first reference and no one else. Maintain the swept hair, long face, thin ankles, scruffy stubble, jaded stare and icy CYAN scarf on every one. No red scarves. From left to right. ONE: sneak, close fitting dark charcoal light leathers with a separate KNIFE IN EACH HAND. Show the two gleaming angled blades low to either side of the body against grey. No pack. TWO: archer, visible tall gracefully curved strung bow held upright AHEAD of body, and a conspicuous quiver of long feathered arrows above the opposite shoulder, forest green short asymmetric cloak. THREE: alchemist, bottle-green glass flasks swinging from leather satchels at both hips, ochre work apron, holding by the neck ONE very large round glass flask of glowing bright chartreuse potion up and out from the body in profile. FOUR: tinkerer, brass goggles pushed up onto hairline above the streak, rust work shirt, heavy tool belt bristling with spanners and an outlandish homemade clockwork contraption with copper coils, gauge, winding key and crooked antenna projecting up from the back and over one shoulder. Individual silhouettes, spare brushwork. Each wears the signature scarf over every outfit.
```

## [l4-v2.png](source/l4-v2.png)

Rejected. The blue scarf and silver hair survived the goggles but the bowstring ended just short of the lower tip.

Inputs in order — [l4.png](source/l4.png), [f3-v2.png](../round3/source/f3-v2.png).

```text
Precise continuity pass on the FIRST colour sketch. Keep the same 3:1 extra wide sheet, all FOUR full-length kits on grey and precisely this same man from the second image. All four faces, heads and scales match. Keep the visible silver-white TEMPLE STREAK of the second image on ALL FOUR heads, especially the TINKERER AT FAR RIGHT where it is currently hidden! Move the tinker's brass goggles and the strap high onto the very TOP of the head well ABOVE the temples to allow that bright grey wave of hair to show below them. Make the two small brass lenses visible on top. Keep the tinkerer's crooked copper coil device, winding key and spanners on belt. Also bring the SECOND figure's strung wooden bow a little ahead of the face so there is clear grey between the bowstring and nose, and make the bow tip clear of the boot. Shorten the flying scarf tails a little to allow more grey air between figures. Preserve the first one's two separate knives and dark leathers and the alchemist's round luminous flask, satchels and apron. Preserve the cyan blue scarves, stoop, grey streaks, long faces and dark stubble. Same warm sketchy outlines and rough vivid brush colours. No letters, no new characters or ground shadows. Fit all four entire figures with all tools and shoes clearly separate.
```

## [l4-v3.png](source/l4-v3.png)

Kept. The string reaches the bow, the arrows clear the shoulder and his white streak is visible under the goggles. The thin knife blades are easy to miss at a distance.

Inputs in order — [l4-v2.png](source/l4-v2.png).

```text
A tiny continuity fix for the archer. On the second figure from the left, join the lower end of the bowstring to the curved LOWER TIP of the bow so the string connects both ends of the bow, TAUT and perfectly straight from nock to nock. No dangling thread. Keep all else about this sketch untouched. Four identical older male faces with stubble, white hair streaks and blue scarves wearing dark leathers and two knives, archer gear, apron with flask, tinkerer kit with goggles on top and device. Same 3:1 extra wide colour lineup four full figures, exact same lighting, head sizes, feet, spacing and grey background. No text.
```

## [m1.png](source/m1.png)

Rejected. The guard crowds the ladder, the opening is narrower than his body and the tongs look awkward in one hand.

Inputs in order — [h1.png](../round3/source/h1.png), [d1.png](../round2/source/d1.png), [m3.png](source/m3.png).

```text
Landscape 3:2 painterly colour sketch of the underground room in image ONE. Preserve its particular colours, subject and visual joke. Image TWO with ice is only a reference for touch, brush economy and light falling over surfaces. No ice or fossil here. Neither flat nor grainy. Use broken strokes changing direction with each material: stone has patches of tool cuts, bruised corners, mortar shadows and great quiet faces, cloth folds under gravity with woven fraying at seams, timber grain follows planks, knots and scuffed ends, beaten iron pits and shines just along the edges, worn leather creases. NO uniform noise, no repeated texture filter. Cluster the signs of daily use, preserve broad areas of rest. ONE strong pool of light around the one little dangerous human guard caught in an absurd moment. Hard-bitten adult cartoon face, angular nose, heavy brows, narrow eyes, sturdy build, crisp dark outline, believable threat. No baby features, no mugging. STRICT square-on side elevation with front wall removed. Two complete storeys of equal clear height, each high enough for the same adult to walk upright. Two perfectly horizontal solid floors running from wall to wall with a visible thick front edge and a narrow clear walking lane IN FRONT of all furniture and props. A single sturdy wooden ladder from the bottom floor THROUGH a conspicuous open rectangular hatch cut in the upper floor, handrails projecting above it, upright hinged hatch lid, clear space at both landings. Ladder never stops against solid floor. No floating items, no isometric, no letters, numbers, panels or borders. Lava forge. Keep the dark violet walls, crimson furnace at bottom left, prominent bronze bull flue above and a single cyan shaft from a grate, very subdued in comparison with the orange fire. Restore the steam and handmade objects. Large oak wheel upstairs with wooden spokes, hubs, pegs and leather drive belt, soot stained bull vent in cast oxidised bronze, bellows with stitched oxblood leather pleats held between thick grained oak boards, deep folds in a hanging turquoise waxed work apron with patched pockets. These are fixtures against the back wall. In the lower workshop, show the gate of the furnace swung open. A short, grim, armoured guard with a bristling moustache is using impossibly long blacksmith's tongs to toast one white marshmallow there, with both hands. Golden firelight pushes across his face and the underside of the ladder. Place ladder just right of centre with generous body-width hatch and space beside it. Anvil on scarred oak stump, hammers hanging by size, clay turquoise jars on trestle, iron billets piled by wall, dented quenching pail. A little vein of lava visible BELOW the solid floor. The last picture shows the kind of joinery, open hatch and rough paint to aim for, change the room and materials.
```

## [m1-v2.png](source/m1-v2.png)

Rejected. Much better shoulder clearance, but wooden fences on both sides and a raised lid cut off the landing.

Inputs in order — [m1.png](source/m1.png), [h1.png](../round3/source/h1.png), [d1.png](../round2/source/d1.png).

```text
Make a correction to the FIRST sketch so a sturdy adult can access both floors. Keep the first image's excellent material-specific painting, same stone, grain following the wood, oxidised bull, worn apron, leather bellows, dark purple basalt, deep shadows and firelit guard. Keep the whole layout and view. WIDEN the ladder and particularly the HATCH opening at the top to TWICE their current width (about the width of the anvil plus a handspan). Move ladder a little RIGHT. Shrink anvil a little and move it right as needed, leave space. Give hatch a broad open wooden lid and handrail posts to either side. Leave open horizontal walking space along the front edge of BOTH floors and leave landing free. Push wheel, steam pipes, standing bellows and apron a step BACK from the upper edge. Guard below standing clear of the ladder and clear of the open fire door. Both his hands visible operating the long tongs on a single marshmallow. Keep him a gruff, wary adult cartoon in a metal helm. Maintain the pool of furnace light on him, turquoise pots and apron. Other two images are palette and painterly references only. No ice or added gear. No text. Two entire storeys, 3:2 landscape, straight on.
```

## [m1-v3.png](source/m1-v3.png)

Kept. An unobstructed exit on each side, space along the front and bright fire on the guard. The gap between guard and ladder is small. The wheel, stitched bellows and apron have distinct surfaces.

Inputs in order — [m1-v2.png](source/m1-v2.png), [m3-v3.png](source/m3-v3.png).

```text
A small carpentry fix to the FIRST picture for the forge. Cut away the solid lip between the ladder rails where they meet the upper floor, so the LADDER PASSES THROUGH THE HATCH with a continuous dark opening above the top rung like the SECOND reference. Remove short fencing on both sides of the hatch to give free access to the landing. The open lid is hinged behind this gap. Keep the wide ladder width, the scale of the two floors and the exact side-on framing and make sure the ladder rails end just above floor level. Keep all else as is, especially the steam, toothed brushwork of each different surface, light on the guard toasting a marshmallow in the fire with tongs, blue pots, bellows, apron and oak wheel. The second picture is just for the ladder. No other change, full landscape 3:2 painting, no text.
```

## [m2.png](source/m2.png)

Rejected. Bottles big enough to bathe in, a tight hatch and too little space around the stools. Good stern look on the guard.

Inputs in order — [h2.png](../round3/source/h2.png), [d1.png](../round2/source/d1.png), [m3.png](source/m3.png).

```text
Landscape 3:2 painterly colour sketch of the underground room in image ONE. Preserve its particular colours, subject and visual joke. Image TWO with ice is only a reference for touch, brush economy and light falling over surfaces. No ice or fossil here. Neither flat nor grainy. Use broken strokes changing direction with each material: stone has patches of tool cuts, bruised corners, mortar shadows and great quiet faces, cloth folds under gravity with woven fraying at seams, timber grain follows planks, knots and scuffed ends, beaten iron pits and shines just along the edges, worn leather creases. NO uniform noise, no repeated texture filter. Cluster the signs of daily use, preserve broad areas of rest. ONE strong pool of light around the one little dangerous human guard caught in an absurd moment. Hard-bitten adult cartoon face, angular nose, heavy brows, narrow eyes, sturdy build, crisp dark outline, believable threat. No baby features, no mugging. STRICT square-on side elevation with front wall removed. Two complete storeys of equal clear height, each high enough for the same adult to walk upright. Two perfectly horizontal solid floors running from wall to wall with a visible thick front edge and a narrow clear walking lane IN FRONT of all furniture and props. A single sturdy wooden ladder from the bottom floor THROUGH a conspicuous open rectangular hatch cut in the upper floor, handrails projecting above it, upright hinged hatch lid, clear space at both landings. Ladder never stops against solid floor. No floating items, no isometric, no letters, numbers, panels or borders. Fungus cellar. Preserve the giant meaty raspberry cap and glowing yellow-green gills over a battered copper brewing still, purple aubergine vaults, and jewel-like cobalt blue and orange bottles. The back wall needs depth. Broad coarse brick arches in plum stone frame recessed alcoves with moss, wet seams, chipped mortar and peeling patches of violet limewash. Dense sculptural roots on the right, sparse creeping down an upper arch, felted fungal edges, damp creeping up the base. Place ladder left of centre with a wide hatch. Upstairs a tapped cask on its cradle and a low shelf of grouped bottles, drying bundles on a short rail and a basket of corks. Give the brewing table a stained mortar and pestle, hooked copper ladle, a spill beside a pair of muddy boots and two little stools. Keep walkways clear. One honey-gold pool under the lamp blending into the bright gills lights the grim cartoon guard below, worn leather jerkin, squat tin helmet, thick moustache, axe in hand. He rolls his eyes upward in deadpan displeasure at the single tiny bright pink mushroom sprouting right from his own helmet. Last picture shows a good example of character, hatch construction and brushwork, change the actual room.
```

## [m2-v2.png](source/m2-v2.png)

Rejected. The bottles fit the scale, but the startled open-eyed face looked harmless. The upper ends of the ladder needed a clearer opening.

Inputs in order — [m2.png](source/m2.png), [h2.png](../round3/source/h2.png), [d1.png](../round2/source/d1.png).

```text
Improve the scale and walking space in the FIRST picture, a side cutaway fungus cellar with two storeys, landscape 3:2. Preserve that first picture's brushwork, organic details, glowing twisted mushroom, chipped plum masonry, copper vat and all the same colours. Three fixes. Widen the wooden ladder and the open hatch at its head by about 70 percent, enough to comfortably fit the shoulders of the little stern man with his axe. The open hole and hinged lid must be very visible and leave free landing space on the right of the hatch. Secondly upstairs reduce the five giant blue and orange bottles to half their current size and arrange a few extras in unequal little clusters on the same shelf at the BACK. Keep a visible band of floor for walking in front of all the objects, including the barrel. Finally shift the stools back under the table so there is room to walk below. The guard at the left edge of the lamp light looks up in dismay at the small pink mushroom growing from his helmet. Stand him a step to the right of the base of the ladder. Same scale, same facial character, stocky formidable comic guard, no cuteness. Warm light on the face. Second image for colour and third for material brushwork only. No ice, no lettering.
```

## [m2-v3.png](source/m2-v3.png)

Kept. Better scowl. The opening clears his shoulders and there is a landing to the right. Much less space on the barrel side. The lamp and glowing gills compete for attention.

Inputs in order — [m2-v2.png](source/m2-v2.png), [m2.png](source/m2.png), [m3-v3.png](source/m3-v3.png).

```text
Tiny fixes to the FIRST painted study of the mushroom cellar. Keep the exact first layout, colour, strokes, upper shelf of small bottles, wide ladder, scale, work surfaces and lighting. Make the wooden rails on the ladder run all the way up through the gap of the open hatch and leave an OPEN gap above its highest rung like the third reference. Change only the expression of the little guard to the SECOND picture's sterner look of annoyed disbelief, thick black eyebrows lowered, dark narrowed eyes glaring up at one tiny bright pink mushroom growing on his tin helmet. Give this human guard a little more bite and dignity, pronounced square jaw, greying stubble, keep the black moustache, hatchet, compact proportions and grim determination. All else as in image ONE including giant gills, no added people, no lettering, same 3:2 side cutaway, two complete storeys.
```

## [m3.png](source/m3.png)

Rejected. The hatch looked narrow beside the guard's shoulders and one rail stopped short. Used as a guide to brushwork on other studies.

Inputs in order — [h3.png](../round3/source/h3.png), [d1.png](../round2/source/d1.png).

```text
Landscape 3:2 painterly colour sketch of the underground room in image ONE. Preserve its particular colours, subject and visual joke. Image TWO with ice is only a reference for touch, brush economy and light falling over surfaces. No ice or fossil here. Neither flat nor grainy. Use broken strokes changing direction with each material: stone has patches of tool cuts, bruised corners, mortar shadows and great quiet faces, cloth folds under gravity with woven fraying at seams, timber grain follows planks, knots and scuffed ends, beaten iron pits and shines just along the edges, worn leather creases. NO uniform noise, no repeated texture filter. Cluster the signs of daily use, preserve broad areas of rest. ONE strong pool of light around the one little dangerous human guard caught in an absurd moment. Hard-bitten adult cartoon face, angular nose, heavy brows, narrow eyes, sturdy build, crisp dark outline, believable threat. No baby features, no mugging. STRICT square-on side elevation with front wall removed. Two complete storeys of equal clear height, each high enough for the same adult to walk upright. Two perfectly horizontal solid floors running from wall to wall with a visible thick front edge and a narrow clear walking lane IN FRONT of all furniture and props. A single sturdy wooden ladder from the bottom floor THROUGH a conspicuous open rectangular hatch cut in the upper floor, handrails projecting above it, upright hinged hatch lid, clear space at both landings. Ladder never stops against solid floor. No floating items, no isometric, no letters, numbers, panels or borders. This is the stone guard hall. Same three vaulted bays upstairs, head carved into keystone, peacock-blue door, raspberry pennant, lower mess table with cobalt jug and one hot gold lamp, and three dripping bright pink socks. Ladder left of centre. Upstairs cut a gap in railing at the hatch, make a small guard post against the back wall with stool, a folded wool blanket and a forgotten satchel. Use descending courses of quarried blue limestone and mellow plaster repairs. Show scratches by the door handle, rubbed stair edges, repairs on the pennant, a loaf torn in two on a board and a ding in the cup. Group spears by a supply chest at far left below. Keep golden lamplight concentrated at the right end of table and on the guard, cool shadows. At lower right the short grizzled guard in scuffed brigandine and kettle helm, about a quarter of the image height, tries to snag the last of the three bright pink wet socks hanging high on a line with his long spear point. His dry expression says he has done this before.
```

## [m3-v2.png](source/m3-v2.png)

Rejected. The opening is wide enough, but a rail still ends in midair in front of the table.

Inputs in order — [m3.png](source/m3.png), [h3.png](../round3/source/h3.png), [d1.png](../round2/source/d1.png).

```text
One precise architectural fix to the FIRST picture. WIDEN the open floor hatch and ladder left of centre so the guard could actually get through. The clear opening should be TWICE as wide as the little guard's shoulders. Keep it a clearly visible GAP in the upper floor with a broad hinged wooden lid OPEN behind it, rungs running up from the floor all the way into it. Keep both landings clear, move the narrow cupboard downstairs if needed. Make sure the railing breaks at the hatch with a vertical post on each side and that all horizontal rails terminate at posts. Leave the rest of the FIRST image alone. Keep its play of warmly lit surfaces with distinct character, directional wood grain, chips in the stone, soft quiet plaster, worn fabric, deep blue shadows, coloured props, the funny but stern armoured guard trying to spear a wet pink sock. Keep both complete storeys visible exactly as now. Side-on 3:2 cutaway. No ice or frost, no lettering. Second room is for colour and frozen room for brushwork only.
```

## [m3-v3.png](source/m3-v3.png)

Kept. Broad opening, ladder through the gap, rail now joined. The small cupboard is close to the ladder and the space behind the gallery rail is hard to judge. Chipped arches, rough wood and frayed cloth hold separately.

Inputs in order — [m3-v2.png](source/m3-v2.png).

```text
Restore a missing length of rail. In the upstairs gallery JUST IN FRONT OF THE BAG, extend the broken top wooden handrail horizontally from its abrupt cut end in front of the stool all the way to meet the stone post by the table's right leg. Both wooden horizontal rails of this span need to run parallel all the way from post to post. Maintain the existing gap for the WIDE hatch, and the open wooden cover, wide ladder, positions of supporting posts, both floors, every arch, props, colours, light, painted surface detail and the guard with the three dripping pink socks exactly as in the reference. This is a tiny structural correction only. Full 3:2 colour painting, no text.
```

## [m4.png](source/m4.png)

Rejected. The legs and floor line now agree but the three glass lamps upstairs hang well below head height.

Inputs in order — [h4-v2.png](../round3/source/h4-v2.png), [d1.png](../round2/source/d1.png), [m3.png](source/m3.png).

```text
Landscape 3:2 painterly colour sketch of the underground room in image ONE. Preserve its particular colours, subject and visual joke. Image TWO with ice is only a reference for touch, brush economy and light falling over surfaces. No ice or fossil here. Neither flat nor grainy. Use broken strokes changing direction with each material: stone has patches of tool cuts, bruised corners, mortar shadows and great quiet faces, cloth folds under gravity with woven fraying at seams, timber grain follows planks, knots and scuffed ends, beaten iron pits and shines just along the edges, worn leather creases. NO uniform noise, no repeated texture filter. Cluster the signs of daily use, preserve broad areas of rest. ONE strong pool of light around the one little dangerous human guard caught in an absurd moment. Hard-bitten adult cartoon face, angular nose, heavy brows, narrow eyes, sturdy build, crisp dark outline, believable threat. No baby features, no mugging. STRICT square-on side elevation with front wall removed. Two complete storeys of equal clear height, each high enough for the same adult to walk upright. Two perfectly horizontal solid floors running from wall to wall with a visible thick front edge and a narrow clear walking lane IN FRONT of all furniture and props. A single sturdy wooden ladder from the bottom floor THROUGH a conspicuous open rectangular hatch cut in the upper floor, handrails projecting above it, upright hinged hatch lid, clear space at both landings. Ladder never stops against solid floor. No floating items, no isometric, no letters, numbers, panels or borders. A busy market in a salt cavern, side-on like a theatre cutaway. Rebuild the FIRST reference from the floors up. Use the LAST picture ONLY as a sound floor and ladder construction guide. One absolutely STRAIGHT horizontal thick timber gallery supported from below with joists, joined wall to wall, consistent scale. Floor surface exactly halfway up the picture. A wide ladder and a generous open hatch JUST RIGHT OF CENTRE, clear of every stall and canopy. Put two little freestanding stalls at the back of this upper floor, one at each end, coloured cloth, rugs, spice sacks, strings of chillies, all legs planted on the same upper floor line. Hang the long teal and scarlet lengths of fabric and three glass lanterns of different colours high from ceiling hooks so there is a clear head height below them, put the props behind the path. The cavern is craggy with large cut violet-grey salt facets. Below left a broad red awning edged in gold tassels, one warm paper lantern, worn timber potion counter with bright squat bottles. Lower right a tidy cluster of baskets and a striped rolled-up rug by the wall. Keep aisle clear. Biggest light is lantern spilling over one hard-faced short stocky human guard in a battered helmet with a tiny green frog riding on top. He holds a tiny amber vial up to the light with a connoisseur's squint, little finger out, sword on his belt. Adult cartoon. Lived in, confident brush colour on the cloth, chips, basket weave, restful large shadows.
```

## [m4-v2.png](source/m4-v2.png)

Rejected. The lights cleared head height but the posts pinched the landing and the upper wall looked bare.

Inputs in order — [m4.png](source/m4.png), [h4-v2.png](../round3/source/h4-v2.png), [d1.png](../round2/source/d1.png).

```text
Correct the architecture of the FIRST market study. Keep the handsome painted texture and all details of its rough timber, worn carpets, red and teal fabric, vivid colours, glass bottles, and craggy cave. UPPER FLOOR: move the three small colourful lamps so their bottoms are HIGH up, within the top 10 percent of the entire image, even if that means hanging each separately on SHORT cords right from the roof instead. Make them half their current size. Raise swags of cloth to the top as well, to give the height of the guard in the clear below them. Show an unobstructed strip of floorboards in front of both stalls and below them. The hatch is on the RIGHT of centre as in the FIRST image. Widen the opening, lid and ladder to fit a big person with room to spare, half again as wide. Maintain a clear landing to the left of that hatch. Keep both flat continuous horizontal floor lines and solid bearing posts. LOWER FLOOR: same slightly dangerous gruff cartoon guard as image one, squinting at a little vial through the warm light of the red lantern with little green frog on his helmet. Preserve the rich orange light pooling on the guard and potions, keep the walking path clear and give the stalls some extra supplies tucked underneath the counter. No obstacles at ladder foot. Other images only as palette and painting guides. No ice, no text, keep it strict side elevation, both entire storeys in frame, 3:2.
```

## [m4-v3.png](source/m4-v3.png)

Kept. An open landing to the left, proper support under both stalls, lamps overhead and more life on the rear wall. The right of the hatch is still very close to the spice stall. Its top rung lines up with the edge beam.

Inputs in order — [m4-v2.png](source/m4-v2.png), [m3-v3.png](source/m3-v3.png).

```text
Small structural revision of the FIRST busy cave market hall. Make the ladder pass cleanly THROUGH the wide open hatch just like the ladder in the SECOND image. The dark gap needs to interrupt the front floor edge. Remove the two little posts either side of that lid to make landing clear. Keep present width of the ladder, level load-bearing beams, clear walking space at both landings, all furniture standing on boards. Keep the 3 overhead coloured lights in their high positions to give headroom. One small cluster of 3 different woven patterned rugs displayed hanging flat on the back wall just right of the upper fabric stall can add life. Keep the rest the same as image ONE, especially timber grain, craggy salt, vibrant cloth, jars and woven baskets. Same gruff threatening little guard with a frog riding his helmet inspecting a potion in the glow of the ONE bright orange paper lantern downstairs. Same side elevation, same scale, two complete storeys, 3:2. No added letters, no stone arches or railings.
```

## [n1.png](source/n1.png)

Rejected. The lighting and exchange of looks work. The hall still has the small hatch and short rail, and the splash on his head is off to one side of the sock.

Inputs in order — [m3.png](source/m3.png), [f1.png](../round3/source/f1.png), [f3-v2.png](../round3/source/f3-v2.png), [g1-v2.png](../round3/source/g1-v2.png), [i2.png](../round3/source/i2.png).

```text
A single rough colour scene in wide 3:2. Use exactly the FIRST painting of a two-storey stone hall, same composition and painterly textures, camera locked, complete architecture. No changes to scale. Remove the guard and his spear. Put only TWO standing adults in that hall, both on the LOWER floor in front of the table, each a quarter of the whole picture's height, about the old guard's height, half a storey, room above their heads. Make a small acting moment. Directly under the brass lamp, in the centre of its pool of warm amber light, stands the short broad woman in image TWO in that exact patched teal and ochre outfit, slouching with hands in pockets, amused sideways glance, black low bun, arcing grey hair streak and visible gold hoop earring, very bright RED scarf. At the RIGHT EDGE of the same light stands the slightly taller, stooping, long stubbled man from image THREE, turned left toward her, hands in his faded lilac coat pockets, dark hair with grey streak and loose curl, tan trousers and bright BLUE scarf. A drop from the last dangling pink sock has just landed on his head. He seems resigned. Standing still, feet firmly planted on the SAME horizontal ground, facing one another, scarves trailing away from each other. Clear air between their silhouettes. Maintain their exact features and exaggerated human proportions. Image FOUR is for her facial consistency only. The LAST picture is a lighting and scale example ONLY. No axe, glasses or third person. Crisp near-black ink contour around both people. Make the light belong to the room. Golden top light on her hair and shoulders, amber bounce on faces, only a warm edge on his lamp side, cool stone reflected into the shadows, tight contact and longer cast shadows across scuffed stone from their feet. No white halo. No lettering.
```

## [n1-v2.png](source/n1-v2.png)

Rejected. The hall now matches, but they are nearly the same height and the splash on his head still misses the sock above it.

Inputs in order — [m3-v3.png](source/m3-v3.png), [n1.png](source/n1.png), [f1.png](../round3/source/f1.png), [g1-v2.png](../round3/source/g1-v2.png), [f3-v2.png](../round3/source/f3-v2.png).

```text
Use picture ONE as the exact stone hall. Match its architecture, its repaired upstairs railing, WIDE hatch and wide ladder and entire lighting scheme exactly. Re-create the interaction of picture TWO here instead of the guard. The TWO leads from the last three character references stand in front of the mess table on the same lower floor line, a little smaller than in image two. Height of the woman including hair 245 pixels, of man 265 pixels in a 1024 tall image, both half the clear lower storey. Keep them STANDING. Left, under the golden lamp, a short slouched stout woman in teal and yellow patchwork, dark bun, visible silver streak, gold hoop, flowing red scarf, smirking at her companion. Right on the EDGE of the lamplight the rangier taller man in rumpled lilac trench coat from the final reference, long angular face, visible stubble, grey streak, stooping posture, bright cyan blue scarf, hands in pockets and a very tired glare back towards her. His head is just below the leftmost pink sock where a drop of water has splashed him. Clear separation. One pool of light. Warm top light on her, cool dark shadow on his coat with warm left edge, crisp dark ink contour on both figures, firm contact and long cast shadows. They must belong in the room. Preserve the rough strokes on chipped arches, textured wood, props, colour palette and both full storeys of picture ONE, exact wide 3:2 side elevation. No other figures, no letters.
```

## [n1-v3.png](source/n1-v3.png)

Kept. The drip from the first sock now hits his head. Both leads stand at about a quarter of the room height. Her red scarf and face catch the pool of light, his forehead and coat catch its edge. He is only a little taller and his coat is shorter than in J2. F1 obscures the spot where the blue jug sat in M3.

Inputs in order — [n1-v2.png](source/n1-v2.png), [m3-v3.png](source/m3-v3.png), [f1.png](../round3/source/f1.png), [f3-v2.png](../round3/source/f3-v2.png).

```text
Keep exactly the painterly 3:2 room composition of the FIRST picture and make a small continuity fix. Make the woman slightly smaller, by about 15%, and the man slightly smaller, by about 8%, so he is taller than her and both are a quarter of picture height or half a storey. Keep boots planted on this same lower floor. Move the man half a head-width to the right so his head is directly BELOW the first wet pink sock. A single vertical line of drops should connect that sock to a tiny splash on his head. She is under the lamp and he is at the edge of the light. Preserve their firm dark outlines, lighting, cast shadows, the little smile of the slouching woman, her hoop earring, white streak and red scarf, and the grumpy sidelong glance of the stooping long stubbled man with grey streak and blue scarf. Keep both figures in their starting clothes, standing hands in pockets, no extra props. Keep every detail and surface of the first room including the clear wide open ladder hatch and intact railing. Second reference for architecture only, no guard. Last two for identity only. No lettering.
```

# ART.0 source ledger

Every source below was generated on 2026-12-28 with OpenAI’s built-in `image_gen.imagegen` in Codex. Model name and version were not exposed by the tool. No external images, hand retouching or other generators. The prompts below are the complete submitted prompts, with trailing whitespace trimmed. Times are elapsed generation calls rounded to seconds, shared by the whole sheet. Seven calls, seven sheets used. The first B sheet’s third pose was too similar to its first, so only that cell comes from the second pass. Unused cells remain in the original sheets for reproducibility.

From the repository root with the locked dependencies installed (`npm ci`, Node 24) and Chrome available, run `node art/trial/process.mjs`. Set `CHROME` to the executable if outside the usual Windows or Linux location. The script uses the existing Puppeteer dependency, reads PAL from the mock and writes [A](a/) and [B](b/), including an eye highlight extracted from each guard. Open [room.html](room.html) directly. The PNGs are already built.

### Processing notes

The wall fills its tile, so it has no outer stroke. A uses seven source pixels of ink at triple resolution for figures and four for furniture. B uses one grid pixel. Both cut alpha below 225 before scaling, harden at 128 after scaling and snap to the mock palette, with colour ranges for the guard and slime. The source sheets include the unused margins and partial transparency. The original cutout sheet has a conspicuous pale matte if viewed without processing.

B uses nearest samples for the foreground. The first contact supplies the head for both passing frames. The corrected contact uses that same first frame down to the belt and reuses its staff, combined with the second sheet's new lower body. The two idle frames come directly from the first sheet. These are deterministic sheet crops and composites in the processor. No hand-painted pixels. The room uses the original sketch's dressing, with the six generated subjects replacing their sketch equivalents.

## A · Mara · eight parts

Kept [a-mara.png](source/a-mara.png). Attempt 1 of 1. 00:12:41–00:13:08 UTC (27 s). Transparency on. No image input.

```text
Create ONE production cutout puppet parts sheet, landscape, transparent background, an evenly spaced 4 column by 2 row atlas. EXACTLY eight separate loose components of the SAME right-facing adult woman scavenger Mara for a side-view illustrated dungeon game. No assembled figure. All parts upright as worn, perfectly orthographic side view, centered individually, separated with generous clear space, no touching. Fill each cell independently, size will be adjusted in software.
TOP ROW left to right:
1. Head ONLY, in strict profile looking right, short neck, warm brown skin, sharp upturned nose, determined black almond eye, thick expressive eyebrows, dramatic dark espresso windblown bangs and a short high tied ponytail flicking to the left with a gold tie.
2. Torso ONLY, headless armless and legless rust orange travel coat from shoulders to flared upper-thigh hem, chunky ochre scarf collar, dark leather belt and brass clasp, side profile facing right. No pack.
3. One detached upper sleeve ONLY from shoulder to elbow, rust coat, vertical rounded shoulder cap and rounded elbow.
4. One forearm ONLY from elbow at LEFT to clenched gloved fist at RIGHT in horizontal position, orange sleeve, dark leather cuff, ochre glove gripping an imaginary vertical pole; pole absent.
BOTTOM ROW left to right:
1. One isolated upper leg in dark indigo trousers from hip to knee ONLY, vertical with rounded ends, no foot.
2. One isolated lower leg, from round knee to sole, tall dark leather boot with wide cuff and chunky toe pointing right.
3. One chunky olive canvas backpack side view with rolled straw bedroll strapped on top, leather straps, brass buckle.
4. A long straight skinny vertical wooden walking staff, warm golden wood, wrapped grip halfway, small faceted pale blue stone knob in brass fitting on top, fully visible both ends.
Art direction: charismatic angular inked storybook, bold hand-cut geometric silhouettes, economical crisp internal ink strokes, flat opaque colour blocks with only one hard shadow tone per material, restrained weathered details. No heavy exterior outline (added later). Even neutral lighting. Absolutely no cast shadows, no gradients, no backdrop, no text, no labels, no grid lines, no extra objects.
```

## A · Slime, guard, door and crate

Kept [a-objects.png](source/a-objects.png). Attempt 1 of 1. 00:15:52–00:16:21 UTC (29 s). Transparency on. Reference from this trial, a-mara.png.

```text
Generate ONE square 2x2 object atlas on transparent background. The attached image is the visual style reference ONLY. Make FOUR NEW isolated sprites from the same world, arranged in four equal cells. Center each in its quadrant with clear margins all around. No adventurer or puppet parts in this sheet. Side-on cutaway adventure, crisp angular inked storybook illustration with bold flat colour shapes, economical thin internal dark strokes, just one hard shadow tone, restrained chipped details and even neutral light. No heavy exterior outlines, we add those later. No cast shadows, no floor, no gradients, no background, no writing, no cell lines.
TOP LEFT: a low domed living jelly slime monster, vibrant mint turquoise #49c6b0 with deep teal base and one pale mint reflected streak, two large black oval eyes, tiny sly mouth, wide flattened base with three soft bulges. Simple iconic silhouette, width 1.6 times height.
TOP RIGHT: one whole squat lime olive green goblin guard facing LEFT, scowling profile with one big luminous yellow eye, angular hooked nose and long swept pointed ear, small ivory fang. Wearing a belted oxblood red tunic, simple leather boots. Big head, short legs. Gripping a single tall straight vertical pale wooden spear at his left with bright silver triangular steel point above head, butt on same baseline as boots. Full figure including weapon, no helmet.
BOTTOM LEFT: one tall narrow upright rectangular closed wooden dungeon DOOR, entire door face straight on. Three vertical dark oak planks, two chunky horizontal iron strap hinges, small brass ring handle on right. No frame or surrounding wall. Twice as tall as wide.
BOTTOM RIGHT: a single square wood packing CRATE face seen straight on, warm honey oak boards in a chunky plank rim with one diagonal lighter brace and dark nail heads. No perspective, no top or sides visible. Minimal grain, large readable shapes.
```

## A · Wall

Kept [a-wall.png](source/a-wall.png). Attempt 1 of 1. 00:18:53–00:19:10 UTC (17 s). Transparency off. No image input.

```text
Create a square seamless repeating tile texture of the flat back wall of a subterranean stone room, edge to edge, orthographic front elevation. Inked paper-cut storybook style. Restrained dark slate blue-grey #4c5167 broad field with subtle #454a5f shadow shapes. A quiet pattern of large long staggered hand-hewn ashlar blocks, about four blocks across and eight courses high, half-bricks crossing the boundaries. Mostly lost edges with just a few thin, angular dark broken mortar lines #383c4e and occasional chipped corners, sparse short diagonal incisions. Flat opaque colour, one shadow tone, no strong outlines. Quiet, subdued and low-contrast, so foreground characters pop. Perfectly even neutral light. No cast shadow, no gradients, no perspective, no objects or decorations, no cracks running the full height, no plants, no border, no writing. Only the seamless masonry surface, uniformly lit right to the edges.
```

## B · Mara · walk 1, 2, 4 and both idles

Kept [b-mara.png](source/b-mara.png). Attempt 1 of 2. 00:16:44–00:17:17 UTC (33 s). Transparency on. Reference from this trial, a-mara.png.

```text
Make a SIX FRAME animation sheet of one tiny pixel-art scavenger. Landscape canvas, TRANSPARENT BACKGROUND, exactly THREE columns by TWO rows, equal cells, plenty of empty padding. Use the attached cutout sheet only as a character design reference. Assemble the pieces into the same complete full body character in each of six cells. Make very coarse genuine retro pixel art, a 40 pixel tall sprite enlarged with hard square pixels and flat colour clusters. Minimal confident shapes. No gradients, no blur, no texture, no ground or cast shadow, no labels or borders.
Mara: determined adult woman facing RIGHT in strict side profile in ALL frames. Short dark ponytail with gold tie, brown skin, one dark eye, ochre scarf, burnt orange coat with flared hem and belt, navy trousers, dark boots, olive backpack with bedroll, gloved hand holding a slender vertical wooden walking staff in front of her tipped with small ice blue stone. Equal head height, same outfit and same staff in every cell. Bright silhouette, chunky proportions, head about one third of character. Even neutral light.
Animation timing reading across then down:
1 top left: WALK contact, near boot stretched forward RIGHT and far boot behind LEFT, wide split stride.
2 top middle: WALK passing, near leg planted straight beneath body, far bent knee lifted, heel off ground.
3 top right: WALK opposite contact, near boot stretched back LEFT and far leg extended forward RIGHT, wide split stride.
4 bottom left: WALK passing, far leg planted, near knee bent raised and boot tucked up off ground.
5 bottom middle: IDLE both boots planted, standing still, looking ahead.
6 bottom right: IDLE same feet together as 5 but breathing out, head a pixel lower, ponytail slightly lifted.
Absolutely six complete isolated figures all facing right with a staff, aligned feet, same pixel size throughout.
```

## B · Mara · opposite contact (walk 3)

Kept [b-stride.png](source/b-stride.png). Attempt 2 of 2. 00:19:53–00:20:25 UTC (32 s). Transparency on. Reference from this trial, b-mara.png.

```text
Animation correction to this 3 by 2 pixel sprite sheet on transparent background. Preserve all six whole right-facing figures and exact character design and spacing. Top left and top right are currently duplicates. Change ONLY the leg action and arm swing on the TOP RIGHT figure to clearly show the opposite stride, her brighter near leg trailing stretched BEHIND her to the left with heel up and toe down, her shadowed darker far leg forward to right with heel down. Near arm now reaches forward with pole slightly tilted. Leave top left as is with near leg bright and forward. Keep the two passing poses (top middle and bottom left) distinct. Preserve the two idle frames (bottom middle and bottom right), the backpack, scarf, hair, staff and clothing. Precise small chunky pixel clusters, no blur, no glow, no ground, no shadow, no text.
```

## B · Slime, guard, door and crate

Kept [b-objects.png](source/b-objects.png). Attempt 1 of 1. 00:17:55–00:18:35 UTC (40 s). Transparency on. Reference from this trial, a-objects.png.

```text
Translate this four-object reference atlas into very small, coarse, crisp PIXEL ART sprites for a side-view game. One square sheet with exactly FOUR separate sprites at the same positions, centered within an evenly spaced 2 by 2 grid with transparent background. No lettering, frames, floor, shadows, particles, glow, gradients or antialiasing. Big clean blocks of uniform colour, hard stepped contours, few colours, two tones per material, enlarged nearest-neighbour. Even neutral lighting. Keep broad silhouettes and clarity at 1x.
Top left: cute low wide teal jelly slime, about 25 by 15 pixels, two black oval eyes, little smile, one pale mint highlight, dark teal bottom.
Top right: full squat goblin guard facing LEFT, with a very large bright LEAF GREEN head and long pointed ear, a single piercing lemon-yellow eye, one little tusk, dark wine red tunic and sturdy boots. Holds a vertical spear to his left, silver triangular point higher than his head. About 27 pixels wide and 36 pixels high including spear. Keep shaft unbroken.
Bottom left: narrow upright oak door with vertical planks and two grey iron straps, brass handle, 13 by 36 pixels, no frame.
Bottom right: square honey wood crate face with one diagonal plank and dark nails, 19 by 19 pixels.
Fill each quadrant with its own object enlarged. No additional art.
```

## B · Wall

Kept [b-wall.png](source/b-wall.png). Attempt 1 of 1. 00:19:16–00:19:36 UTC (20 s). Transparency off. No image input.

```text
Create a square tileable seamless PIXEL ART texture. Orthographic front view of an entire field of dark slate blue-grey ashlar dungeon wall blocks filling the image to every edge. Low contrast. Coarse 64 x 64 pixel art magnified with nearest neighbour. Eight staggered horizontal courses each eight pixels high, each block about twice as wide as tall, with narrow one-pixel dark mortar #383c4e. Two flat stone colours #4c5167 and #454a5f. Occasional tiny chipped corner, sparse cool highlight clusters. Unobtrusive, crisp big square pixels, very simple flat opaque shapes. Seamlessly repeatable in both directions. Perfectly even neutral light. No border or frame. No vignetting, gradients, lettering, shadows, moss, props or decorations. No perspective. Only the repeating stone wall texture.
```

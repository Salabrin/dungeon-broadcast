# Research: art directions for the face lift (2026-12-28)

Asked for by Gilad in [play note 6](../stages/P1.18/PLAY-1.md): "a face lift so we're not using code drawn sprites and flat shading and lighting", and then: "before continuing on we should settle on some references and generate mocks before doing deeper dives into actual implementation". This note covers the references and the three directions only. It explains intent; nothing here is decided. Lines marked (memory) were not checked against a page.

Mocks: https://claude.ai/artifact/QQ8z4EPZCi7mzHw4ueVfiH (sources in [mocks/art-directions](mocks/art-directions/)). One room drawn three ways from the same layout, with a lantern switch and a far-out strip. They are sketches drawn in code to show a manner of drawing and lighting, not finished art.

## What is wrong today

Shapes have no edge treatment, nothing is lit by anything, and a figure has the same visual weight as furniture. A lit and a dark room differ only by a tint.

## A. Inked storybook

Heavy dark outlines, flat colour with one shadow tone, light in hard-edged pools. Line weight ranks things: figures heaviest, furniture lighter, the wall almost none.

- Darkest Dungeon, its art director: "Hard lines and edges reflect the uncompromising gameplay"; "pooling blacks create the impression of being lost in the dark"; "Like you were playing a (horrific) storybook rather than a videogame" ([80.lv](https://80.lv/articles/red-hook-studios-talks-about-the-creation-of-darkest-dungeon)).
- Oxygen Not Included, a player's analysis (not Klei's): outlines "increase in weight with the density/presence of the object they are outlining"; "Geometry is heavily based upon polygons and sharp corners" ([Klei forum](https://forums.kleientertainment.com/forums/topic/118425-visual-traits-of-the-oxygen-not-included-art-style/)).
- This War of Mine: "we knew that doing it super realistic way was not the option"; "a contrasty message with some form of simplification and a bit of washed colors" (Przemek Marszal, [TechRaptor](https://techraptor.net/content/art-war-mine-interview-11-bit-studios)).

For: an outline survives shrinking; still looks right with no lighting; any zoom, no blur. Against: line weight must match across every asset; soft engine light can fight a hard drawing; the least surprising look.

## B. Lit pixel art

Small sprites on a coarse grid, limited palette, light stepping down in bands from warm to cold.

- Dead Cells: "the background of the levels and the collisions have to contrast as much as possible"; threats get "high levels of saturation, contrast and brightness" ([Game Developer](https://gamedeveloper.com/production/art-design-deep-dive-giving-back-colors-to-cryptic-worlds-in-i-dead-cells-i-)); "a strategy for getting normal mapped sprites which might be one of the most efficient tricks" ([80.lv](https://80.lv/articles/case-study-dead-cells-character-art-pipeline)).
- Dome Keeper: "beautifully crafted pixel art alien planets" ([Godot showcase](https://godotengine.org/showcase/dome-keeper/)).
- Sheltered: a pixel bunker in cutaway ([Steam](https://store.steampowered.com/app/356040/Sheltered); the look is from memory).

For: light looks best here and hides rough art; fastest to make and animate. Against: pixels only look right at whole multiples, so a smooth camera and a whole-floor view shimmer or blur; little room for detail; hard to grow out of.

## C. Soft painted light

No outlines; smooth shading; edges found by light and dark; glow and haze.

- Hollow Knight, Ori (memory). Fallout Shelter's softly shaded rooms (memory for the look). MIO: Memories in Orbit ([Creative Bloq](https://www.creativebloq.com/3d/video-game-design/mio-memories-in-orbits-stunning-hand-drawn-art-direction-explained-by-its-creators)).

For: most atmosphere; makes the most of engine lighting. Against: weakest far out (an unlit enemy is two dots); depends on lighting to look good at all; hardest to keep consistent.

## Is there a standard way

For a cutaway building managed from a distance, an outlined flat-shaded drawing over a dark back wall is the common answer (Oxygen Not Included, Fallout Shelter, This War of Mine; memory for the generalisation). Pixel art is the small-team standard for action seen close up; painted light for mood-led exploration with a near camera. Our camera pulls back to a whole floor.

## Planner's first recommendation (before the trials)

A, with real light laid over it and one thing borrowed from C: a soft warm glow around a lit lamp.

## Can it be made with generative tools and code alone

Gilad, 2026-12-28: "I'm executing all of this with generative elements for now, so let's make sure what ever you suggest can actually be done to a high quality level purely with generative tools and code". The planner's judgment, not tested (no generator was connected):

- A: doable, and code carries most of the quality. Generate flat-coloured parts, then in code snap them to one palette, draw the outer line from the sprite's edge so line weight is identical, light them with a layer, and move figures as jointed parts.
- B: the most push-button (fixed palette, small grid, generated walk and attack frames), but the far-out view problem remains.
- C: not safely doable. Each picture bakes in its own light and brushwork, generated frames flicker, and code cannot repair either.

From the sprite tool's guide (SpriteCook plugin): pixel art up to 256 px and detailed art above; up to ten own images as a style guide and a fixed colour list; a still animated into 2 to 16 frames (pixel) or 2 to 24 (detailed). Proposed proof before the pick is final: the same six things in A and B (Mara as parts, slime, goblin, door, crate, wall texture) put into the mock room.

## D. Painterly low resolution, in the manner of Sword & Sworcery (added after his note)

His words are in [ART.0](../stages/ART.0/NOTE.md). What the planner takes the look to be, from its store screenshots: big quiet painted shapes, no outlines, few muted colours, light as soft steps and shafts, figures tiny, tall and thin, read by silhouette and one warm colour. Its artist: "All of the environments are basically just paintings, 512×512 or 1024×512"; "Then I add a zillion entities – shrubs, tree trunks, objects, particles, twinkles, sky, clouds"; "The visual style is as much an engineering decision as it is an artistic inclination"; earlier work was "painterly colors, sparse patterning & expressive stick figure characters" (Craig Adams, [CDM](https://cdm.link/inside-handheld-game-art-the-art-style-and-making-of-swords-sworcery-superbrothers-pixel-cinema/)).

For: a room is one small painting, which generators do well; limbs one pixel wide can be drawn by code, so only head, body and gear are pictures; small figures in big rooms is the look. Against: little room to show gear on the map; enemy kinds must differ by silhouette and one colour; the camera must zoom in whole steps.

## Figures built from parts

What went wrong in ART.0, and how games avoid it:

- The figure is drawn whole and then cut: "The main breakdown technique shown here is to trace your model"; "all movable parts are broken down into different layers"; "Your character rig should always have a master peg which connects to all of its parts"; "the order of the layers in the Timeline view affects the order in which they are rendered" ([Toon Boom](https://docs.toonboom.com/help/harmony-22/advanced/getting-started/character-building.html)).
- One skeleton serves many characters: skins "allow a skeleton's animations to be reused with different sets of attachments"; "The key to skins is the \"skin placeholder\""; "so a skeleton and all its animations can be reused for characters with different proportions" ([Spine](https://fr.esotericsoftware.com/spine-skins)). A team doing this "adopted a strict naming convention for all slots and attachments" ([Team Peachy](https://team-peachy.itch.io/dark-discard/devlog/909927/overcoming-challenges-in-creating-a-dynamic-2d-character-system-in-spine-unity)).
- Tools that split one generated picture exist and state their limits: "Results vary from run to run: a character can come out clean on one try and with a misassigned limb on the next"; "Limbs that are almost fully hidden behind the body are not filled in" ([Ludo](https://ludo.ai/tools/sprite-to-spine)); "fills occluded regions behind overlapping layers", but "Complex overlapping accessories may need manual cleanup after export" ([Image to Layers](https://www.imagetolayers.com/solutions/rig-ready-character-layers)); a compiler that writes "**only** if every named assertion of its profile passes", while "A pass is a structural fact about the data, not a verdict on how the character looks" ([rig-c](https://rig-c.org/)). None was tried here.

The planner's proposed frame (not decided, to be proven in ART.0b): one skeleton per body type written once in code; generate the figure whole over that skeleton's mannequin, limbs clear of the body; cut by the skeleton's joints with fixed overlapping shapes; reassemble and compare with the original as an automatic pass or fail; draw the outline round the assembled figure, not round each part.

## Decided

Gilad picked A on 2026-12-28 after both trials ([DECISIONS](../DECISIONS.md)). What follows is the planner's plan for carrying it out. It is a proposal until [ART.1](../stages/ART.1/NOTE.md) proves it in the running game.

## Lighting for the inked look

What the engine offers, from Phaser's own note and the skills shipped in `node_modules/phaser/skills/`: "Call setLighting(true) on any game object and it responds to lights in your scene"; "A normal map is a special image you create alongside your sprite art"; the cost, "enabling lighting changes the shader used to render an object, which breaks sprite batching", so "enable lighting only on the objects that actually need it" ([Phaser](https://phaser.io/news/2026/05/phaser-4-dynamic-lighting)). Lighting is "WebGL only". Version 4 also has filters (Glow, Blend, Mask, Blur), tint modes including MULTIPLY and SCREEN, and textures the game can draw into.

Proposed: do not use per-object lighting. Flat art has no surface for a light to catch, a second image per sprite doubles what must be generated, and it is the costly path. Use one light layer instead, as the sketches and both trials did:

- The world is drawn flat and fully bright.
- One texture the size of the view is filled with the dark colour, and each lamp and the hero's sight cut soft-stepped shapes out of it. It is laid over the world with a multiply blend. One extra full-screen draw, whatever the number of sprites.
- A lit lamp adds a small warm glow sprite on top (the one thing borrowed from direction C).
- Sight has three states, from the space rework: seen is the world under the light layer; remembered is the room dressing only, dimmed and greyed, with no figures; unseen is solid rock. Eyes of an unseen-but-heard thing are a later question.
- The outline of a jointed figure is drawn round the assembled figure, by drawing the figure into its own small texture and stamping its silhouette in ink behind it.

Not checked, and for ART.1 to measure: frame time on a phone with the layer on and off; how the layer behaves at the far zoom; whether the silhouette stamp or the engine's Glow filter gives the cleaner line.

## How assets get made and kept

- Made by the builder's built-in image tool, never drawn by hand. Its terms: "you (a) retain your ownership rights in Input and (b) own the Output", with the caution that "output may not be unique and other users may receive similar output" ([OpenAI terms](https://openai.com/policies/row-terms-of-use/)). SpriteCook stays a fallback: its pricing page says commercial use is allowed "on every plan, including Free" ([pricing](https://www.spritecook.ai/pricing)). Bought packs are not planned.
- Every kept picture is recorded in a `SOURCES.md` beside it: tool, date, the full prompt, attempts. No prompt names an existing game, studio or artist.
- Sources are kept; everything the game loads is rebuilt from them by one script, the same way every time: trim, harden the edge, snap to the shared palette, and for figures cut by the frame. Nothing is edited by hand after generation.
- A figure is accepted by two automatic checks (cutting loses nothing; the picture fits the mannequin) and then by eye at the far and the close zoom.
- One skeleton per body type. People first; blobs need none; four-legged and winged things each need their own before any such creature is made.

## Assumptions

- Figures are about a quarter of a room's height in the mocks. The real scale comes from the space rework in the main planning thread.
- The slime and the goblin guard are stand-ins. Nothing is specific to any one book.
- The mock page shows official Steam store screenshots of the named games. They live only in the artifact and the project files, never in this repository, so the copy of the page here shows them as missing.

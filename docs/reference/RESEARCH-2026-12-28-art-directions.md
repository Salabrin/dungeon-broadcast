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

## Planner's recommendation (not decided)

A, with real light laid over it and one thing borrowed from C: a soft warm glow around a lit lamp.

## Can it be made with generative tools and code alone

Gilad, 2026-12-28: "I'm executing all of this with generative elements for now, so let's make sure what ever you suggest can actually be done to a high quality level purely with generative tools and code". The planner's judgment, not tested (no generator was connected):

- A: doable, and code carries most of the quality. Generate flat-coloured parts, then in code snap them to one palette, draw the outer line from the sprite's edge so line weight is identical, light them with a layer, and move figures as jointed parts.
- B: the most push-button (fixed palette, small grid, generated walk and attack frames), but the far-out view problem remains.
- C: not safely doable. Each picture bakes in its own light and brushwork, generated frames flicker, and code cannot repair either.

From the sprite tool's guide (SpriteCook plugin): pixel art up to 256 px and detailed art above; up to ten own images as a style guide and a fixed colour list; a still animated into 2 to 16 frames (pixel) or 2 to 24 (detailed). Proposed proof before the pick is final: the same six things in A and B (Mara as parts, slime, goblin, door, crate, wall texture) put into the mock room.

## First facts on lighting in Phaser 4 (the deeper dive waits for his pick)

From [Phaser's own note](https://phaser.io/news/2026/05/phaser-4-dynamic-lighting): "Call setLighting(true) on any game object and it responds to lights in your scene"; "A normal map is a special image you create alongside your sprite art"; "With self-shadows enabled, the engine simulates shadows cast by the features of your sprite's own texture"; and the cost: "enabling lighting changes the shader used to render an object, which breaks sprite batching", so "enable lighting only on the objects that actually need it". Not yet checked: the number of lights, the cost on a phone, and how light is blocked by walls.

## Assumptions

- Figures are about a quarter of a room's height in the mocks. The real scale comes from the space rework in the main planning thread.
- The slime and the goblin guard are stand-ins. Nothing is specific to any one book.
- The mock page shows official Steam store screenshots of the named games. They live only in the artifact and the project files, never in this repository, so the copy of the page here shows them as missing.

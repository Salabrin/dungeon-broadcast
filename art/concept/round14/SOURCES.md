# The hall as a chamber · source record

Two of four allowed generations. Both are first attempts with the built-in image generation tool. Neither was rejected. No correction calls, image service keys, manual paint, edits to the original sheets or redraw of AF1. The files below are the complete returned PNGs. Each prompt is reproduced in full, with references in order.

## 1 · [Beyond the wall](source/beyond.png)

[af1](../round13/source/af1.png) then [weather](../round11/source/weather.png). SHA-256 `D6A2878EC3CFD42EE322C6DDE3B1594D5BF58332B5C5B90AEACEEDBCCA9A2F58`.

```text
A single landscape 3:2 reference sheet with exactly TWO separate rectangular painted background views, side by side at equal size, divided by a straight seam in the centre of the picture. No frames or margins. These are only the distant backdrops to be glimpsed through small openings of the room in reference one. Reference two defines the hand, architecture and winter sky. Paint in precisely that same spare, confident cut stone illustration manner with broad angular shapes and restrained cool low contrast values. LEFT PANEL, filling the entire left half edge to edge: looking out at a layered winter gorge in pale blue grey daylight. Dark distant pointed mountain ridges seen through soft morning mist low in the view, with one small distant crenellated watchtower rising into the clear, light blue overcast sky. A few tiny flakes. Sky fills over half the image. RIGHT PANEL, filling the right half edge to edge: Looking straight down a long and very dark vaulted stone gallery, like what can be seen behind the bars of reference two, with a succession of dressed grey stone arches receding into cool deep shadow. A tiny hint of indirect cold light on the floor at the far bend. Quiet cool slate colours. Bare worn flagstones. No bars, no door, no glass, no window, no foreground frame of any sort in either view. Absolutely no figures, text, flames, lanterns, emblems or labels. No outside sheet ground. The two separate backgrounds fill the page.
```

Both views. The valley moves behind the original leaded glass. The corridor moves behind the gate and inside the narrow west doorway. No other opening looks through. The two high niches return to the room’s own masonry.

## 2 · [Tops of walks](source/floor.png)

[af1](../round13/source/af1.png) then [timber](../round10/source/timber.png). SHA-256 `95FD32D78B67483DC1E441C6EE4F18445410D333ABCA0CB347FB5441D2D539D8`.

```text
Make a working texture sheet for an illustrated stone hall. Landscape canvas 3:2 filled right out to every edge with exactly two rectangular material samples stacked vertically, split precisely halfway down. Use reference one for the stone and reference two for the timber. Match their hand painted planes of colour, weight of outline, degree of wear, broken bevels and precise broad brush marks. Both surfaces are seen looking straight down at the ground from the ceiling, uniform neutral light. No perspective, visible front faces, sides, extrusions or shadows thrown onto the floor. Top half from edge to edge is a floor paved with three horizontal courses of closely fitted broad, unevenly jointed rectangular flagstones, blue grey slate with occasional tiny worn warm chips, mid light value, about five rectangular flags per course, restrained dark seams, staggered joints. Bottom half from edge to edge is a walking deck of eleven sturdy oak boards going vertically from the centre line to bottom of picture. One continuous piece of wood per plank. Medium honey brown with warm ochre worn edge planes and darker brown long chisel strokes, narrow dark irregular outlined joins between boards. No crosswise seams on the planks, no metal, fasteners, props, lighting effects, black bands, labels, background, border, gutters or gaps. The two materials meet edge to edge at halfway.
```

AG2 only. Crop the two planes, tile the stone, turn the planks across the span and stagger end joints. The horizontal surfaces are foreshortened by the same parallel projection throughout.

## Existing work and trials

[AF1](../round13/source/af1.png) and its [kit](../round13/kit.json) are the reference. [Round 13 provenance](../round13/SOURCES.md) covers the inherited kit. See [assemble.mjs](assemble.mjs) for the full source paths, sheet coordinates, keying and native cut sizes. The shaft and the returns come from the same [vaults](../round10/source/vaults.png). Both near fixtures use [irons](../round10/source/irons.png). The [original window and gate](../round11/source/weather.png) supply the profiles and ironwork. The room reuses the same five occupants and the same prop and fabric cuts.

Discarded script trials used these same files. An early projection drew a moving passage over a beam, let the bridge cover several links and clipped the side doorway to a triangle. The corrected order draws the tops behind the hangers, masks the gallery under the deck and gives the straight door a rectangular cut. Short boards running front to back looked like vertical panelling. The surviving version runs boards along the walk. The first motion export assumed a bare VP8 frame. Chrome supplied an extended envelope, so the writer now locates the image chunk by type. No trial consumed another generation.

## Rebuild

From the repository root with the same Node 24, Chrome and installed project dependencies as round 13. Run in order. Use `CHROME` to specify a different executable if needed. The two generated sheets and the earlier rounds stay in place. Send command logs to `artifacts/`.

```sh
node art/concept/round14/assemble.mjs --loops
node art/concept/round14/world.mjs
node art/concept/round14/checks.mjs
node art/concept/round14/proof.mjs
node art/concept/round14/pick.mjs
npm run docs:check
```

[Report and checks](REPORT.md)

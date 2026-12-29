# ART.C2 · The first real scene

**Yes up close, partly at a distance.** At the entry I can see the depth of the floor in front of the bunk, the landing above the guard and the cold light on the veteran. The little rooms still feel occupied. From far away the high hall and the route underneath it are clear. I can find the veteran because I know where he starts. I would not count on identifying him by his silhouette among the other people.

[Comparison and five details](../../../art/scene1/pick-scene1.png) · [Seven seconds in the entry](../../../art/scene1/loop-s1.webp) · [Decoded frames](../../../art/scene1/checks/decoded.png)

| View | Actual main | Painted, 1440 × 900 | Painted, 2880 × 1800 | Registration | Measurements |
| --- | --- | --- | --- | --- | --- |
| S1 · 30.75 px per step | [Capture](../../../art/scene1/plan/s1.png) | [Close](../../../art/scene1/s1.png) | [Close ×2](../../../art/scene1/s1-2x.png) | [Overlay](../../../art/scene1/checks/overlay-s1.png) | [S1](../../../art/scene1/checks/s1.json) |
| S2 · 10.07 px per step | [Capture](../../../art/scene1/plan/s2.png) | [Far](../../../art/scene1/s2.png) | [Far ×2](../../../art/scene1/s2-2x.png) | [Overlay](../../../art/scene1/checks/overlay-s2.png) | [S2](../../../art/scene1/checks/s2.json) |

Look at S1 at 100% first, then the loop. Try picking the lead in S2 before enlarging the join. The decisions for the director are whether the chamber still reads at both sizes and whether to keep these side doors, framed stone openings and exposed rock. These are proposals for the pictures. No change to the standing rules or the running game.

## Source and camera

Captured from clean main `1b6d711f52f8c43eb6b04c621fedd1992af9dfe8`, footer `1b6d711 (2026-12-29 22:22 UTC)`. Chrome at 1440 × 900, backquote, Proving floor, paused at tick zero. This main already draws every room and actor in that view. It has no proving-floor fog switch. The first camera is untouched. The second uses a wheel zoom against the west bound. [Capture script](../../../art/scene1/capture.mjs) · [Floor, game coordinates, sampled people, SVGs and both screen transforms](../../../art/scene1/plan/floor.json).

The plan includes the whole source floor, including the ledges. The painting stops at the east wall of the hall and its warren. A sliver of that shared wall rises above the hall at the extreme right. The boss room and exit are outside the painting. Main's bar, footer and area labels are only on the captures. Their screen space stays in the composition. The two paintings are views of one assembly. Detail 03 on the sheet uses the close-scale master beyond S1's right edge.

[Room schedule](../../../art/scene1/rooms.mjs) · [Layout and bearings](../../../art/scene1/layout.mjs) · [Source cuts](../../../art/scene1/stock.mjs) · [Paint](../../../art/scene1/paint.mjs) · [Light](../../../art/scene1/light.mjs) · [Camera](../../../art/scene1/camera.mjs)

**Generations used · 0 of 8.** The needed sections could be built from existing paint. The veteran is U1's third view from [u1-v4](../../../art/concept/round6/source/u1-v4.png). The squatters and guards use V1 and V2, the two slimes and three rats use V3-v2. W1 supplies the ring, W2-v3 the bunk, rack, chest and cloth. The remaining stock follows [round 14](../../../art/concept/round14/SOURCES.md), including its crate and ladders. Only the **health flask, cleaver and shield** keep main's SVG stand-ins. The rest of the furnishings are scenery. There are no extra people, pickups or playable routes.

## Where the kit did not fit

| Part | What this floor needs | Choice in the picture |
| --- | --- | --- |
| Side door | 17 passages, each 0.6 wide and 2.2 high | Section through a dark jamb, oak leaf on edge, iron straps, W1 ring, lintel and stone sill. The little glint helps distinguish a door from a post. Main has no door state here. |
| Through floor | Seven climbs through 0.6 of stone, each with a 1.1 opening | Two dressed cheeks, a rear oak rail, dark open throat and iron corners. Rails reach just above the upper walking edge. This follows the specific C2 experiment despite the broader wording of rule 13. All four platform climbs keep the timber intact. |
| Cut solid | Shared walls, courses and a large unlit area above and below | One dark fractured slate mass. A few irregular beds catch more light near the dressed cut and fade into the distance. That connects the grey stone to the surrounding rock without implying a second route. |
| Whole wall | A backing much longer than AG2 | Reflect the same slate field edge to edge at its original block scale. The wall test samples the substrate before relief and light. Some repeats remain visible. |
| Low rooms | 2.7 clear before projection | Hold back 0.493 step for the lifted floor. Smaller panes and cloth, shorter arch runs near ladders and two separate runs in each warren. The entry and both warrens borrow the kit plainly. Neither has its own approved direction. |
| Barracks | Fifteen cells and fixed starting parties | Set out the arches first. Place bunks, stores, laundry, cooking and watch groups by a written occupation per cell. Keep doorways and ladder landings clear of loose props. A guard starts very close to a climb in the east. |
| Hall | 70 steps, two banks of decks, both stair directions, 50 steps of bridge | Eleven equal bays, repeated stock, ceiling chains, two bearings per timber, splices away from feet. Place the barred gate in a full-height bay and clear the bridge over the high pane and recesses. |
| Treads | AG2's tops filled the whole rise | Project a 0.087-step top against 0.493 on a deck, with 13 boards per flight on a raking stringer. Main uses 12 schematic strokes. The endpoints and slope are the reference. |
| Blind ends | Main shortens the walk line by half a body | Continue only the support to the wall. Preserve the marked limit for the centre of the feet. |
| Figures | Rectangular game bodies versus paintings of differing aspect | Keep height, facing, centre and sole. No squeezing. The veteran paints 0.842 × 1.95 inside a 0.85 × 1.95 body. Wider enemies can extend beyond the pink box. A spoon thief reaches about 5 px beyond each side in S1. |
| Loose items | Three small icons have no corresponding approved cut | Retain the flask and cleaver in the first cell and the shield below the hall, including the game's transparent padding. Check their item rectangles. |

## [Seventeen room rules](../ART.C1/ROOM-RULES.md)

| # | S1 · Close | S2 · Far |
| --- | --- | --- |
| 1 · Look | Grey AE2 stone, warm oak, AG2 view. The first bunk and guardroom are closest. | The hall keeps the same materials. Fine painted strokes merge. |
| 2 · Support | The continuous roof, shared floors and visible ladder feet read clearly. | Chains and knees carry the bridge and platforms. The dark chains are easy to miss. |
| 3 · Materials | One slate backing, dressed stone, oak, iron, cloth. No blue timber. | Same stock across the join, even in the lower tunnel. |
| 4 · Occupancy | The first cells read as bunks, stores and mess. | Rooms differ, but the small belongings lose their uses. The middle of the hall feels sparse. |
| 5 · Shadow | Light pools under pendants. Large dark areas surround the entry. | The rock dominates. Roof shadow eats some ironwork. |
| 6 · Repetition | Different groups and uneven lighting. Repeated bunks and door sections are still conspicuous. | The three rows read as a grid. Repeated arches and lamp dots are stronger than the furnishing differences. |
| 7 · Scale | Veteran about 60 px high. A guard is about 49 px. | Veteran about 20 px. A guard is about 16 px. |
| 8 · Depth | Stone returns, darker niches and floor tops separate the planes. | The long hall gives scale. The low rooms flatten. |
| 9 · Colour | Pink coat, red flags, cold panes, amber light. The slimes compete with the lead. | Warm and cold sources separate. The flags mostly disappear. |
| 10 · People | Shared lighting and a dark contour hold. The two flat icons stand out. | Individual roles are hard to tell. I need the starting position to find the lead reliably. |
| 11 · Plan | Entry, west cells and bypass line up with the capture. | Both banks of stairs, the bridge and the warren under the hall line up. |
| 12 · Unity | One light calculation on walls, walks, furniture and figures. | The hall joins without a palette change. Highlights on small props turn to flecks. |
| 13 · Placement | Stone openings are the proposed exception. The sides rise through them. Wall fittings clear the lifted floor. | Unbroken timber under the hall climbs. Gate crown intact. Tread tops separate at enlargement. |
| 14 · Objects | Tables, benches, stewpots and racks stand on their own supports. | Barred gate, blind niches and glazed windows. The side doors look almost like posts. |
| 15 · Proportions | Uniform-scale cuts. Long stock is trimmed and rung spacing shortened between rungs. | Same master with a single reduction. Narrow rails soften. |
| 16 · Order | Each cell has its own equal run before dressing. | 57 arches in 21 runs across 19 spaces, including 11 equal hall bays. |
| 17 · Air | One lift, cast shadows, soft near fixtures, light, motes, cloth, steam and a swinging chain. | The hall has the strongest recession. Glass and dark openings give little sense of a place beyond. S2 is still. |

## What the checks establish

[Audit](../../../art/scene1/audit.mjs) · [Checks](../../../art/scene1/checks.mjs) · [Motion samples](../../../art/scene1/checks/motion-s1.json) · [Decoded positions](../../../art/scene1/checks/decode.json)

- Each projection checks the complete joined model, including off-camera parts. Round 14's socket and plan audit is adapted for two directions, separate flights and hatch throats. Its original placement, wall sampling, bay spacing and picture measurement functions run directly. 850 joints including 168 contacts, 613 rooted parts, 74 walk parts, 837 placement marks, 61 plan lines and 528 solid-union cells per projection. No failed structural or placement marks. All 22 painted stiles reach the landing. Band sampling omits only the actual stone openings. The tests also catch a shifted ladder and a lost bridge bearing.
- Cyan comes from the live view. Gold shows the scene plan. Pink is the game's actor or item rectangle. Gold dots mark centre at head and foot. The maximum of 406 projected samples after rounding to the 2× raster is 0.345 px in S1 and 0.336 px in S2. This is a registration test of the walks, walls, doors, rails and figure anchors. It does not claim that every differently shaped silhouette, rail cap or stair stroke coincides with the old ink.
- 998 stock transfers checked for uniform scale, 19 backing fields checked, 546 shadow offsets recorded. Mean adjacent luminance changes on the master are 11.75 on the front, 5.92 on structure and 2.55 on the wall. The interiors of the openings including bars and leading measure 5.25. This last band breaks strict contrast descent. No deep vista was added.
- Full-frame quiet / busy / black / mirror are 54.7% / 34.1% / 68.6% / 0.441 for S1 and 79.5% / 18.1% / 86.2% / 0.871 for S2. Both miss the single-room detail and darkness ranges. S2 also misses the mirror range. The negative space and horizontal strip of rooms matter to those numbers. The most distracting repetition to my eye is the row of lamps under the barracks.
- The [loop](../../../art/scene1/movie.mjs) is 1200 × 750, 112 decoded frames, 7,000 ms. Camera travel is 2.84 steps end to end, with overscan. All eight 21 × 21 patches stayed identical before camera movement and encoding, the first frame repeated exactly at wrap and no near silhouette touched a protected box. After decoding, the west roof corner followed the pan within 0.56 px. People hold their pose.
- The main build's p119-proving screenshot suite ran with no browser errors. This is an offline scene comparison. It does not test the painting in the game, navigation with the new art or runtime performance.

## Rebuild

Node 24, the repository lockfile and Chrome. Set CHROME if needed. From the repository root, the stored capture is sufficient. To replace it, run `node art/scene1/capture.mjs ../artc2-main` with a clean checkout of the exact main revision and its dependencies at that path. The build stamp includes the capture time.

```sh
node art/scene1/render.mjs
node art/scene1/scenes.mjs --loop
node art/scene1/checks.mjs
node art/scene1/review.mjs --decode
npm run docs:check
```

On Windows, use an LF checkout for the documentation check. CRLF adds 42 bytes to STATUS and 58 to DECISIONS, pushing both unchanged files over their byte caps. The check uses the staged LF tree here. The first command rebuilds the intermediate master, textiles and paint traces. The review sheet uses that master for its hall detail. This is one art-only work commit after the two requested merges. Director review is open.

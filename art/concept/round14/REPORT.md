# The hall as a chamber · ART.C1 round 14

[Comparison with five details at 3×](pick-kit7.png) · [Small preview](checks/preview.png) · [AG1 pan](loop-ag1.webp) · [AG2 pan](loop-ag2.webp) · [Prompts and rebuild](SOURCES.md)

**My choice is AG2.** Look first at the bench, table and cook. They now stand at three distances on one walk. The bunk has floor in front of its ladder and the gate leads away from the front edge. AG1 gives the stone a convincing thickness but the whole group at supper still lines up like figures on a shelf. AG1 keeps the best view of the gate. The director decides which trade to keep.

Compare the [original](../round13/source/af1.png), [AG1](source/ag1.png) and [AG2](source/ag2.png) at 1920 × 960. The loops crop the sides for the camera travel. The rightmost occupant leaves the frame at the left end of the pan. Both loops keep the people still. The [AG1](checks/motion-ag1.png) and [AG2](checks/motion-ag2.png) strips show three frames decoded from each export.

## The standing rules

| [Rule](../../../docs/stages/ART.C1/ROOM-RULES.md) | AG1 · relief and air | AG2 · view from above |
| --- | --- | --- |
| 1 · Look | Same AF1 grey, worn cuts and brown wood. The window loses some of its bright frost. | Same cuts. I like the warm tops beside the old beam edges. |
| 2 · Built to stand | 147 good joints, zero bad. The dark corner brace overlaps a chain near the crop. | 147 good, zero bad. Added links reach the raised ceiling eyes. The walk passes behind the suspension. |
| 3 · Materials | Original wall pixels match. Grey masonry, dressed stone, oak, iron and cloth. | Same five. Slab tops are laid flags, fixed walks and stair tops are oak. |
| 4 · Inhabited | All the possessions remain. The upper wall on the right is very still. Busy share is low. | The strip in front of the bedding and the cooking group helps. Quiet and busy shares are low. |
| 5 · Shadow | Three sources. The pier returns give the strongest improvement. 21.0% black. | Same sources. More reflected light along the floor. 18.3% black. |
| 6 · Repetition | Mirror 0.285. The four matching ribs still show their ancestry. | Mirror 0.251. Repeated dark backs on the stair treads look mechanical. |
| 7 · Scale | Three squatters and two guards at their game sizes. Four wide bays dwarf them. | Same silhouettes and screen scale. No perspective shrink. |
| 8 · Recession | Clear soffits and deep niches. Floors remain edge on. | Floor, deck and stair tops make the wall feel set back. The short side returns are subtle. |
| 9 · Accents | The pennant, bedding and firelight carry the colour. | Same accents. The new orange edge near supper catches the eye too. |
| 10 · People | Crisp, dark outer line in the same light as the pot and wall. | Same five on the front edges. No defocus on bodies. |
| 11 · Game plan | All eight edges agree. [Plan](checks/plan-ag1.png) | All eight agree at the front. [Plan](checks/plan-ag2.png) |
| 12 · One world | Daylight crosses the bedding, both lamps spill into the air. Named planes drop in contrast. [Light](checks/world-ag1.png) | Same treatment reaches the new floor tops. [Light](checks/world-ag2.png) |
| 13 · Placement | 114 good, zero bad. Both ladders clear both landings. [Marks](checks/placement-ag1.png) | 114 good, zero bad. Rails reach the front edge of the continuous tops. [Marks](checks/placement-ag2.png) |
| 14 · Real objects | Snow behind glass, floor behind bars, blind niches. All 28 sole and leg samples meet. [Feet](checks/feet-ag1.png) | The deck hides the gate crown. The table and bench now separate in depth. Worst projected contact error under 0.494 px. [Feet](checks/feet-ag2.png) |
| 15 · Proportions | 150 old cut transforms pass. Returns follow their stone profiles. | Same 150 pass. Horizontal surfaces use one parallel projection. The thirteen short tread tops read tall. |
| 16 · Rhythm | Four equal 6.0175-step bays. All four crowns bear on both ends. | Same order, same spring line lifted with the wall. |
| 17 · Chamber | The hook, shaft and steam help. The decks still read flat. In the finer depth test the first two groups are effectively tied, with relief slightly higher. | Clearest depth. The movement beyond the wall is hard to see through such narrow openings. The foreground hook is soft enough to lose its shape at small size. |

## Construction checks

[AG1 tests](checks/ag1.json) · [AG2 tests](checks/ag2.json) · [Joints 1](checks/joints-ag1.png) · [Joints 2](checks/joints-ag2.png) · [Depth and motion results](checks/proof.json)

- The [kit](kit.json) gives every plane, part type and loose item a depth. The AF1 comparison includes all 101 fitted parts, links, light positions, openings and plan edges, to six decimals. No plan or scale changes. The unlit field matches AF1’s substrate byte for byte. All round 13 structural and craft assertions and their deliberate fault probes ran on both rooms.
- Each has 99 rooted paths, 29 walked pieces, 19 sole contacts and zero joint error in plan pixels. The four rail ends rise 10.00–10.09 px above the walk. No missing core across 6,831 sampled columns. All 204 masonry patches covered. The old detail ranges are diagnostics. [Measurements](checks/measurements.json) below include their misses.
- At 72.1875 px per step, the play line is 0, the wall 2.2, shafts 1.54, plinths 1.48, loose feet 0.62–1.38, the near fittings −1.65, the gallery 5.6 and sky 6.8. The wall relief rides as one assembly. Each fixed wall fitting rises with its carrier. An opening has a front rim and a deeper back. The west doorway cuts the side wall and keeps its front sill.
- AG2 raises the rear edge by 2.2 × 0.224 × 72.1875, rounded once to 36 px. All 25 top strips meet the front line, including 13 treads. The leg and stack comparisons in the inherited tests run in plan space. The additional screen check subtracts the projected depth of each sole, including the common depth of stacked things. Five body samples have zero lift. The ladder and stair plan checks need no exception.
- [AG1 projections](checks/depth-ag1.json) and [AG2 projections](checks/depth-ag2.json) record 235 caster and receiver combinations each. The script recomputes the nearest of the three sources in 3D, projects away from it at slope 0.28 times the separation and subtracts the view rise across that gap. Softness is 0.067 times the separation. The receiver masks select the field, pier or plinth. These are approximate silhouette shadows. Cloth shadows stay at the resting pose and small returns use shaded edge stock.

| View | Quiet 10–35% | Busy 40–65% | Black 10–25% | Mirror ≤0.6 |
| --- | ---: | ---: | ---: | ---: |
| [AF1 reference](../round13/checks/measurements.json) | 4.0% | 36.0% | 19.9% | 0.234 |
| AG1 | 11.0% | 37.3% | 21.0% | 0.285 |
| AG2 | 8.0% | 38.0% | 18.3% | 0.251 |

## Contrast and motion

Mean absolute adjacent luminance difference, in levels out of 255, one pixel inside visible plane boundaries. The last column measures the same distant samples after the glass, bars, reveals and air have been composited. Both sequences fall across the kit planes. The snowy opening is a light source and remains brighter in absolute terms than the surrounding masonry.

| View | Front | Structure | Wall | Far behind fittings | Far in finished picture |
| --- | ---: | ---: | ---: | ---: | ---: |
| AG1 | 12.39 | 5.74 | 2.06 | 0.64 | 1.34 |
| AG2 | 12.37 | 5.92 | 2.15 | 0.64 | 1.32 |

The extra test groups pixels by distance across materials. From zero through raised work, the wall and the isolated distance, AG1 reads 6.673 / 6.678 / 1.211 / 0.687. AG2 reads 6.699 / 6.070 / 1.281 / 0.686. **AG1 misses strict descent by 0.005** at the first transition. Counting the fittings over those distant samples brings the last values to 1.698 in both pictures, higher than the bare wall group. The two tests answer different questions because the front plane also holds detailed furniture behind the people and the wall plane includes relief.

[AG1 frame checks](checks/motion-ag1.json) · [AG2 frame checks](checks/motion-ag2.json)

Each 1200 × 674 WebP decodes to 112 frames in 7,000 ms. The camera travels 2.84 steps end to end. Only the two near fixtures and the views through the openings slide against the room. The near fixtures travel with their mounts. Both loops returned to the identical encoded first frame at phase one. Before the camera crop, eight fixed 21 × 21 patches showed zero changed bytes across the run. Near alpha touched none of 23 protected rectangles in any frame. Motion is confined to camera travel, parallax, glow, dust, steam, loose fabric below its fastenings and the hook chain. WebP compression can soften thin edges.

## Reuse and limits

Depth, light offsets and repeat lengths are in steps. Add bays before fitting objects, repeat and clip boards and flags along each run, attach the last return to the end coordinate, and translate each new storey by 3.3 steps. The two floor edges stay parallel at every width. Lamp pools end at the next walk below each source. The projection probes cover every integer width from 11 to 90 at seven storey counts, 560 cases. Their equations use the same translation at every storey. Only the actual AF1 crop was furnished and rendered. Other plans need their own clear mounting positions and camera bounds. This is a concept comparison with no runtime or barracks changes.

# ART.C1 • Round 12 review

[Pick sheet](pick-kit4.png) · [Smaller preview](checks/preview.png) · [AE1](source/ae1.png) · [AE1-B](source/ae1-b.png) · [AE2](source/ae2.png) · [Sources and both prompts](SOURCES.md)

**I would choose AE1.** The grey lets the window own the cold light. Look at the bunk against the pier, then at the two figures under the lamp. The wood stays brown in both places. In AE1-B the whole upper bay turns blue and the bunk looks pasted on again. The two halls use identical positions, drawings, contact shadows and lights. The script checks that layout, source transforms and receiver maps match. Only the common stone pigment changes.

I compared all three with the [stone hall](../round4/source/m3-v3.png) and the [two](../round6/source/w1.png) [prop sheets](../round6/source/w2-v3.png). The big blocks and nearly parallel courses are more conspicuous than the soft painted wall in the reference. The long empty stretch over the stairs makes this plain. In the barracks the paired arches and door returns feel particularly regular. The lamp overlaps the outline of the arch behind it. The little window competes with the head of the figure below. Those are the main remaining visual faults.

Two built-in generations made the single slate field and three oak ladders. The existing furniture supplies the wood. The same five entries in [kit.json](kit.json) cover each room. Slate is used rough on the wall and lighter on the dressed work. The remaining materials are oak, iron and cloth. Each hanging or standing object keeps its purpose. The narrow barred gate stays centred in the last bay, clear of the stair.

## Rules against pictures

The entries below distinguish observations from measurements. The [standing rules](../../../docs/stages/ART.C1/ROOM-RULES.md) give the full wording.

| Rule | AE1 · grey hall | AE1-B · blue hall | AE2 · grey barracks |
| --- | --- | --- | --- |
| 1 · Look | Closest to the stone hall. Mortar more prominent. | Blue comparison. Pier colour dominates the oak. | Grey and natural bunks fit. Large courses still show. |
| 2 · Support | 143 contacts and joints. All 29 walk parts carried. Stair ends on the slab. | Same supports. No double pier or split fixing. | 103 contacts and joints. Four walk parts carried. All mounts on one surface. |
| 3 · Materials | 98 parts and 144 draws on list. One slate field. | Same 242 checks. Stone alone changes colour. | 76 parts and 103 draws on list. Same field across both storeys. |
| 4 · Lived in | Meal, stores and watch read. The stair bay feels spare. | Same activity. Blue competes with the small figures. | Sleep, storage, watch and supper read as separate uses. |
| 5 · Shadow | Three sources. Deepest under the walks. 20.2% black. | Same lights. 20.3% black. | Dark at the door returns. Lamp pool reads. 24.0% black. |
| 6 · Repetition | Partial. Similar ladder spacing and long courses. Mirror 0.220. | Partial. Cool bevels make the repetition clearer. 0.218. | Partial. Related arch crowns and repeated door cuts. 0.357. |
| 7 · Scale | Five occupants at simulation heights. | Same five at the same scale. | Six occupants at simulation heights. |
| 8 · Depth | Engaged ribs and blind recesses. Gate sits behind the stair foot. | Stronger separation, flatter stretch over stairs. | Glazed and shuttered openings, doors and recessed stone. Shallow repeated arch profile. |
| 9 · Accents | Red pennant, bedding and amber table light. | Same accents. Window loses contrast with the bay. | Laundry, bedding, pennant and the kettle by the shutters. |
| 10 · People | Strong dark edges. The cook group gets quite orange. | Same outlines. Upper watch stands out more sharply. | Light on armour and faces. One head crowds the high window. |
| 11 · Plan | 8/8. Both climbs and stair in place. | 8/8 on the same cut. | 11/11 including two filled hatch positions. Ladder extends to the upper walk. |
| 12 · One world | Best of the three. Oak fittings and stone furniture share lamp and shade. Foreground line remains stronger. | Partial. Same shared light, but warm objects separate from blue walls. | Wall, bench and table take the same warmth. Bunk remains more detailed than wall. |
| 13 · Placement | 113 checks. Four wooden tips above two continuous landings. | Same positions and tip heights. Gate and bay share an axis. | 98 checks. Both tips above the slab. No lid, throat or hook. |
| 14 · Objects | Three typed openings. 23 furniture contacts and five bodies on their lines. | Same clear views, bench and table side by side. | Six typed openings. Weather behind shutters. 24 furniture contacts and six bodies on their lines. |
| 15 · Proportions | 144 uniform draws. Only the spacing between rungs changed. | Same 144 transforms. | 103 uniform draws. The long ladder uses the third drawing. |

## Measured evidence

All counts in the first table are successful checks. No failures in these categories. [AE1 data](checks/ae1.json) · [AE1-B data](checks/ae1-b.json) · [AE2 data](checks/ae2.json)

| Test | AE1 | AE1-B | AE2 |
| --- | ---: | ---: | ---: |
| Structural joints + sole contacts | 124 + 19 | 124 + 19 | 82 + 21 |
| Rooted parts / supported walks | 96 / 29 | 96 / 29 | 71 / 4 |
| Plan / placement | 8 / 113 | 8 / 113 | 11 / 98 |
| Stretch / single surface | 144 / 19 | 144 / 19 | 103 / 12 |
| Ladder gap / loose part checks | 2 / 29 | 2 / 29 | 1 / 4 |
| Centred bays / suitable views / clear openings | 3 / 3 / 3 | 3 / 3 / 3 | 6 / 6 / 6 |
| Material names, parts plus transfers | 242 | 242 | 179 |
| Single-material runs including roof and stair where present | 6 | 6 | 3 |
| Continuous bands / core columns sampled | 13 / 6,831 | 13 / 6,831 | 3 / 6,291 |
| Wooden sides / height above walk in pixels | 4 / 10.00–10.09 | 4 / 10.00–10.09 | 2 / 15.53 |
| Largest projected pin error in pixels | 3.25 | 3.25 | 1.51 |
| Exposed wall patches / maximum deviation from median | 189 / 0.0445 | 189 / 0.0440 | 80 / 0.0376 |
| Longest horizontal / vertical field change in steps | 0.388 / 0.069 | 0.208 / 0.069 | 0.113 / 0.045 |

The nominal sockets and sampled prop soles meet their lines to the recorded precision. Pin error separately measures the offset of the drawing's nail centres from the design sockets. The [hall](checks/tops-ae1.png) and [barracks](checks/tops-ae2.png) scans use the first actual wood pixels on each isolated stile and check the painted column down to the foot. No missing band columns. Both former openings, including the one in the lower margin, are filled only in the picture. The barracks climb keeps x = 6 and rises 3.3 steps to the walk instead of stopping at the underside. Sight and movement through that floor remain simulation questions.

The [wall test](wall.mjs) uses 0.42-step squares spaced 0.58 steps apart away from fittings. I used 0.11 as a review threshold for absolute departure in normalised luminance. On the entire bare substrate, including covered areas, it flags a sustained jump above 0.105 across adjacent strips for longer than two steps. Thin mortar lines are stone edges. This detects changes of field and cannot judge whether the coursing looks mechanical. See the [grey](checks/even-ae1.png), [blue](checks/even-ae1-b.png) and [barracks](checks/even-ae2.png) samples.

| Detail window | Quiet 10–35% | Busy 40–65% | Black 10–25% | Mirror ≤ 0.60 | Outside |
| --- | ---: | ---: | ---: | ---: | --- |
| AE1 | 3.3% | 37.0% | 20.2% | 0.220 | Quiet and busy low |
| AE1-B | 3.7% | 36.7% | 20.3% | 0.218 | Quiet and busy low |
| AE2 | 6.0% | 51.0% | 24.0% | 0.357 | Quiet low |

The two hall misses can coexist. Much of the masonry lies between the two detail thresholds. I left the measured result in place. [Measurements](checks/measurements.json) and before/after plane comparisons for [AE1](checks/world-ae1.png), [AE1-B](checks/world-ae1-b.png) and [AE2](checks/world-ae2.png) include the effects of the shared light. The plane reports show brightness, warm share, local detail and line share. Line share counts neighbouring pixels within a plane with a luminance difference above 0.12. No colour quotas. In AE1 the lit wall and foreground have about 1.1% and 13.2% such pairs. The difference in line density is still visible.

## Rebuild

From the repository root with Node 24, the existing dependencies and Chrome, run these scripts in order. Set `CHROME` if the executable is elsewhere.

```sh
node art/concept/round12/assemble.mjs
node art/concept/round12/world.mjs
node art/concept/round12/checks.mjs
node art/concept/round12/pick.mjs
```

The checks include deliberately displaced and missing supports, an invalid material, a missing floor column, a shortened stile and a shifted ladder. A continuous receiving edge originally allowed lateral displacement. The graph now tests each pin against its named landing position. I inspected the finished board and the source rooms. A second build matched all 84 PNG and JSON files byte for byte on this machine. The documentation check passed. This is concept evidence only.

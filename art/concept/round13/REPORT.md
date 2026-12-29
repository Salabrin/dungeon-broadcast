# ART.C1 • Round 13 · The clan hall

[Pick sheet with 3× spring details](pick-kit5.png) · [Preview](checks/preview.png) · [AF1 at full size](source/af1.png) · [AF2 at full size](source/af2.png) · [AE1 comparison](../round12/source/ae1.png) · [Sources and prompts](SOURCES.md)

**I would pick AF1.** Four broad bays leave enough room to see the window, the watch and the hanging walk as separate shapes. The six-bay version has a stronger beat across the roof, and the bunk fits neatly inside one bay. Look at the right-hand guard group, though. In AF2 the helmet nearly touches the inner curve and the chain hems in the other figure. The six crowns also come very close to the ceiling.

In AF1 the long runs of identical edge chips are visible at full size, and the pier behind the open middle of the bunk shows between the blankets. It clears the wooden uprights. In both pictures the smaller gate has less presence than the old gate, and the last niche can look like a high dark opening at reduced size. These are concept choices for the director.

## Setting out and clashes

[Kit](kit.json) · [Order](order.mjs) · [Layout](layout.mjs) · [Trial measurements](checks/study.json)

The hall is 25 steps wide in this cut. The end setbacks of 0.52 and 0.41 leave 24.07 between pier centres. The script divides that distance first, builds the piers and ribs, then fits the window, gate, niches and other items. A width is the interval between adjacent pier centres. Both runs name the order `equal`.

| Bays | Width in steps | What happens against the existing plan and old fittings | Decision |
| ---: | ---: | --- | --- |
| 4 | 6.0175 | The 6.5375 pier catches a bunk upright and the 12.555 pier clips the upper niche. Both ladders and all five chain positions clear the new shafts. The last axis at 21.5813 lies on the stair. | **AF1**. Fewest conflicts. Shift the bunk and centre the niches on the new bays. |
| 5 | 4.8140 | The 10.148 pier lands inside the fixed ladder at 10 and nearly lines up under the chain at 10. The old pennant, laundry and lower niche also clash. A door-height gate on the final axis would start at 21.578, inside the stair. | Reject. Moving furniture cannot clear a fixed ladder. |
| 6 | 4.0117 | The 4.5317 and 8.5433 piers catch the old bracket seats on both decks. The old window, pennant, wash, bunk upright and both niches also need refitting. The last axis is 22.5842. Even the small gate starts at 21.9792, just inside the stair toe at 22. | **AF2**. Feasible with revised timber cuts and fixture positions. |

The five chains still hang at 10, 14.47, 19.69, 23.12 and 25. They pass in front of the arcade and attach to the ceiling above. Both options keep the plan, deck ends, stair, ladder positions and heights, hanging walk and chains. Two internal timber splices and their brackets move from 4.35 and 8.47 to 4.08 and 8.04 on both decks. Each bracket now has an uninterrupted wall seat. The same supports, occupants, furnishings and two warm lights serve both halls.

The high window occupies bay one with its daylight centred on the glass. The barred gate is 1.21 by 2.20 on the ground floor in bay two. The last two bays each get one blind niche. The four axes in each picture are marked on [AF1](checks/axes-af1.png) and [AF2](checks/axes-af2.png). Both halls use the same 0.59-step piers, caps and plinths. I raised their common spring line from 8.68 to 9.24 above the floor and moved the guards together along the same walk to give the heads more space.

## Rule 16 regression

The limit is 2% from shortest to longest, measured as longest divided by shortest minus one. The script checks the built pier centres, both ends of each painted band, the order and the nominal marks. Each arch uses one drawing at one uniform scale throughout its run.

- [AE1 fails](checks/rhythm-ae1.png). The saved pier positions give 6.23, 15.08 and 2.76 steps, a spread of 446.38%. The explicit old-hall test exited 1 as expected.
- [AF1](checks/rhythm-af1.png) and [AF2](checks/rhythm-af2.png) each have 0% spread. All eight and twelve painted arch ends respectively land on their half caps. The contact check samples 16 points on each bearing.
- [AE2 reference](../round12/source/ae2.png) has single runs of 3.42, 4.30 and 5.24 steps, plus the 4.77 and 5.09 pair. That pair differs by 6.71% and would miss this new equal-bay test. Only its existing data and picture were read. No rebuild or changes.

## Sixteen room rules

[Full wording](../../../docs/stages/ART.C1/ROOM-RULES.md) · [AF1 evidence](checks/af1.json) · [AF2 evidence](checks/af2.json)

| Rule | AF1 · four | AF2 · six |
| --- | --- | --- |
| 1 · Look | Grey hall, broad crowns close to the shallow barracks arches. | Same stone and hand. Rounder crowns. |
| 2 · Support | 147 good joints including 19 contacts, zero bad. 99 rooted parts and 29 supported walk parts. | 155 good including 19 contacts, zero bad. 105 rooted parts and 29 supported walk parts. |
| 3 · Materials | 252 material checks. Bare masonry identical to AE1. | 272 material checks. Same masonry, grey recipe and oak. |
| 4 · Lived in | Watch, supper and stores read separately. Both detail shares low. | More subdivision around the same groups. Both shares low. |
| 5 · Shadow | Window and two warm pools. 19.9% black. | Same lights follow the same fittings. 20.2% black. |
| 6 · Repetition | 0.234 mirror. Repeated chips visible on the four arches. | 0.182 mirror. Repeated crowns more obvious. Equal spacing is intentional under rule 16. |
| 7 · Scale | Five occupants at simulation heights. | Same five at identical size and positions. |
| 8 · Depth | Open space behind chains. Two ribs share each interior cap. | Stronger vertical divisions. Crowns close to the roof. |
| 9 · Accents | Red pennant, bed stripes, warm table and cold glass. | Same accents. The window occupies more of its bay. |
| 10 · People | Dark outlines. The upper figures read against the wall. | Same lighting. Helmet tangent at the last arch. |
| 11 · Plan | 8/8 edges. All fixed items match AE1. | 8/8 edges. Same floor cut and walk. |
| 12 · One world | Shared lamp field. Foreground outlines remain bolder. | Same field and materials. The extra shafts catch the lamp light. |
| 13 · Placement | 114 passes. Four ladder tips above continuous oak. No doubled upright. | 116 passes. Same tips and bands. Bunk wholly inside the second bay. |
| 14 · Real objects | Three typed openings with clear views. 23 furniture contacts and five bodies on their lines. | Same counts. Gate fits the lower bay, clear of the stair. |
| 15 · Proportion | 151 uniform draws. Four copies of the wide cut. | 165 uniform draws. Six copies of the rounder cut. |
| 16 · Rhythm | Four equal widths. Four centred features. | Six equal widths. Four centred features. |

## Checks and limits

| Picture | Quiet 10–35% | Busy 40–65% | Black 10–25% | Mirror ≤ 0.60 |
| --- | ---: | ---: | ---: | ---: |
| AE1, prior measurements | 3.3% | 37.0% | 20.2% | 0.220 |
| AF1 | 4.0% | 36.0% | 19.9% | 0.234 |
| AF2 | 3.3% | 37.3% | 20.2% | 0.182 |

Both new pictures fall below the quiet and busy ranges. The brief keeps the original wall and richness. The wall image before fittings matches AE1 byte for byte. There was no adjustment for the numbers.

All other Round 12 checks passed. Per hall there were 19 single-surface checks, two ladder landings, 29 support checks, three checks each for bay centring, opening contents and crossings, six single-material runs and 13 intact bands. No missing core columns out of 6,831. The four wooden tips stand 10.00–10.09 px above their walks. The longest measured field change is 0.388 steps. Maximum patch departure is 0.0394 over 204 patches in AF1 and 0.0445 over 166 in AF2.

[AF1 light comparison](checks/world-af1.png) · [AF2 light comparison](checks/world-af2.png) · [AF1 joints](checks/joints-af1.png) · [AF2 joints](checks/joints-af2.png) · [AF1 upright clearance](checks/uprights-af1.png) · [AF2 upright clearance](checks/uprights-af2.png)

**Two generations used.** The first sheet supplied AF2. The spare replaced its too-flat broad cut for AF1. [Both attempts and prompts](SOURCES.md) are recorded. I inspected both rooms, the pick sheet, enlarged joints and the reference. The checks establish static concept geometry only.

## Reproduction

From the repository root, use Node 24 and the existing Chrome setup. Run the following in order. Set `CHROME` if needed.

```sh
node art/concept/round13/study.mjs
node art/concept/round13/assemble.mjs
node art/concept/round13/world.mjs
node art/concept/round13/checks.mjs
node art/concept/round13/pick.mjs
```

For the separate expected failure, run `node art/concept/round13/study.mjs --test-ae1`. A second full build reproduced all 68 PNG and JSON files byte for byte here. The documentation check passed.

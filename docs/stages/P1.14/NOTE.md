# P1.14: A budget for the floor, tables for what turns up

Fun question: when every floor is worth about the same whatever its size, does a small floor feel crowded and a large one thin, or fair both ways? And can the director change what a floor is worth and what turns up on it from the workbench, and feel it in the next run?

Builder: Codex. Branch `stage/p1.14-budgets-and-tables`, cut from the tip of `stage/p1.13-room-types`. His words: enemies and finds by "A budget for the whole floor" (2026-12-12); "create a common_equipment_floor1 and use it across multiple floors, then create variants and save them as their own types", an Add that "opens an add menu to select equipment with filters", "a loot table for enemies so they can drop items" (2026-12-13); his two picks of 2026-12-13, "Repeats allowed, by weight" and enemies drop "From the floor's budget, per group". Background: the [plan](../../reference/PLAN-2026-12-13-workbench.md) (fourth pass, rule 3), the [P1.13 review](../P1.13/REVIEW.md), the fifth mock in `docs/reference/mocks/dev-workbench-5/` for the look of budgets and tables (its rules are a sketch; this note decides).

**This stage changes play.** The census and the automated players will move; say by how much and why. It is the first half of "what is in a room": how many and which. Where a thing stands inside a room, what a container holds and editing on the room map are the next stage.

Two parts with a gate. **Commit part one by itself, with its results written below, before starting part two.** If part one cannot hold its checks, stop there and report.

## Today, checked against the code (`src/sim/fill.ts`)

Each ordinary room rolls for itself: 76 in 100 an enemy group, 12 a find, 12 supplies (away from the start), with a bonus find at 1 in 2 and a bonus crate at 1 in 5 beside a group. Sealed rooms hold one find a tier up and 2 crates; store rooms 2 crates; three named pieces (cleaver, pot, vest) land within three rooms of the start; no piece is placed twice. So a floor's worth swings with its size. On seeds 1 to 200: 10 to 23 groups (14.9), 7 to 19 pieces (13.6), 8 to 28 crates (16.1), 288 to 906 experience. A find in a room with a group is already dropped by that group when its last member falls.

## Part one: the rules

1. **Budgets on the floor type**, each a from and a to, drawn once a floor from the seed: **enemy groups**, **finds** (pieces of equipment), **supplies** (crates). Plus one share: **carried by enemies**. First values: groups 13 to 16, finds 13 to 15, carried 3 in 4, supplies 14 to 18. They replace the room's own roll, the bonus find and the bonus crate.
2. **Tables in the catalog** (a new catalog version; versions 1 and 2 still load): **loot tables** (equipment with a weight each) and **enemy tables** (enemies with a weight each), each with an id that never changes and a name. A floor type names one of each. An enemy may name a loot table for what it drops; without one it uses the floor's. The game's own: one loot table with today's twenty ordinary pieces at weight 1, one enemy table with today's eight enemies at weight 1 (names are stand-ins).
3. **The deal**, in this order, from the seed alone:
   - As today: the gatekeeper; each sealed room's find (a tier up) and 2 crates; each store room's crates.
   - **Groups.** That many rooms, picked evenly from the rooms that can hold a group (every room but the start room, the gate hall, shafts, sealed rooms and store rooms), one group a room. Which enemy: the floor's enemy table by weight, among the enemies whose levels cover the room's (the gate of today). Group size as today.
   - **Finds.** The floor type's "always near the start" pieces (first value: cleaver, pot, vest, placed as today) and the sealed rooms' pieces count toward the budget. Of the rest, the carried share (rounded) goes one each to groups that carry nothing yet, picked evenly; the others lie one each in rooms that hold no group and no find, picked evenly. What one side cannot place goes to the other. A find in a room with a group is carried by that group, as today, and a group carries at most one from the budget.
   - **Which piece.** The tier comes from the room's level exactly as today. Within that tier the table's weights choose, and **a piece may turn up again** (his pick). A carried find uses the enemy's own loot table if it names one. If the table has no piece of that tier: the nearest tier below, then above. An empty table gives nothing and is reported.
   - **Supplies.** The store and sealed rooms' crates count toward the budget. The rest go one at a time to rooms that can hold a group, picked evenly, at most 2 a room.
   - Unchanged: the pickaxe, draughts lying and hidden, the pouch, clutter and the number of containers, what a search turns up, doors, patrols, levels.
4. **A floor that cannot place its budget is kept**, never built again for that. The generator returns, for each budget, how many were asked and placed and what ran out (rooms that can hold a group; groups and free rooms for finds; room for crates).
5. **The save.** The normal save's version moves; an older save is replaced with a fresh floor as before. A game keeps the catalog and the budgets it was created with.

### The planner's trial (a throwaway patch on `7a272ea`, seeds 1 to 200 and `npm run bot 30`)

| | today | trial |
| --- | --- | --- |
| Groups a floor | 14.9 (10 to 23) | 14.5 (13 to 16) |
| Share of rooms that can hold a group and do: 21 to 23 rooms / 24 to 27 / 28 and more | 80% / 76% / 80% | 90% / 78% / 65% |
| Experience (census) | 482 (288 to 906) | 478 (354 to 708) |
| Pieces a floor | 13.6 (7 to 19) | 14.0 (13 to 15): 8.8 carried, 2.8 lying, 2.4 sealed |
| Second copies of a piece | none | 3.7 a floor, at least one on every floor |
| Crates | 16.1 (8 to 28) | 15.9 (14 to 18) |
| Floors short | | 1 of 200, by one group |
| careful, hands, tool, bold | 30 of 30 | 30 of 30 (careful 0.1 knock-outs a floor) |
| rush | 9 of 30 | 9 of 30 |
| builder | 30 of 30 | 29 of 30 (seed 6: 21 rooms, 14 groups, not finished) |

The trial dealt finds evenly over rooms; "3 in 4 carried" is set to match what that gave. Expect numbers near these, not these.

## Part two: the workbench

One finished step at a time, in this order; if time or risk runs out, stop after a finished step, keep the unfinished one off the screen and say so.

6. **Budgets on the floor type.** A "Budgets" section replaces "Room starts with", "Bonus find", "Bonus supplies" and "Group enemy": three from-and-to controls with two thumbs, each beside what 200 seeds gave (placed on average, smallest and largest, floors that fell short); "Carried by enemies" beside pieces carried, lying, sealed and near the start a floor; "Loot table" and "Enemy table" as pickers that also open the table; "Always near the start", a short list of pieces with remove and the add menu of item 7.
7. **Loot tables**, a saved type like the others: a Browser tab with a table (name, pieces, tiers covered, used by) and a sheet on the usual frame (Viewing, Editing "… · shared by every floor type", Save, Save as new, Throw away edits, undo). A row is a piece: icon, game name, slot, tier, a weight control, and its share within its tier. **"+ Add equipment…" opens an add menu**: search, filters by slot and by tier, several picked at once, pieces already in the table shown as such. "Used by" lists floor types and enemies, pressable. "Where it turns up" from 200 seeds. Make (a copy), rename, delete with what depends on it and a replacement, as for room types; the last loot table cannot be deleted.
8. **Enemy tables**, on the same form: portrait, game name, levels, weight, share at a level he picks; add menu with search; used by floor types.
9. **The enemy's sheet** gets "Drops": the floor's loot table, or one picked; with the rule in words (a group carries at most one find, taken from the floor's finds).
10. **Seen where it lands.** "This room" says what lies there and what its group carries; the Finds view and the room map tell carried from lying by icon, not colour; the outline's counts read placed of asked ("14 of 15 finds").
11. **Census and `npm run floors`**: asked and placed for each budget, floors short by cause, pieces carried, lying, sealed and near the start, second copies.
12. **Problems** in the status button, each naming its true cause and how many of 200 seeds: a budget that falls short ("16 groups asked; 14 rooms can hold one on 3 floors"); a table in use that is empty; a loot table with no piece for a tier the floor reaches, and what it falls back to; an enemy table with no enemy for a level the floor reaches; a table nothing uses.
13. **Old stores and old text.** A floor type's own enemy weights become its own enemy table ("Old words · enemies") unless they equal the game's. Values of the rolls that are gone are listed as "no longer applies" with the old value. Copy changes carries budgets and tables; Paste and `--set` read them and every older text. Nothing is dropped silently.

## Also, from the P1.13 review

14. A copied room type takes its source's weight, "at least" and "at most" on the floor type on show.
15. "Anywhere", not "Any end", for a room type that may stand anywhere.
16. One new neighbour rule counts as one unsaved thing.
17. "Never beside" is a switch or a word, not a number box holding 0.
18. The two timing-sensitive checks (the careful player's 5 second limit in `tests/sim.test.ts`, the crate flight in `tools/shot-gift-awards.mjs`) measure game steps or get a limit that holds on a busy machine. Do not loosen what they prove.

(Things floating above the floor line on the room map wait for the next stage, which rebuilds that map.)

## Out of scope

A room type's layout: spots, which container holds what, hidden things, a room type's or a container's own table, placing or editing on the room map. Searching and what it turns up. Budgets for draughts, the pickaxe or the pouch. Danger points for enemies. More than one group in a room. A dungeon of several floors. New art. Any new dependency.

## Checks

- **The deal:** tests that on seeds 1 to 200 each budget is placed exactly as drawn or reported short with its cause; one group a room; a group carries at most one budget find; carried and lying follow the share; a table's weight of 0 keeps a piece out; an enemy's own table is used for what it carries; the tier rule and its fallbacks; an empty table; the same seed gives the same floor twice.
- **Extremes build:** every budget at 0; groups at more than the rooms can hold; finds at 40; a loot table of one piece; an enemy table of one enemy.
- **Play:** `npm run bot 30` for every automated player, before and after, in the note. Careful, hands, tool and bold finish 30 of 30; rush finishes fewer than half. If the builder player or any other loses a floor, say which seed and why; do not tune a number to hide it.
- **Census before and after** in the note, with the lines of the table above.
- **Drops:** a tuned run where one enemy has its own loot table: defeat its group, the piece is from that table; reload keeps it.
- **Old values (item 13):** a P1.13 store with a floor type's own enemy weights gives the same enemy shares as before on 200 seeds; the gone rolls are listed.
- **Live values:** every control of items 6 to 9 changes something measurable on 200 seeds.
- Flag-off build has none of the workbench; the normal save is byte for byte the same around a tuned run.
- `npm run build`, the full `npm run shot`, then captures by real clicks at 1440 by 900, 1280 by 720 and 820 by 700: the Budgets section at rest and with a draft, a shortfall with its cause, a loot table's sheet, the add menu with a filter on, an enemy table, an enemy's Drops, a room whose group carries a piece, the Finds view, a delete with dependents.
- A warning or a console error is a defect.

## Assumed by the planner (say if any is wrong)

1. **The finds budget counts everything placed at the start**: the three pieces near the start and the sealed rooms' pieces included.
2. **The room's level still picks the tier**; a loot table weighs the pieces inside a tier.
3. **Second copies will be common** under "Repeats allowed, by weight": about 4 of 14 pieces in the trial. Twins combine in the pack.
4. **3 in 4 of the free finds are carried by groups**; the rest lie in rooms without one. The share is the planner's number, set to match today.
5. **Supplies get a budget too**, store and sealed rooms' crates included.
6. **A floor that falls short is kept** and listed with its cause.
7. **One group a room, sized as today.**
8. **Searching keeps today's rules**: what a search turns up is still rolled when Mara searches, outside the budget, until rooms have layouts.
9. **No table of its own for a room type yet**; a container's and an enemy spot's own table come with layouts.
10. **Small floors get fuller and large ones thinner** (the table above): that is what one budget for every size means.
11. **First budgets are today's averages.**
12. **An older save is replaced** with a fresh floor.

## Deliver

Push the branch, fill in the section below (part one's results first, with its commit), report. Do not merge, and do not edit STATUS or DECISIONS; list what you had to choose under "Assumed by the builder".

---

## Built

**Built through FIX-2 and part two.** The gate passed before the workbench began. The [part two results](#part-two) cover items 6–18 and the repeat control. Director acceptance is open.

**Original part-one checkpoint.** Catalog v3 adds weighted loot and enemy tables and per-enemy drop references. Versions 1 and 2 acquire unit-weight tables. The floor holds the ranges, carried percentage, guaranteed pieces and two table references. The seeded deal returns asked, placed, shortfall reasons, uncovered levels, tier draws and the disposition of each piece. Save version 17 replaces older runs. A tuned run keeps its own catalog and budget.

The old room rolls live only in the historical test fixture. Minimal schema changes let the existing editor and tests read the new catalog and compile enemy overrides into tuned runs. At this checkpoint the new fields were still hidden from the editor.

## Results

### Part one · `c2d8444`

Base `7a272ea` with main's docs brought in at `d56f2d3`. No changes to bot policies, time limits, balance values, generation retry rules or test thresholds.

| Check | Before | Part one |
|---|---|---|
| `npm test` | 492/492 in 32 files | 493/498 in 33 files. Two wall-clock timeouts and three player failures |
| `npm run floors` | 200 seeds | 200 seeds, no emergency or forced fallback |
| `npm run bot 30` | 180 runs, 159 wins | 180 runs, 154 wins |
| `npm run build` | — | Passed |

All six new tests passed. They cover two identical deals for each seed 1–200, accounting against real rooms, ownership, carry rounding and spill, capacity, extreme budgets, zero weights, empty and single-entry tables, missing levels, tier fallback, both older catalogs and snapshot isolation. In a tuned simulation on seed 121 the rat in room 5 carried plate from a private table while the floor table gave only belts. The kill preceded the drop. Session storage round-tripped the item, empty room, catalog and budget. This was a simulation and storage test.

The two natural-play checks took 5.209 s and 32.419 s against limits of 5 and 30 s. Running `npm test -- tests/sim.test.ts` alone passed 12/12 in 27.29 s with those limits unchanged. Replaying just the three failing cases in `tests/walls.test.ts` reproduced all three. That is the remaining gate failure.

A first implementation shared the placement stream with unrelated rolls. It finished 30/30 with careful, hands, tool and bold, 29/30 with builder (seed 6) and 10/30 with rush. Changing budgets also moved unrelated fixtures and search rolls. Separate named streams for the deal and patrols now keep the pickaxe, marks, container positions, pouch, search and draughts identical between zero and extreme budgets on all 200 seeds. This changed outcomes again, including more losses. All comparisons below use the retained implementation.

### Census

Same 200 seeds. A separate comparison against the old generator matched the plan, dimensions, walk length, retry reasons, room geometry, kinds, levels, depths, sealed flags and edge endpoints and kinds on each seed. Both had 18 floors with retries, 1.09 attempts per floor and 5,193 rooms. Figures exclude the gatekeeper. Eligible room shares pool occupied rooms over all eligible rooms in each size band.

| Measure | Before | Part one |
|---|---:|---:|
| Groups | 14.865 (10–23) | 14.595 (13–16) |
| Occupied, 21–23 rooms (26 floors) | 79.85% | 89.81% |
| Occupied, 24–27 (127) | 76.23% | 78.48% |
| Occupied, 28+ (47) | 80.30% | 66.29% |
| Experience | 481.85 (288–906) | 481.24 (318–746) |
| Equipment | 13.61 (7–19) | 14.01 (13–15) |
| Carried / lying / sealed | 8.705 / 2.560 / 2.345 | 8.855 / 2.805 / 2.350 |
| Guaranteed near / all pieces within depth 3 | 3 / 5.565 | 3 / 4.370 |
| Copies after the first | 0 | 3.575 (1–8), on 200/200 |
| Supplies | 16.105 (8–28) | 16.09 (14–18) |
| Floors short | No floor budgets | 3 groups short across 3 floors |

Placed **2,919 of 2,922 groups**, **2,802 of 2,802 finds** and **3,218 of 3,218 crates**. Seeds 4 and 13 had 15 eligible rooms for 16 groups. Seed 32 had 14 for 15. All three floors were kept. Of 1,732 free finds, 1,334 were carried after rounding per floor and spilling on two floors. Near-start counts overlap carried and lying. The older CLI's “Finds at opening” also includes the pickaxe and loose draughts.

The smaller floors gained 41 groups across 26 floors, the middle band gained 53 across 127, and the largest lost 148 across 47. A fixed range compressed the spread in experience but left very different encounter densities. Repeats cost variety. Even with more pieces, distinct equipment fell from 13.61 to 10.435 per floor. Shield coverage fell from 87.5% to 40%. The automatic results cannot tell us whether that feels fair.

<details><summary>Every aggregate row that moved in npm run floors. Values are coverage · mean · min · max · total. Coverage counts floors with at least one.</summary>

| Measure | Before | Part one |
|---|---:|---:|
| Groups | 100.00% · 14.87 · 10 · 23 · 2973 | 100.00% · 14.60 · 13 · 16 · 2919 |
| Enemies | 100.00% · 20.75 · 12 · 34 · 4150 | 100.00% · 20.60 · 16 · 26 · 4120 |
| Experience | 100.00% · 481.85 · 288 · 906 · 96370 | 100.00% · 481.24 · 318 · 746 · 96248 |
| Finds at opening | 100.00% · 19.50 · 12 · 29 · 3899 | 100.00% · 20.00 · 15 · 26 · 4000 |
| Supplies | 100.00% · 16.11 · 8 · 28 · 3221 | 100.00% · 16.09 · 14 · 18 · 3218 |
| rat | 90.50% · 2.65 · 0 · 9 · 530 | 85.00% · 2.33 · 0 · 7 · 466 |
| squatter | 94.00% · 3.69 · 0 · 10 · 737 | 96.00% · 3.46 · 0 · 10 · 691 |
| bat | 87.50% · 3.14 · 0 · 10 · 628 | 92.50% · 3.35 · 0 · 12 · 671 |
| slime | 94.50% · 4.30 · 0 · 11 · 860 | 95.00% · 4.08 · 0 · 11 · 816 |
| armour | 91.50% · 3.23 · 0 · 13 · 646 | 91.00% · 3.30 · 0 · 9 · 660 |
| imp | 77.50% · 2.11 · 0 · 11 · 422 | 81.00% · 2.37 · 0 · 9 · 474 |
| hound | 51.00% · 1.21 · 0 · 7 · 242 | 56.50% · 1.32 · 0 · 10 · 264 |
| warden | 17.00% · 0.42 · 0 · 9 · 85 | 14.50% · 0.39 · 0 · 6 · 78 |
| cleaver | 100.00% · 1.00 · 1 · 1 · 200 | 100.00% · 1.48 · 1 · 4 · 295 |
| shovel | 67.00% · 0.67 · 0 · 1 · 134 | 45.00% · 0.59 · 0 · 3 · 118 |
| fireaxe | 61.50% · 0.61 · 0 · 1 · 123 | 48.50% · 0.61 · 0 · 4 · 123 |
| halberd | 30.50% · 0.30 · 0 · 1 · 61 | 27.00% · 0.34 · 0 · 4 · 69 |
| pot | 100.00% · 1.00 · 1 · 1 · 200 | 100.00% · 1.50 · 1 · 4 · 299 |
| lampcap | 61.00% · 0.61 · 0 · 1 · 122 | 54.50% · 0.73 · 0 · 4 · 147 |
| colander | 53.50% · 0.54 · 0 · 1 · 107 | 49.50% · 0.60 · 0 · 4 · 120 |
| vest | 100.00% · 1.00 · 1 · 1 · 200 | 100.00% · 1.45 · 1 · 4 · 289 |
| apron | 65.00% · 0.65 · 0 · 1 · 130 | 56.00% · 0.71 · 0 · 5 · 143 |
| plate | 59.50% · 0.59 · 0 · 1 · 119 | 43.50% · 0.60 · 0 · 3 · 120 |
| boilersuit | 25.00% · 0.25 · 0 · 1 · 50 | 24.00% · 0.30 · 0 · 3 · 61 |
| gloves | 90.50% · 0.91 · 0 · 1 · 181 | 35.00% · 0.47 · 0 · 3 · 93 |
| mitts | 62.50% · 0.63 · 0 · 1 · 125 | 53.00% · 0.68 · 0 · 3 · 136 |
| gauntlets | 51.50% · 0.52 · 0 · 1 · 103 | 49.00% · 0.59 · 0 · 2 · 119 |
| shield | 87.50% · 0.88 · 0 · 1 · 175 | 40.00% · 0.49 · 0 · 3 · 99 |
| trousers | 56.00% · 0.56 · 0 · 1 · 112 | 49.50% · 0.68 · 0 · 4 · 136 |
| boots | 85.00% · 0.85 · 0 · 1 · 170 | 39.50% · 0.53 · 0 · 3 · 105 |
| belt | 86.00% · 0.86 · 0 · 1 · 172 | 38.00% · 0.42 · 0 · 2 · 85 |
| ring | 53.00% · 0.53 · 0 · 1 · 106 | 46.50% · 0.62 · 0 · 3 · 124 |
| pendant | 66.00% · 0.66 · 0 · 1 · 132 | 45.00% · 0.60 · 0 · 3 · 121 |
| health | 89.00% · 2.34 · 0 · 8 · 468 | 94.00% · 2.52 · 0 · 7 · 504 |
| tonic | 94.00% · 2.54 · 0 · 7 · 509 | 92.00% · 2.47 · 0 · 7 · 494 |

</details>

### Automated players

Each column shows finishes out of 30, mean minutes including unfinished runs, and **total** knockouts. The limit for `npm run bot 30` is 240 minutes. Means use the reported one-decimal seed times.

| Player | Before | Part one |
|---|---:|---:|
| careful | 30 · 13.0 · 0 | 30 · 12.9 · 1 |
| hands | 30 · 11.8 · 0 | 30 · 13.7 · 57 |
| tool | 30 · 14.4 · 1 | 30 · 14.2 · 3 |
| bold | 30 · 9.3 · 1 | 30 · 9.9 · 1 |
| builder | 30 · 27.3 · 0 | 28 · 42.6 · 116 |
| rush | 9 · 171.3 · 3923 | 6 · 200.8 · 5687 |

<details><summary>All 180 pairs of runs, minutes/knockouts before → after. Lost means still unfinished at 240 minutes.</summary>

| Seed | careful | hands | tool | bold | builder | rush |
|---:|---:|---:|---:|---:|---:|---:|
| 1 | 8.3/0 → 17.2/0 | 8.3/0 → 14/0 | 8.3/0 → 18/0 | 7.4/0 → 15.8/0 | 20.6/0 → 31.3/0 | lost/10 → lost/254 |
| 2 | 7.1/0 → 6.6/0 | 6.5/0 → 6.1/0 | 8.4/0 → 9.8/0 | 7/0 → 5.9/0 | 12.7/0 → 18.4/0 | 2.1/0 → 3.2/2 |
| 3 | 8.5/0 → 7.3/0 | 8.5/0 → 8.2/0 | 13.4/0 → 11.1/0 | 5.8/0 → 7.7/0 | 12.4/0 → 14.8/1 | 3.6/0 → lost/396 |
| 4 | 9.6/0 → 8.7/0 | 8.4/0 → 7.8/0 | 10.4/0 → 10.5/0 | 8.1/0 → 6.4/0 | 14.6/0 → 15.9/0 | lost/199 → lost/203 |
| 5 | 13.1/0 → 15.4/0 | 11/0 → 14.9/1 | 13.9/0 → 13.9/0 | 9.3/0 → 9.4/0 | 38.8/0 → 27.1/0 | lost/130 → lost/233 |
| 6 | 15.8/0 → 11.6/0 | 15.5/0 → 11.6/0 | 17.2/0 → 11.6/0 | 9.7/0 → 13.4/0 | 23.2/0 → lost/73 | lost/131 → lost/157 |
| 7 | 14.8/0 → 14.9/0 | 13.1/0 → 13.5/0 | 14.3/0 → 14.8/0 | 10.8/0 → 10.4/0 | 23.8/0 → 22.3/0 | lost/252 → lost/188 |
| 8 | 11.7/0 → 13.8/0 | 11.8/0 → 12.9/0 | 14.3/0 → 14.7/0 | 8.6/0 → 8.7/0 | 46.5/0 → 33.5/0 | lost/123 → lost/120 |
| 9 | 12.9/0 → 16/0 | 10.1/0 → 13.5/0 | 13.1/0 → 16.8/0 | 6.2/0 → 9.1/0 | 48.3/0 → 31.6/0 | lost/125 → lost/126 |
| 10 | 12/0 → 12.3/0 | 10.2/0 → 13.1/1 | 11.4/0 → 16.1/0 | 6.6/0 → 10.3/0 | 20.4/0 → 29.8/0 | 18.6/9 → lost/164 |
| 11 | 13.4/0 → 13.2/0 | 12.8/0 → 14.2/0 | 14/0 → 15.2/0 | 6.5/0 → 9.7/0 | 28.9/0 → 22.2/0 | 11.7/9 → 6.9/5 |
| 12 | 18/0 → 10.7/0 | 14.3/0 → 11.4/0 | 19.1/0 → 18.4/0 | 11.2/0 → 8.1/0 | 22.6/0 → 25.7/0 | lost/197 → lost/369 |
| 13 | 11.9/0 → 10.6/1 | 11/0 → 10.6/1 | 15.2/0 → 12.8/0 | 11.8/0 → 11.6/0 | 28.5/0 → 24.5/1 | lost/293 → lost/329 |
| 14 | 10.7/0 → 12.3/0 | 10.5/0 → 9.9/0 | 21/0 → 14.5/0 | 7.7/0 → 7.1/0 | 17.3/0 → 19/0 | lost/180 → lost/192 |
| 15 | 13.5/0 → 12.6/0 | 11.8/0 → 11.3/0 | 14.6/0 → 13.5/0 | 8.9/0 → 10.6/0 | 26.9/0 → 34.8/0 | lost/158 → lost/248 |
| 16 | 21.1/0 → 18.5/0 | 19.3/0 → 76.4/53 | 18.2/0 → 17.3/0 | 18.8/0 → 17/0 | 28.2/0 → 81/39 | lost/1 → lost/312 |
| 17 | 12.6/0 → 14.2/0 | 11.2/0 → 13.3/0 | 13.2/0 → 14.9/0 | 7.7/0 → 11.3/0 | 20.1/0 → 23.4/0 | lost/254 → 3.2/1 |
| 18 | 14.3/0 → 12.5/0 | 10.3/0 → 11.9/0 | 14.3/0 → 13.3/0 | 7.7/0 → 6.4/0 | 17.2/0 → 18.9/0 | lost/248 → lost/252 |
| 19 | 11.8/0 → 13.2/0 | 11.9/0 → 9.8/0 | 12.4/0 → 12.5/0 | 11.7/0 → 9.4/0 | 24/0 → 23.7/0 | lost/172 → lost/172 |
| 20 | 14.3/0 → 17.8/0 | 14.3/0 → 15/0 | 14.3/0 → 16.2/0 | 8.9/0 → 13/0 | 27.7/0 → 35.7/0 | lost/225 → lost/162 |
| 21 | 15.1/0 → 11.7/0 | 12.6/0 → 11.9/0 | 13.3/0 → 15.8/0 | 12.9/1 → 8.7/0 | 37.4/0 → 37/0 | 13.9/9 → 5/1 |
| 22 | 14.3/0 → 14.9/0 | 12/0 → 10.2/0 | 15.1/0 → 15.9/0 | 11.5/0 → 12.6/0 | 19.1/0 → lost/1 | lost/205 → lost/243 |
| 23 | 16/0 → 15.3/0 | 15.6/0 → 11.8/0 | 15.1/0 → 12.6/0 | 10.9/0 → 8.6/0 | 39.9/0 → 25.1/0 | lost/230 → lost/193 |
| 24 | 11.7/0 → 12.7/0 | 12.9/0 → 11.8/0 | 16.1/1 → 14.5/1 | 8.3/0 → 8.3/0 | 27.9/0 → 27/0 | 11.8/7 → lost/177 |
| 25 | 14.8/0 → 9.8/0 | 12.5/0 → 11.3/1 | 17.8/0 → 13.4/1 | 9.2/0 → 9/0 | 47.7/0 → 35.1/0 | lost/215 → 5.8/1 |
| 26 | 11.8/0 → 13/0 | 11.4/0 → 11/0 | 14.4/0 → 14.4/0 | 8.9/0 → 10.2/0 | 39.4/0 → 35.7/0 | 22.8/16 → lost/203 |
| 27 | 13.6/0 → 13.4/0 | 8.6/0 → 10.9/0 | 18/0 → 14.2/1 | 8.3/0 → 7.7/0 | 29.5/0 → 29.8/0 | lost/201 → lost/205 |
| 28 | 13/0 → 14.3/0 | 13/0 → 12/0 | 12.9/0 → 14.4/0 | 10/0 → 9.6/1 | 29/0 → 27.3/1 | 6.9/2 → lost/225 |
| 29 | 14.3/0 → 10.5/0 | 16.4/0 → 10.9/0 | 15.6/0 → 12.8/0 | 9.4/0 → 10.8/0 | 24.6/0 → 27.1/0 | 6.4/2 → 238.8/306 |
| 30 | 11.4/0 → 11.9/0 | 9/0 → 11.3/0 | 13.1/0 → 11.3/0 | 7.8/0 → 10.1/0 | 23.3/0 → 19.9/0 | lost/320 → lost/248 |

</details>

- **Builder 6** reached the gate at level 4 on a 21-room floor with 13 groups and 422 XP. It took 73 knockouts including 72 at the gatekeeper. Its final outfit included the cleaver, vest, boots, trousers and gauntlets. It failed both the 120-minute test and the 240-minute run.
- **Builder 22** took one knockout, then stalled in room 16 at level 3 with no stamina, no supplies and no route to the only camp. Its only edge led to scouted room 17. The low-stamina policy kept trying to return to camp. It stayed idle throughout the last five minutes and never reached the gate.
- **Hands 16** reached the gate at level 4 and took all 53 knockouts there. It won at 76.4 minutes, outside the existing 60-minute limit. Builder also needed 81 minutes on that floor.
- **Rush** prioritizes forward movement without scouting or drinking. It lost three more runs overall. Seeds 3, 10, 24, 26 and 28 became losses. Seeds 17 and 25 became wins.

Rush took repeated knockouts on all 24 unfinished seeds. On 4, 7, 8, 9, 14, 18, 19 and 27 it reached the gate. The other 16 never did. Even one win was marginal. Seed 29 finished at 238.8 minutes with 306 knockouts, compared with 6.4 minutes and two knockouts before.

<details><summary>Rush losses by seed and main knockout location, before → after</summary>

Each unfinished run was replayed with the same policy and half-second advances. The trace matched the original result and knockout count. Each cell gives the room accounting for the most knockouts and its count out of all knockouts. “Idle” means all 600 observations in the final five minutes were idle with no eligible target at the end. Room numbers are simulation indices for reproduction.

| Seed | Before | Part one |
|---:|---|---|
| 1 | idle in room 17, no target | crawlspace 22 · 253/254 |
| 3 | won | bunk room 16 · 396/396 |
| 4 | gate hall 20 · 191/199 | gate hall 20 · 196/203 |
| 5 | gate hall 25 · 129/130 | kitchen 20 · 160/233 |
| 6 | plain room 14 · 129/131 | workshop 11 · 152/157 |
| 7 | workshop 24 · 219/252 | gate hall 23 · 181/188 |
| 8 | gate hall 23 · 119/123 | gate hall 23 · 117/120 |
| 9 | gate hall 26 · 116/125 | gate hall 26 · 118/126 |
| 10 | won | dining hall 24 · 132/164 |
| 12 | bunk room 25 · 195/197 | plain room 3 · 368/369 |
| 13 | cells 13 · 290/293 | plain room 16 · 180/329 |
| 14 | gate hall 25 · 180/180 | gate hall 25 · 191/192 |
| 15 | gate hall 29 · 154/158 | shaft 21 · 247/248 |
| 16 | idle in room 12, no target | plain room 18 · 213/312 |
| 17 | cistern 21 · 254/254 | won |
| 18 | gate hall 26 · 246/248 | gate hall 26 · 250/252 |
| 19 | gate hall 18 · 166/172 | gate hall 18 · 163/172 |
| 20 | cells 16 · 224/225 | plain room 21 · 159/162 |
| 22 | workshop 23 · 204/205 | workshop 23 · 241/243 |
| 23 | plain room 19 · 229/230 | closet 21 · 187/193 |
| 24 | won | plain room 16 · 169/177 |
| 25 | plain room 17 · 215/215 | won |
| 26 | won | plain room 17 · 201/203 |
| 27 | gate hall 23 · 197/201 | gate hall 23 · 199/205 |
| 28 | won | closet 16 · 224/225 |
| 30 | guard post 19 · 250/320 | crawlspace 27 · 246/248 |

</details>

## Known wrong

At the first gate the stage stopped. The following two paragraphs record that checkpoint. The [current findings](#part-two) supersede it. The brief allows reporting builder losses, but the existing wall checks require every seed to win. Neither the bot nor the checks were changed to resolve that conflict. Two timing checks remain sensitive to load.

At that point items 6–18 were pending, including editor controls, table and Drops sheets, map and outline changes, census UI and CLI extensions, problems, old store and text migration, and the P1.13 follow-ups. The existing editor cannot exchange the new table data or explain retired rolls. Do not use this checkpoint to migrate director data. The full browser suite, viewport captures, live control checks, flag-off inspection and byte comparison around browser play belong to the unstarted second part and were not run.

## Assumed by the builder

- Sealed finds, the near list and sealed/store supplies take priority even if the requested budget is lower. Zero suppresses discretionary placements. Actual counts can exceed the request. Each guaranteed near piece uses a different room within depth three. A missing early slot is a shortfall. Store rooms remain eligible for loose and near pieces, as in the old open-room list.
- Near guarantees choose explicit pieces regardless of table weights. Other carried pieces use the group's override. Empty tables consume the attempted slot and report a shortfall. No reroll can silently bypass an empty table. A missing enemy level removes that room from the eligible draw and is recorded.
- “Common equipment” and “Floor inhabitants” are placeholder names. Weights run from 0 to 100, budgets from 0 to 120 and carried share is an integer percentage. Extra copies count every occurrence after the first.
- First-generation catalog upgrades populate the two initial tables from eligible records. The compatibility path adds copied content to the initial table at weight one and removes deleted references. This does not implement the later saved-table workflow.
- The made-item test now checks a weighted draw on seed 3 and explicitly reserves the made piece on seed 121 for its original room-5 walk, eight-second pickup, wear and attack checks. The new order reserves that room before free draws. Older catalog tests now distinguish the catalog version from the bumped save version.

The first gate failed. No director play or acceptance at that checkpoint.

### Fix 1 · player only (600fd01)

Compared `npm run bot 30` on `027a743` and after changing only the low branch of `chooseCareful`. Each cell gives wins, mean minutes (including timeouts), and total knockouts. The baseline rerun matched the previous gate output byte for byte.

| Player | Before | Player fix |
|---|---:|---:|
| careful | 30/30 · 12.9 · 1 | 30/30 · 12.9 · 1 |
| hands | 30/30 · 13.7 · 57 | 30/30 · 13.7 · 57 |
| tool | 30/30 · 14.2 · 3 | 30/30 · 14.2 · 3 |
| builder | 28/30 · 42.6 · 116 | 29/30 · 35.5 · 116 |
| bold | 30/30 · 9.9 · 1 | 30/30 · 9.9 · 1 |
| rush | 6/30 · 200.8 · 5687 | 6/30 · 200.8 · 5687 |

Only builder on seed 22 changed its run result. It cleared the scouted empty room and reached the gate at level 4, winning in 27.7 minutes with one knockout instead of standing still until 240 minutes. Builder still lost seed 6. Hands still took 76.4 minutes on seed 16. Rush retained the same 24 losses. The corridor test failed before the edit and passed afterwards. It also checks that a merely detected or occupied room is avoided. No game or loot rule changed in this commit.

### Fix 1 · repeat rule and gate

**Stopped at the gate.** All three original failures in `tests/walls.test.ts` now pass with the same limits. A different check failed in `tests/walking.test.ts` on builder seed 11. No part-two work started.

**Built.** Player fix `600fd01` came first. The rules checkpoint adds `budget.repeatDivisor`, default 4. The deal tracks placements across tables, including sealed and guaranteed finds. Each prior copy divides the row's weight again. No extra random draws. A game snapshots the divisor with the rest of its budget. No change to movement, the three wall checks, any bot outside the named low branch, or any other balance value.

#### Census, seeds 1–200

The player fix does not enter generation. The before column applies both before and after that fix. Only the twenty equipment rows changed in the two `npm run floors` reports. Counts below also use the deal records for those same 200 seeds.

| Measure | Free repeats | Divisor 4 |
|---|---:|---:|
| Different pieces | 10.435 (6–14) | 12.08 (7–15) |
| Extra copies | 3.575 (1–8) | 1.93 (0–7) |
| Floors with repeats | 200 | 182 |
| Most of one piece | 5 | 3 |
| Floors with a shield | 40% | 57% |
| Groups | 14.595 (13–16) | 14.595 (13–16) |
| Occupied eligible rooms at 21–23 / 24–27 / 28+ rooms | 89.81% / 78.48% / 66.29% | 89.81% / 78.48% / 66.29% |
| Experience | 481.24 (318–746) | 481.24 (318–746) |
| Finds | 14.01 (13–15) | 14.01 (13–15) |
| Carried / lying / sealed | 8.855 / 2.805 / 2.35 | 8.855 / 2.805 / 2.35 |
| Guaranteed near / all within depth three | 3 / 4.37 | 3 / 4.37 |
| Crates | 16.09 (14–18) | 16.09 (14–18) |
| Floors short | 3 | 3 |

Both deals placed 2,919/2,922 groups, 2,802/2,802 finds and 3,218/3,218 crates. Seeds 4 and 13 had 15 rooms for 16 groups and seed 32 had 14 for 15. No emergency floors. The same budget now gives 1.645 more distinct pieces on average, while repeats still occur on 91% of floors.

#### All automated players

Three `npm run bot 30` runs, 180 games each. Cells give wins, mean minutes including unfinished runs, and total knockouts.

| Player | 027a743 | Player fix 600fd01 | Player fix and divisor 4 |
|---|---:|---:|---:|
| careful | 30/30 · 12.9 · 1 | 30/30 · 12.9 · 1 | 30/30 · 13.2 · 1 |
| hands | 30/30 · 13.7 · 57 | 30/30 · 13.7 · 57 | 30/30 · 11.9 · 3 |
| tool | 30/30 · 14.2 · 3 | 30/30 · 14.2 · 3 | 30/30 · 13.9 · 2 |
| builder | 28/30 · 42.6 · 116 | 29/30 · 35.5 · 116 | 30/30 · 27.8 · 6 |
| bold | 30/30 · 9.9 · 1 | 30/30 · 9.9 · 1 | 30/30 · 9.8 · 2 |
| rush | 6/30 · 200.8 · 5687 | 6/30 · 200.8 · 5687 | 7/30 · 185.5 · 5164 |

- Builder 6 went from 73 knockouts and a loss to a win at 55.3 minutes with none. It reached the gate at level 5 instead of 4.
- Hands 16 went from 76.4 minutes and 53 knockouts to 17.6 minutes and one knockout. Builder 22 went from the policy-only win in 27.7 minutes to 27.4 minutes and one knockout.
- Rush won seed 24 in 13.5 minutes after previously losing it. On its 23 losses, repeated knockouts exhausted the 240-minute window. Seed numbers below have knockout counts in parentheses.
- Reached the gate without winning on 4 (199), 8 (116), 9 (126), 14 (195), 16 (186), 18 (252), 19 (165), 27 (206).
- Never reached the gate on 1 (202), 3 (396), 5 (234), 6 (167), 7 (211), 10 (162), 12 (369), 13 (326), 15 (252), 20 (155), 22 (366), 23 (186), 26 (197), 28 (225), 30 (248).

#### Check totals and known wrong

- `npm run build` passed. All eight budget tests passed, including the SHA-256 comparison of all 200 full generated floors and outgoing RNG states at divisor 1 against the pre-rule fingerprint. At the largest safe integer divisor every random repeat had exhausted its tier's unplaced choices. A one-piece table filled every find. Replays at 4 matched.
- Full `npm test` passed 497/501 across 34 files on its first run. One assertion still counted 336 settings. The test now checks all 336 previous settings, exactly one new divisor, 337 overall and exact membership. Editor rerun passed 4/4. The two natural-play checks exceeded 5 s and 30 s under load. Rerun alone passed 12/12 in 26.28 s, with limits unchanged. The walking file reproduced the failure, 5/6. Across the full run and targeted reruns 500 distinct tests passed. No all-green run.
- **Builder seed 11, 834.1 s.** A fight interrupts a stride from step 12 toward 11 in room 20. Mara is 0.733333 through the stride when walking resumes toward room 17. `nextStride` sees the integer step 12 at the ladder. The walk branch in `src/sim/game.ts` starts climbing before unwinding the partial stride. At rung 0.266667 her foot is still at 11.266667 instead of the ladder's 12. Both states coexist for 14 ticks. This violates the movement check even though the player wins. The movement code and walking test are untouched.
- A diagnostic replay of the careful, bold and builder policies over seeds 1–30 at 0.1-second steps found no other simultaneous stride and ladder. Separately, builder 22 at 1373.9 s crosses 19 → 20 → 24 in one tick. Both doors are open at the same step 2 in room 20, both climbs zero. The distance is 0.2 + 0.066667, within the tick limit. The current checker expects a direct edge except after climbing. This second case may surface after seed 11 is repaired.
- Items 6–18 and FIX-1 item 4 are still pending. No workbench release, browser suite, captures, browser save comparison or director play in this round.

#### Assumed by the builder

- “Known empty” for the fallback means a scouted room with no remembered group and a legal go order. Cleared rooms already allow transit. Distance uses the existing route length. A detected room alone is insufficient.
- Count all placements already made on the current floor. Positive safe integer divisors are valid in simulation. The hidden tuning descriptor spans 1–16. Cancel the common divisor power within the eligible tier to preserve ratios and avoid underflow on a lone choice. Keep a positive lower bound on each originally positive weight.
- The failed movement invariant triggers the requested stop even though every required player finishes and the three original checks pass.

### Fix 2 · movement gate passed

- `f291e3b` guards the start of a climb during walking and save resumption. A direct regression checks the foot, elapsed time and stamina, including both directions of the interrupted step. It failed before the change and passed after.
- The walking check now measures both open edges, both climbs and all three horizontal distances for a tick with one intervening room. Its new test accepts the shaft crossing and rejects excess travel, either shut door and two intervening rooms. No limit, geometry or player policy changed.
- `npm test` passed **503/503 in 35 files**, including walking and walls, in 140.06 s with one worker. A separate replay of 90 careful, bold and builder runs at 0.1 s per tick found zero simultaneous strides and climbs. Builder 22 still crossed rooms 19 → 20 → 24 at 1373.9 s.
- `npm run floors` matched FIX-1 byte for byte. Seeds 1–200 averaged 14.595 groups, 481.24 XP, 14.01 pieces (8.855 carried, 2.805 lying, 2.35 sealed, 3 guaranteed near), 12.08 distinct, 1.93 extra copies and 16.09 crates. Eligible occupancy was 89.81%, 78.48% and 66.29% by increasing size band. Seeds 4, 13 and 32 each lacked one group slot. All other budgets filled.
- `npm run bot 30` matched FIX-1 line for line, including all 23 rush losses described above in NOTE.md. Each cell gives wins, mean minutes including timeouts, and total knockouts.

| Player | FIX-1 | FIX-2 |
|---|---:|---:|
| careful | 30/30 · 13.2 · 1 | 30/30 · 13.2 · 1 |
| hands | 30/30 · 11.9 · 3 | 30/30 · 11.9 · 3 |
| tool | 30/30 · 13.9 · 2 | 30/30 · 13.9 · 2 |
| builder | 30/30 · 27.8 · 6 | 30/30 · 27.8 · 6 |
| bold | 30/30 · 9.8 · 2 | 30/30 · 9.8 · 2 |
| rush | 7/30 · 185.5 · 5164 | 7/30 · 185.5 · 5164 |

**Known wrong.** A shaft's two doorways meet at the centre. Crossing that four-step cell costs no horizontal distance. Kept for director review.

**Assumed by the builder.** The additional path measurement is for player ticks between rooms without a partial climb at either end. The earlier last-rung case remains intact.

### Part two

The two movement commits are `f291e3b` for the stride and `65a3923` for the walking check and the passing gate. The workbench commit `041ab55` follows that gate. No later simulation edits.

- The floor owns three ranges, the carried share, the repeat divisor, guaranteed early pieces and two table choices. The live comparison uses 200 seeds. The table sheets show shares, draws and owners. The enemy sheet can override the floor's loot table. Browser actions support copies, renames, deletion with replacement and undo.
- The outline counts placements against requests. The map, room sheet and outline distinguish carried, lying, sealed and hidden items. Problems give shortfalls, gaps, fallbacks and unused tables. The first captures compressed the icons beside long item names. At fit scale the map now shows one symbol per disposition, with names on zoom, in the outline and on inspection. The background census updates status without rebuilding Browser rows during a click.
- The room copy inherits all three mix settings. “Anywhere” replaces “Any end”. An undirected rule has one draft count and one Browser badge. “Never beside” hides the multiplier. The player tests have more wall-clock headroom with unchanged simulation limits. The flight check brackets arrival between paints and checks intermediate horizontal progress against the 600 or 300 ms flight, preserving the 2 px endpoint check. Maximum endpoint error was 0.035 px across three measured flights.

#### Results

- `npm test` passed **508/508 in 36 files** with one worker in 186.87 s. The five new editor tests cover saved and draft ownership, replacement, undo, refused weights, actual control effects across 200 floors, migration, text, recovered weights and removal of guaranteed equipment. The old-weight case matches the compiled weights and compares complete floors for all 200 seeds against the equivalent per-id settings under the new deal. An independent comparison with the archived P1.13 generator at `7a272ea` matched the eligible enemies and weights in every one of 5,193 corresponding rooms across eight levels with rat weight 9 and bat weight 0. Both retired test values appeared, 78 for starting enemies and 0.6 for bonus finds.
- `npm run floors` adds the budget rows below. Earlier report rows stayed the same. `--set` read a v3 copy with divisor 2 and a copied piece, and a v2 file with rat weight 5 and retired bonus supplies 0.8. The latter printed the old value as no longer applicable. The final `npm run bot 30` matched the movement gate line for line. All six policies and all lost seeds are above.
- `npm run build` passed. A separate `VITE_WORKBENCH=0` build contained none of the editor storage keys, buttons, picker or budget selectors checked in JS and CSS.
- Chrome exercised **24 suites, 866 PNGs** via `npm run shot`, with no warnings or console errors and every measured game clock at 1.00× on the clean run. This includes restart from save 16, rejection of an old tuned run and byte comparisons around tuned play. The four-width workbench route includes keyboard navigation at 390 × 844. An additional isolated check on seed 121 pasted a floor with belts, assigned a plate-only table to Tunnel rat through Drops, checked that Copy omitted the draft, saved, fought in room 5 and got the plate from the foe. Reload preserved the item and empty room. The normal save matched all 24,234 bytes on return.
- Reviewed the ten requested views at 1440 × 900, 1280 × 720 and 820 × 700. The full run used a fixed preview build while checking the map spacing separately. Rebuilt at `041ab55` with the final spacing and repeated all 30 captures with no warnings or console errors. Review `Prototype build 041ab55 (2026-12-15 12:53 UTC)` under `artifacts/shots/p114-budgets-2026-12-15T12-53-46-722Z/`. Captures stay local.
- During development a preview rebuild interrupted one generator page with a 404. The clean run kept preview assets fixed. Earlier interaction probes caught stale fixture assumptions, a Browser row being replaced during selection, and a capture querying one element instead of all map labels. The new deal also changed which doors the careful player opens. The hunch suite now uses the three original paused careful runs from `7a272ea` for its exact dice, ripple and fight expectations, plus three fresh careful checkpoints on seeds 13, 21 and 8.

| Budget, seeds 1–200 | Asked | Placed | Placed range | Floors short |
|---|---:|---:|---:|---:|
| Enemy groups | 2,922 | 2,919 | 13–16 | 3 |
| Finds | 2,802 | 2,802 | 13–15 | 0 |
| Supplies | 3,218 | 3,218 | 14–18 | 0 |

Of 2,802 finds, 1,771 were carried, 561 lying and 470 sealed. The 600 guaranteed early pieces are included. There were 386 repeat copies and 2,416 distinct pieces counted per floor then summed. No balance tuning.

#### Known wrong

The shaft crossing still skips four steps horizontally. On the standard floor seeds 4, 13 and 32 each have one fewer eligible room than groups requested. The status lists those retained shortfalls. The previously noted floating room-map marks await layouts. No room layout or container editing, new art or change to search, draughts, pickaxe or pouch rules. Director play and acceptance remain open.

#### Assumed by the builder

- The budget controls span 0–120, the carried share 0–100%, table weights 0–100 and the repeat divisor 1–16. The displayed share is the starting share among eligible rows before repeat penalties. Zero-weight rows stay in the table, excluded from coverage and draws. Guaranteed pieces are explicit, independent of weights. Icons represent dispositions, not quantities.
- New equipment and enemy copies join the first table of their kind at weight 1 to keep the earlier copy-to-play route. A table copy stays unused until chosen. Deleting a piece removes its table rows and early guarantees. Deleting a table redirects saved and preview references and enemy overrides together. An enemy replacement keeps its enabled weight, otherwise gets 1 in affected tables.
- Old saved and recovered weights share one personal table per floor with separate saved and preview rows. The preview belongs to the table. Retired values are listed on the floor. The text format follows catalog v3. Earlier floor-only imports keep the open library. Copy takes saved values only.
- A room copy inherits a zero weight too. A missing upper limit on a source maps to the made-room ceiling of 60. “Beside” starts at ×2. The stable first endpoint gets the Browser badge and either sheet can save the rule.
- Browser tests use the current save version, new content locations and the actual number of census warnings. For the existing Star pickup route the controls reserve Star near the start and request 16 groups. Galley first proves its inherited maximum of 2, then raises it explicitly for the original walk. These changes affect only test setup.

The extra `npm run docs:check` failed on the Windows checkout only. CRLF made unchanged STATUS 4,112 bytes and DECISIONS 12,321 bytes, over their 4,096 and 12,288 byte caps. The same command passed on the `041ab55` export with Git's LF bytes (4,068 and 12,265). Neither protected file was edited.

**Verdict (2026-12-28)**: accepted by Gilad with P1.6 to P1.18 together ("Accept and merge to main"), after playing the build at `ce090bb`; his six notes for what comes next are in [PLAY-1](../P1.18/PLAY-1.md).

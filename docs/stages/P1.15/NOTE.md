# P1.15: What a room holds: its layout, and what is hidden

Fun question: when a kitchen always looks like a kitchen and what is hidden was put there before Mara came, is a room worth reading before she searches it? And can the director lay out a room type by hand on its own map, say what its containers may hold, and feel it in the next run?

Builder: Codex. Branch `stage/p1.15-room-layouts`, cut from the tip of `stage/p1.14-budgets-and-tables` (`47faddf`). His words: "Room generation. Taking a room archtype, populating it with different permutations of items, hidden items" (2026-12-12); "Double tapping a room in the floor map should open that room in the inspector so I can visually edit a room" and what a room holds as saved types, "create a common_equipment_floor1 and use it across multiple floors" (2026-12-13); on the Searching skill, "Lets say it does both, not every level needs to give higher % chance to find higher rarity items, it could be every 5 levels (for example)" (2026-12-14). Background: the [plan](../../reference/PLAN-2026-12-13-workbench.md), the [P1.14 review](../P1.14/REVIEW.md), the fifth mock in `docs/reference/mocks/dev-workbench-5/` (its room map; a mock is not a specification).

**This stage changes play.** It is the last piece of the workbench's feature set. Three parts, each committed alone with its results written under "Results" below. Part one has a gate.

## Today, checked against the code

- **Containers** (`positions.ts`, `fill.ts`): every room rolls bare, ordinary or cluttered at 1 in 3 each, whatever its type; that gives 0, 2 or 5 containers for every 8 steps of width, at most 10, evenly spaced. 83.2 containers a floor on seeds 1 to 200. The drawing cycles crate, sack, barrel, locker by room id.
- **A search** (`game.ts`) takes 6 seconds and 8 stamina for the whole room, shared out between its containers, and walks from one to the next. A room with no container is searched at Mara's feet.
- **Whether it pays** is one roll for the room, made at the fill and compared with 10, 30 or 60% by clutter plus 5% a Searching level when the search starts. A paying room gives its main reward from the container `room.id % count`, rolled when opened: equipment 30%, one spare pickaxe ever 5%, a crate 65%. A hidden draught (30% of open rooms) sits in the second container and the pouch in the first of one room, and both come out only if that room pays; the pouch's room always pays. A full search of a floor gives 2.7 to 3.8 pieces, 5.8 to 8.2 crates and 2.5 to 3.4 draughts (Searching 0 to 3). All of it is outside the P1.14 budget.
- **The hunch die** (`living.ts`) reads a container as empty, or, for the three reward places, as worth, unsure or empty from the room's roll.
- **Searching** rises a level every 4 searched rooms, to 3.
- **Fixed by code:** a sealed room holds one find and 2 crates, a store room 2 crates, the first pickaxe lies in the near half of the floor; groups stand where `placeGroup` puts them; start room, gate hall, sealed room, store room and shaft never hold a group.
- **The automated players** (`tools/botlib.ts`) search a room they stand in when it is cluttered.

## Part zero: the automated players stop repeating what knocked them out

Committed alone, before anything else, with `npm run bot 30` before and after in "Results".

In the planner's trials an automated player looped: knocked out in the gate hall, back from the camp, knocked out again, 238 times on one floor (bold, seed 18). In `tools/botlib.ts`, for every policy but rush: remember the room where Mara was knocked out and her strength then (attack times 3, armour times 4, largest health, as `heroPower`). While she is no stronger, that room is not a target if any other target or any frontier can be taken, and the tool player starts no wall work from it. When nothing else is left it is a target again. The planner's version is in "The planner's trial". On `47faddf` it changes two floors of 180 and nothing else: hands seed 16 (17.6 to 21 minutes) and bold seed 22 (to 14.8 minutes), both still won.

## Part one: the rules

1. **A room type has a layout** in the catalog (a new catalog version): a list of container spots. A spot has an id that stays the same within its room type, a drawing (crate, sack, barrel, locker), a place as a share of the room's width, a least width in cells below which it does not exist, a chance from 0 to 100% of being there in any one room, optionally a loot table of its own, and optionally "always holds a find". The room type also says whether it can hold an enemy group, optionally an enemy table of its own for that group, and how many crates always lie in it.
2. **Containers come from the layout.** In each room every spot wide enough rolls its chance, on a stream of its own. A container stands on the whole step nearest its place; two never share a step and none stands on step 0 or the last step. The clutter roll, the three clutter numbers and the limit of 10 are retired.
3. **First layouts** (stand-ins for the director to change; chosen to keep a floor near today's count):

   | Room type | Spots for every 8 steps | Chance each |
   |---|---|---|
   | plain room | 5 | 45% |
   | closet, workshop, store room | 5 | 80% |
   | pantry | 5 | 90% |
   | kitchen | 5 | 75% |
   | bunk room, dining hall | 4 | 50% |
   | guard post | 4 | 60% |
   | great hall | 3 | 50% |
   | gate hall, start room | 2 | 60% |
   | sealed room | 2 | 70% |
   | cells | 2 | 40% |
   | cistern | 2 | 30% |
   | crawlspace | 2 | 25% |
   | shaft | 0 | |

   A room of width W steps has `min(10, floor(spots × W / 8))` of them: give the least widths so that this holds at every width the type allows, and spread the places so that a narrow room's containers are not bunched at one end. Drawings cycle crate, sack, barrel, locker along the room. A made room type starts with the layout of the room type it was copied from. Groups: every type but start room, gate hall, sealed room, store room and shaft, as today. Crates that always lie: sealed room 2, store room 2, as today.
4. **Hidden things are dealt, not rolled.** The floor type's budget gains three lines, each from and to: hidden finds 2 to 4, hidden supplies 6 to 8, hidden draughts 2 to 4; and one chance, a hidden spare pickaxe on 35% of floors. They are dealt after everything P1.14 deals, on draws that come after it, so that what is seen on a floor does not move. A container holds at most one thing. Order: the containers marked "always" (each takes one hidden find; they count inside that line, as sealed rooms count inside finds); the pouch; the spare pickaxe, in the far half of the floor by depth; the rest of the hidden finds; the supplies, one crate each; the draughts. Each goes to a free container drawn evenly from every container on the floor outside the gate hall, so a room with more containers hides more. A hidden find is drawn like any other find: from the container's own table or else the floor's, at the tier of the room's level, a piece already on the floor made rarer by the floor's number, and it counts as on the floor for later draws. A budget that finds no free container is short: kept and reported, like the others.
5. **Searching finds what is there.** Opening a container gives what it holds; nothing is rolled for the room. A search still takes its time and stamina for the whole room, shared between its containers as today. A room with no container can still be searched, for the draught of air of a hidden passage only. Reloading in the middle of a search or after it gives nothing twice.
6. **The hunch** reads a container as worth when it holds anything and as empty when it holds nothing. "Unsure" for a reward place is gone. The die, its number for each container, Intuition and the batches are unchanged.
7. **The Searching skill** (numbers on Mara's sheet): 10 levels; a level for every 10 containers opened; each level takes 3% off the time and the stamina of a search; at every fifth level the chance rises by 15% that a hidden find comes out one tier higher when its container is opened (drawn then from the same table one tier up, by weight, if the table has that tier). It never adds a find.
8. **The automated players** search a room they stand in when it has at least 3 containers for every 8 steps of its width (today's cluttered room has 5). Nothing else in them changes in this part.
9. The save version moves. A normal save still carries no catalog.

### The planner's trial (throwaway patches on `47faddf`; seeds 1 to 200; the 30 test floors; `npm test`)

The patches approximate the rules: one main hidden thing a room (rooms drawn by their number of containers), the draught beside it, 20 Searching levels at 2% and 10%. With the layouts of the table, the budgets of rule 4 and part zero:

| | Today | Trial |
|---|---|---|
| Containers a floor | 83.2 | 80.9 |
| Hidden a floor: finds, crates, draughts, spare pickaxe | by search rolls | 3.0, 6.9, 3.0, 0.37 |
| Careful player, from containers: pieces, crates, draughts | 1.13, 2.90, 1.17 | 0.97, 2.07, 0.70 |
| Armour at the gate, careful | 7.6 | 7.7 |
| Searching level at the gate, careful | 1.3 of 3 | 2.2 |
| Careful, hands, tool, builder, bold | 30 of 30 each | 30 of 30 each |
| Rush | 7 of 30 | 6 of 30 (seed 2) |

Rooms, ways, doors, passages, groups, lying finds and lying supplies are identical to `47faddf` on all 200 seeds. `npm test`: 489 of 508. Eighteen of the nineteen failures test what this stage replaces or miss the new values (see Checks). The nineteenth is real and is told below.

What went wrong in trials, so that it is recognised:

- **A hidden spare pickaxe near the start.** The tool player found it at level 1 two rooms from the start (seed 13), dug at once, woke a hunting group too strong for her, and was knocked out 350 times on the only way out. Hence "the far half" in rule 4. For the director's eye, not for this stage: a stronger hunting group can settle between Mara and the rest of the floor.
- **A loop at the gate.** With a search rule of "4 containers or more" the bold player reached the gate hall at level 3 on seed 18 and was knocked out 238 times. Hence part zero and the wording of rule 8.
- **The builder on seed 6** (the gate 237 steps from the start; 55 of its 120 minutes today) spends every crate on boards and then walks to the gatekeeper from the start with no stamina left. It won or lost in trials with where two crates lay: lost with 6 to 8 hidden crates under one search rule, won under another, won with 4 to 6 and 8 to 10. It is a knife-edge of that player, not a rule.
- **The shortest floors.** `tests/sim.test.ts` asks a careful floor to last more than 6 minutes. Today the fastest are 6.2 (seed 2) and 7.2 (seed 3), with the gate 93 and 90 steps from the start. In three trials one of them came in at 4.1 to 5.6 minutes, won.

### Gate for part one

`npm test` passes, with the tests of replaced rules rewritten to the new ones (Checks). The five careful policies finish 30 of 30 inside today's limits. Then two cases, and only these, do not stop the stage:

- The lower limit of 6 minutes on seed 2 or 3, the floor won: **leave the test as it is and failing**, write the seed, minutes, level and rooms cleared in "Results", and go on. The planner settles it with the director.
- The builder on seed 6 and no other floor, lost by the walk described above: try the hidden supplies at 4 to 6 and then at 8 to 10, keep the first that passes everything, and say which. If neither does, stop.

Anything else that fails: stop and report with the seed, a trace of the rooms and what knocked her out. Never change a limit or skip a seed.

## Part two: the workbench

10. **The room map is where a room is laid out.** Containers stand on the floor line with their drawings (the P1.13 finding). Drag one along the floor; it snaps to free whole steps. Press one to select it: its fields are in the inspector under the room type (drawing, place, least width, chance, loot table with "Floor's loot table" first and Open beside it, always holds a find). Add a container at the first free step; remove the selected one, also with the Delete key; undo and redo as everywhere. Doorways, ladders, the camp and the gate are drawn where they are for this room, so that a container is not put in the way unknowingly. The width control shows which spots exist at each width. A spot with a chance under 100% is drawn fainter.
11. **On a room of the seed** the map shows which spots came up and what each holds on this seed, by name, and the edit still changes the room type for every floor type: the Editing line says so as it does today. On a sample from the Browser there is no seed: every spot is shown.
12. **The room type's sheet** gains Layout (the spots as rows, the same fields, add and remove), "Can hold an enemy group" with its enemy table ("Floor's enemy table" first), and "Crates that always lie here". The switch is fixed, with its reason, for the five room types that never hold a group. Measured beside it from 200 floors: containers a room (mean and range).
13. **Budgets** gains the three hidden lines and the spare pickaxe's chance, each with what 200 floors give, and containers a floor. A hidden line that falls short names its cause ("Free containers").
14. **Tables.** "Used by" on a loot table lists the room types whose containers name it, and on an enemy table the room types that name it; deleting a table in use offers a replacement for those too. "Where it turns up" counts hidden finds as well as seen ones.
15. **Seen where it lands:** the outline, the floor map's Finds layer and the census show hidden finds, hidden crates and the spare pickaxe with the 🔍 mark the hidden draught has today, and count them apart from what is seen.
16. **Mara's sheet** gains the Searching numbers of rule 7.
17. **Old stores and text.** A P1.14 store loads: every room type gets its first layout, a made one that of its source. The retired values (the three clutter numbers, the limit, the clutter roll) are listed as "no longer applies", as P1.14 did for its rolls. Copy changes writes layouts and the new values; `npm run floors -- --set` reads them.
18. **In the game:** the room panel no longer shows a clutter word or a chance of a find; the Searching line reads its level of 10; the level-up line says that searches are quicker, not that finds are more likely.

## Part three: from the P1.14 review

19. The untouched game shows no standing problem. A budget short by one on fewer than one floor in ten (groups on seeds 4, 13 and 32 today) is a note under its Budgets line and in the list, and the status button does not count it. Short by more, or on more floors, it is a problem as now.
20. One line a budget in the problems list: how many floors are short, the mean placed against what was asked, and the cause. Not one line for each pair of numbers.
21. "Refused" on a table's sheet goes when the next edit is accepted or on Save.
22. A refused budget number says its range in words ("1 to 16"); "Carried by enemies %" stays on one line.

## Out of scope

Dragging the enemy or lying things on the room map (the group stands where the game puts it); more than one group a room; several layouts for one room type; tables for draughts or supplies; the pickaxe's first place; holes, locks and keys; a dungeon of several floors; art.

## Checks

- Part zero and part one each with `npm run build`, `npm test`, `npm run bot 30`, `npm run floors` in "Results", against `47faddf`.
- What is seen does not move: rooms, ways, doors, passages, groups, lying finds and lying supplies on seeds 1 to 200 are identical to `47faddf`. A test holds this.
- New tests: a layout gives the same containers from the same seed, and the chance stream does not disturb anything else; every hidden thing of every budget is in exactly one container or accounted for as short, seeds 1 to 200; a container gives its content once, through reloads in the middle of a search and after it; a hunch never calls a holding container empty or an empty one worth; Searching levels by containers opened, its saving and its tier chance at levels 5 and 10; an "always" container holds a find on every floor where it exists.
- Tests to rewrite to the new rules, keeping what each protects (these are the trial's eighteen): `play-notes` "searching a cleared room" (six), `living` "resolves each room thought against actual searches", `hunch` "marks only conclusive reads", `second-play` "rolls on an independent stream", `budgets` (the four that count or replay a deal), `room-editor` "keeps the 200 casts in old stores" (three), `workbench` (two that walk every value).
- A tuned run with a room type laid out by hand, a container with a table of its own and an "always" container: plays, reloads, and the normal save is byte for byte the same before and after.
- `VITE_WORKBENCH=0` builds with none of the workbench. Full `npm run shot`, with a suite for the room map: drag, add, remove, undo, the widths, a seed's room and a sample, at 1440 by 900, 1280 by 720 and 820 by 700.

## Assumed by the planner (say if any is wrong)

1. A room type's layout replaces the clutter roll: rooms of one type are furnished alike, and a chance on each spot keeps them from being identical.
2. The first layouts and their numbers are stand-ins that keep a floor near today's 83 containers.
3. Hidden things have budget lines of their own, on top of the 13 to 15 finds, at about what a full search gives today.
4. A hidden find's piece is fixed when the floor is made; only the tier step of the Searching skill is rolled when the container is opened.
5. Searching: 10 levels, one for every 10 containers, 3% a level, 15% at every fifth. On one floor a thorough player reaches about level 8.
6. A search keeps its price for the whole room, not for each container.
7. The spare pickaxe stays, on about one floor in three, hidden in the far half.
8. The hunch no longer says "unsure" about a container.
9. Layouts hold containers only. Whether a room type can hold a group, its enemy table and its standing crates are values on the sheet; the group is not dragged.
10. Hidden draughts become a budget line (2 to 4); lying draughts keep their chance.
11. The automated players' search rule and the guard of part zero are the only changes to them.
12. The six-minute limit is left failing if it trips, for the director to settle.

## Results

### Part zero

From `47faddf`, with main's docs at `2a20330` merged in `1f1f354`. The two add/add conflicts were blank P1.14 fix results on main. Kept the completed results from the stage branch.

The five non-rush policies remember the strength at each knockout by room within a run. While no stronger, they take another available target or frontier first. A tool player also avoids starting wall work from that room. A last remaining target stays reachable. No change to the simulation.

`npm run build` passed before and after. `npm test` passed 508/508 in 36 files both times. `npm run floors` matched byte for byte on 200 seeds, including 14.595 groups, 481.24 experience, 14.01 visible finds and 16.09 visible supplies per floor.

`npm run bot 30` gives wins, mean minutes including timeouts, and total knockouts.

| Policy | 47faddf | Guard |
|---|---:|---:|
| careful | 30/30 · 13.2 · 1 | 30/30 · 13.2 · 1 |
| hands | 30/30 · 11.9 · 3 | 30/30 · 12.0 · 3 |
| tool | 30/30 · 13.9 · 2 | 30/30 · 13.9 · 2 |
| builder | 30/30 · 27.8 · 6 | 30/30 · 27.8 · 6 |
| bold | 30/30 · 9.8 · 2 | 30/30 · 9.8 · 2 |
| rush | 7/30 · 185.5 · 5164 | 7/30 · 185.5 · 5164 |

Only two of the 180 floor lines changed. Hands 16 rose from 17.6 to 21.0 minutes and bold 22 from 12.9 to 14.8. Both won with one knockout. This matches the trial.

### Part one · stopped at the gate

Part zero is `8a7883b`. This checkpoint adds catalog v4 layouts with stable spot keys, drawings, width and chance, room-level group permission, local tables and guaranteed crates. The deal places hidden things after the visible deal. Searches take the contents once, give practice per opened container and use Mara's speed, stamina and tier progression. Hunches read actual contents. The automated players now search at three containers per eight steps. Save version 18, with no catalog in a normal game. The existing settings registry and catalog readers were adapted to the new schema for the gate. The layout editor has not been started.

#### Checks and comparison

`npm run build` passed. `npm run floors` was byte-identical to the original census on seeds 1–200. Its current output covers visible placements. On 5,193 rooms there were 2,919 groups, 4,120 enemies, 96,248 XP, 2,802 budget finds and 3,218 supplies. Three floors were one group short. There were 18 retries and no emergency floor.

I also ran both generators against the same 200 seeds, using a git archive of `47faddf`. **200/200 matched individually** on the room data apart from the retired search fields and container layout, ways, door states, passages, groups, lying finds and supplies. The test stores the SHA-256 of the ordered projections. The divisor-one regression uses a separate hash from that archive including the visible deal and outgoing RNG. Setting every chance to zero left the visible deal and outgoing RNG unchanged. The ten new tests cover these comparisons, capacity at every width, shortfalls, placement, overrides, progression, upgrades and bare-room searches. All ten passed. The rewritten checks also cover actual hunch reads and opening a container once across reloads.

`npm run bot 30` · wins, mean minutes including timeouts, total knockouts

| Policy | 47faddf | Guard | Layouts |
|---|---:|---:|---:|
| careful | 30/30 · 13.2 · 1 | 30/30 · 13.2 · 1 | 30/30 · 12.7 · 1 |
| hands | 30/30 · 11.9 · 3 | 30/30 · 12.0 · 3 | 30/30 · 11.7 · 3 |
| tool | 30/30 · 13.9 · 2 | 30/30 · 13.9 · 2 | 30/30 · 13.6 · 1 |
| builder | 30/30 · 27.8 · 6 | 30/30 · 27.8 · 6 | 29/30 · 32.5 · 90 |
| bold | 30/30 · 9.8 · 2 | 30/30 · 9.8 · 2 | 29/30 · 16.6 · 372 |
| rush | 7/30 · 185.5 · 5164 | 7/30 · 185.5 · 5164 | 8/30 · 178.0 · 4942 |

I counted hidden placements directly across the 200 floors and recorded rewards and first gate entry via the careful player's advance callback on all 30 seeds.

| Measure | 47faddf | Planner trial | Layouts |
|---|---:|---:|---:|
| Containers per floor | 83.2 | 80.9 | 81.05 |
| Hidden finds / crates / draughts / spare | search rolls | 3.0 / 6.9 / 3.0 / 0.37 | 3.04 / 6.92 / 3.00 / 0.315 |
| Careful takes pieces / crates / draughts | 1.13 / 2.90 / 1.17 | 0.97 / 2.07 / 0.70 | 1.20 / 2.67 / 1.03 |
| Armour at gate | 7.6 | 7.7 | 8.03 |
| Searching at gate | 1.3 of 3 | 2.2 | 2.67 of 10 |
| Careful / hands / tool / builder / bold wins | 30 each | 30 each | 30 / 30 / 30 / 29 / 29 |
| Rush wins | 7 | 6 | 8 |

There were 16,210 containers, 608 hidden finds, 1,384 crates, 600 draughts, 63 spares and 200 pouches, with no shortfall on the defaults. Careful won seed 2 in 6.9 minutes at level 4 with 14 rooms cleared and seed 3 in 7.3 at level 4 with 13 cleared. Neither triggered the six-minute exception. Rush won seeds 2, 11, 17, 21, 24, 25, 26 and 29.

#### Failure traces

Room numbers here are zero-based simulation ids. I replayed through `play` with an advance callback recording room transitions, orders, vitals and the engaged groups before each knockout.

- **Bold 18** (deep, 98 steps, formerly won in 6.4 minutes). Route 0 → 1 → 5 → 1 → 0 → 1 → 5 → 6 → 2 → 6 → 3 → 6 → 9 → 13 → 16 → 19. Mara camps in plain room 19, searches it and opens the door to 26. The level 6 gatekeeper engages through the opening. First knockout at 254 seconds, still at step 8 in room 19, level 3, attack 13, armour 4. She wakes at step 4 of that room, closes the door, rests, targets 26 again at 275.5 seconds, opens the door and is knocked out at 293 seconds. The guard remembers room 19. The target is 26. **All 368 knockouts** in 240 minutes are in 19 against that gatekeeper. No entry into the gate hall. This is a separate failure from the builder's walk.
- **Builder 6** (block, 237 steps, formerly won in 55.3 minutes). Seven barricades, only the start camp, no crates left. Repeated approach 0 → 2 → 5 → 4 → 6 → 7 → 8 → 11 → 14 → 18 → 15 → 16 → 19. First knocked out at step 24 in 16 after 59.53 minutes by the level 6 gatekeeper in 19. The other 78 knockouts were in 19. Level 4, attack 15, armour 6, 5.4 stamina on the last gate entry and zero at defeat. 27 knockouts at the 120-minute check, 79 at the 240-minute bot cutoff. The exception requires this to be the only failed floor. With bold 18 also failing I kept 6–8 and did not try 4–6 or 8–10.

#### Whole test run and known wrong

`npm test` passed 510/518 across 37 files (31 files green), compared with 508/508 before and after the guard and 489/508 in the planner's throwaway trial. No limit, seed or unlisted test was changed. Eight failures remain.

| Check | Observed |
|---|---|
| `walls` | Builder 6, described above. Bold 18 is a separate bot failure outside this assertion. |
| `generation` · shaft | First at seed 4, room 14. The shaft is empty and has no group, but retains the initial legacy mark “ordinary” where the contract checks “bare”. 99 shafts with that legacy mark across 200 seeds. |
| `generation` · new content | The direct kind-only API can cast a library without a catalog record. The new lookup in fill then reads spots on an absent type. First at seed 3, room 13. Reproduced on 17/30 seeds with that extra kind. The normal 200 floors use catalog types. |
| `room-catalog` × 2 | The upgraded library is v4 where the test expects v3. A seed 12 tuned fixture carries save version 17, which restore rejects at 18. |
| `content-editor`, `room-editor` | Two malformed text checks try to replace a v3 header in v4 output. Both substitutions leave the valid export untouched. These are separate from the three listed room migration tests. |
| `editor` | 333 settings apart from the repeat divisor, expected 336. Removing clutter weights, density and cap, the old hidden draught roll and the store crate control removes ten. The new ranges and spare chance add seven. |

The focused layout test initially replaced the start room while leaving the original pending hunch batch attached. I cleared that stale batch in the synthetic setup before measuring bare-room searches and reran the tests.

#### Assumed by the builder

- A cell is four steps. Defaults cover all six possible widths. Each successively eligible spot fills a large gap. Drawings cycle in spatial order across the complete layout. Resolution takes the nearest unused interior step in spot order, with ties to the right. A room and spot id derive an independent chance stream.
- Depth for the spare means more than half the maximum room depth in joins. The original pickaxe still uses distance in steps. The gate hall is excluded even for guaranteed hidden placements. Always spots reserve their slots and may exceed the requested line, like sealed finds. An empty table reports a shortfall.
- A find's upgrade uses its actual dealt tier and the skill before opening. Practice then applies to the next share of work. No practice for a bare room. Legacy hand-built rooms without container records retain the earlier search path. The live generator advances past obsolete random draws to preserve the sequence for loose draughts and play.
- Guaranteed store crates belong to the room type. A room's enemy permission does not change where ordinary floor supplies can lie.

#### Stopped here

No work on the interactive room map, new sheets, measurements, full legacy-store handling, game panel or P1.14 review fixes. No tuned UI/save round trip, disabled-workbench build or browser shots at this gate. Director review and the next fix are pending.

### Fix round 1 · stopped at the full test gate

See [FIX-1 results](FIX-1.md#results) for the five changed lines, removed and added controls, comparison method, assumptions and first failing seed. Guard `8a28262`, one search path `b0131be`, missing layout `8f7a894`, catalog checks `fd0d9e7`.

The build passed. All 150 careful-policy games won. `npm run bot 30` matches the fix trial, with only the five predicted differences from `76f72f9`. Wins · mean minutes including timeouts · total knockouts

| Policy | 76f72f9 | Fix 1 |
|---|---:|---:|
| careful | 30/30 · 12.7 · 1 | 30/30 · 12.7 · 1 |
| hands | 30/30 · 11.7 · 3 | 30/30 · 11.8 · 3 |
| tool | 30/30 · 13.6 · 1 | 30/30 · 13.6 · 1 |
| builder | 29/30 · 32.5 · 90 | 30/30 · 26.9 · 10 |
| bold | 29/30 · 16.6 · 372 | 30/30 · 9.1 · 7 |
| rush | 8/30 · 178.0 · 4942 | 8/30 · 178.0 · 4942 |

The search cleanup preserved all 180 bot lines, the census and the 200 visible floors individually. The original layout and hidden-content means above remain unchanged. Hidden supplies stayed at 6–8.

`npm test` passed 520/521 in 38 files. The eight prior failures are gone. The one new failure is the P1.6 door fingerprint in `tests/doors.test.ts:43`. The first mismatch is seed 1, before any player action. I changed the frozen test generator's serialized search records. Replaying all 30 historical seeds against `8a28262` confirmed identical door states and identical data outside those search fields, but different full fingerprints on all 30. No expected hash was changed. The original door test is unchanged. Parts two and three remain unbuilt.

### Fix round 2 · gate and completion

Merged main's fix note at `1f0fe40` into the stage branch in `2a6e678`. The gate repair is `8b373db`. The frozen generator owns its original records and only converts at the handoff to play. No edit to the game, bot, door test or fingerprints for this repair. All 30 historical hashes and door states matched, 26/26 door tests passed unchanged and the whole suite passed 521/521. The 180 bot floor lines and the entire output matched `db86094` byte for byte.

**Built in `81f6be8`.** The map and inspector edit the same shared layout. The sample resolves all eligible spots, while a generated room shows its actual rolls and named contents. Added drag, width preview, spot rows and fields, add, remove, Delete, undo and redo. The sheet includes enemy permissions and overrides, guaranteed crates and containers per room. Budgets measures hidden placements and container counts. Tables include room dependents, replacement and hidden draws. The outline, map and census distinguish hidden things. Mara's Searching controls are separate from her base level progression. P1.14 stores and text get first layouts and retired-value notices.

Small budget shortages now appear as notes. Larger or frequent ones give one summary per budget with means and cause. Table refusals clear on acceptance or Save, and budget ranges read in words. In play, drawings come from the spots. Search progress uses the actual price and display clock. A bare room has a ground action with no container marker. The panel shows Searching out of the configured limit.

#### Measurements

The original trial comparison above still holds. All 200 visible floor projections independently matched the archived `47faddf` generator again. No change in `src/sim` or automated players this round. The expanded census includes 5,193 rooms, 2,919 of 2,922 groups, 4,120 enemies, 96,248 XP, 2,802 budget finds and 3,218 lying supplies. Seeds 4, 13 and 32 lack one group each. There were 18 rebuilds and no emergency floor.

| Measure | Original trial | Final |
|---|---:|---:|
| Containers per floor | 80.9 | 81.05 (16,210 total, 45–123) |
| Hidden finds / crates / draughts / spare | 3.0 / 6.9 / 3.0 / 0.37 | 3.04 / 6.92 / 3.00 / 0.315 |
| Careful takes pieces / crates / draughts | 0.97 / 2.07 / 0.70 | 1.20 / 2.67 / 1.03 |
| Armour / Searching at gate | 7.7 / 2.2 | 8.03 / 2.67 |
| Five careful policies | 150/150 | 150/150 |
| Rush | 6/30 | 8/30 |

The final results match all six rows of the FIX-1 guard trial and `db86094`. Wins, mean minutes including timeouts and total knockouts follow.

| Policy | FIX-1 trial | FIX-2 |
|---|---:|---:|
| careful | 30/30 · 12.7 · 1 | 30/30 · 12.7 · 1 |
| hands | 30/30 · 11.8 · 3 | 30/30 · 11.8 · 3 |
| tool | 30/30 · 13.6 · 1 | 30/30 · 13.6 · 1 |
| builder | 30/30 · 26.9 · 10 | 30/30 · 26.9 · 10 |
| bold | 30/30 · 9.1 · 7 | 30/30 · 9.1 · 7 |
| rush | 8/30 · 178.0 · 4942 | 8/30 · 178.0 · 4942 |

#### Verification

- The standard build and type check passed. The disabled build passed with `VITE_WORKBENCH=0`. The resulting JS and CSS contained none of the workbench selectors, storage keys or layout control strings checked.
- Final whole `npm test` passed 525/525 across 39 files. Added four editor tests for old stores and text, table replacement and undo, saved-only replay with a hidden table draw, and the note boundary. Also reran both room and layout editor files after the last map polish, 20/20. No time limit changed. Earlier iterations exposed a misplaced group of Searching fields on the base sheet, a CLI header edited mid-run and a five-second test timing out under competing Chrome runs. The final complete run passed with the original limits.
- `npm run floors` on 200 seeds gave 608 hidden finds, 1,384 crates, 600 draughts, 63 spare pickaxes and 200 pouches. A separate `npm run floors -- --set` used exported v4 text with a kitchen layout, a local boots table, Mara at eight containers per level and spare chance 100%. The full CLI report matched direct generation, including 204 kitchens and 200 spare pickaxes.
- The browser checks retain the exact control and issue counts for the changed interface. The floor has 242 floor fields (245 minus ten retired plus seven added), including 15 budget inputs. The issue checks now require 1, 0, 1 plus separate evidence of notes. In the play-notes setup the boxes must exist before observation queues hunches. No click, seed or assertion was dropped.
- On 1440×900, 1280×720 and 820×700, exercised a kitchen sample and seed 121 room 4, two widths, pointer drag, add, keyboard and button removal, undo, redo, local table Open, saving and a guaranteed find. The hand-added sack drew a cleaver from the copied table. Tuned time advanced, the room reloaded with identical contents and the normal save matched byte for byte after reload and exit. Both level-five progress rings read 50% at half time, with two boxes and with none.
- Full `npm run shot` ran 25 suites. Three needed reruns. A loose item covered the bare search target in p08-show. In p16-play-notes, the fixture removed boxes after observation, leaving two queued hunches for missing spots on seed 7. In p18-hunch, rebuilding the preview during a page load produced a 404, a storage exception and a timeout. Each affected suite passed in full on rerun. Across the final results 25/25 passed with 912 PNGs and zero application warnings or errors. The existing harness separately reported 100 SwiftShader ReadPixels stalls, four per suite. No change to the harness or its allowances.

#### Assumed by the builder

- A new spot starts as an ordinary crate at 100% chance, with the current width as its minimum and the floor's loot table. Place is edited as a percentage. Add and drag reserve the steps used by both the full sample and the current roll. This protects the other spots when a chance misses. A drag commits once on release.
- A local table is listed once per room type even if several spots use it. A room's explicit override stays recorded when groups are switched off. The frequency is measured from actual group homes and actual finds. Hidden crate counts are separate from supplies at opening.
- The note threshold is strictly below 10% of floors and every gap must be one. The means are over all 200 floors. A refusal keeps the accepted value.
- The extra Searching controls use integer inputs with limits of 1–100 for the level cap and the two intervals, 0–99 for the per-level saving and 0–100 for tier chance. The catalog also rejects a total saving of 100% or more.
- A room without a container keeps the existing bare-ground search interaction. Its view anchor prefers a free interior step, avoiding camp and floor items. Simulation positions and search rules are unchanged.

#### Known wrong and remaining

No outstanding failed check after the targeted reruns. The full capture command itself exited nonzero on its original run. The suite results above combine that run and the reruns. This was software Chrome, with the driver diagnostics reported above. Hardware rendering and director acceptance are unverified. The existing rush policy still times out on 22 floors. The three group shortages are visible as notes. No tuning. Lying objects and groups remain read-only on the room map as specified.

## Deliver

One report: what changed, what was checked and how, the numbers against the trial's table, what is not done, what is known to be wrong, the assumptions made. Push the branch. No merge, no pull request.

**Verdict (2026-12-28)**: accepted by Gilad with P1.6 to P1.18 together ("Accept and merge to main"), after playing the build at `ce090bb`; his six notes for what comes next are in [PLAY-1](../P1.18/PLAY-1.md).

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

Built: not yet
Results:
Known wrong:
Verdict: not played yet

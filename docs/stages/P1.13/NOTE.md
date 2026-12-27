# P1.13: Room types as saved types, shared by every floor type

Question this stage answers (a tool has no fun question): can the director make a new kind of room, say where it may stand and what it likes to stand beside, put it on a floor type, and see it turn up on the next floor he plays?

Builder: Codex. Branch `stage/p1.13-room-types`, cut from the tip of `stage/p1.12-content`. His words of 2026-12-13: "I also don't see any ways to create new types (room,enemies,floors,etc.), save/delete types, browse, etc.", "Double tapping a room in the floor map should open that room in the inspector so I can visually edit a room. I want this to be a heirarchy; dungeon map, floor map, room map, with the ability to move between them in context", "Let's keep going, I'll do a full review with the full feature set". Background: the [plan](../../reference/PLAN-2026-12-13-workbench.md) (fourth pass, rule 2, and the fifth), the [P1.12 review](../P1.12/REVIEW.md), the P1.12 [note](../P1.12/NOTE.md) for the catalog.

**No play rule changes and no change to the game's own values.** With nothing saved in the workbench, the game, the tests, the census and the automated players behave exactly as on the branch's starting commit.

Two parts with a gate, as in P1.12. **Commit part one by itself, with its results written below, before starting part two.** If part one cannot hold the checks, or the normal save's version would have to move, stop there and report.

## Who owns what, after this stage

Today every value of a room type sits on the floor type (`kinds.N.*` under "Room types", `pairs` under "Neighbour rules"), and the code reads `kinds` and `pairs` from `src/sim/plans.ts` by name.

- **A room type** (shared by every floor type) owns its name, its drawing, its size (width and height ranges), where it may stand (dead ends only; how many rooms from the start at least) and its neighbour rules.
- **A neighbour rule** is one record between two room types, the same on every floor type, reached from either room type.
- **A floor type** keeps how often: the weight, "At least" and "At most" of each room type in its mix, and the counts of the rooms that are always placed.

## Part one: room types in the catalog, same game

1. **Room types and neighbour rules join the catalog** of P1.12 (a new catalog version; version 1 still loads). Today's names stay as ids (`kitchen`, `sealed room`); the order of room types is part of the catalog, because the cast draws in that order.
2. **Generation builds its list from both owners**: the catalog's room types, with the floor type's weight and counts. A game keeps the catalog it was created with, as in P1.12; a room in a tuned run finds its look and its name through that catalog.
3. **Checked on load**: a size that fits no box of any building layout (the check `checkFloorData` has today), a neighbour rule naming a room type that is gone, the six room types the code names missing (start room, gate hall, store room, sealed room, shaft, and the plain room that fills what nothing else fits).

## Part two: the sheet, making and deleting, and the way in

One finished step at a time, in this order; if time or risk runs out, stop after a finished step, keep the unfinished one off the screen and say so.

4. **The room type's sheet**, on the same frame as an enemy's: Viewing and Editing lines ("kitchen · shared by every floor type"), Save, Save as new, Throw away edits, undo and redo. On it: the name and drawing; width (cells of four steps) and height (half-storeys), each a range with two thumbs, beside a to-scale outline of the smallest and the largest room it can be; "Only at a dead end" (switch); "Rooms from the start, at least" (stepper); its neighbour rules; "On floor types"; "Where it turns up" (this seed, pressable, and the 200 census seeds).
5. **Neighbour rules on the sheet.** Each reads "beside dining hall · 6 times as likely" or "never beside kitchen", with a multiplier control (0 is never), a remove button, and "+ Add rule…" that picks the other room type from a list with search. A rule shows on both room types' sheets and is one unsaved thing. The floor type's "Neighbour rules" section goes.
6. **"On floor types"** lists every floor type with this room type's weight, at least and at most there; pressing one opens that floor type at its mix row. The floor type's "Room types" section goes; its Room mix stays as built, and the always-placed rooms get their counts as steppers where the code allows more than one answer (the start room and the gate hall stay at exactly one).
7. **The way in.** Pressing a room once selects it as today and shows: "This room" (facts), its row in the floor type's mix (editing the floor type), then a short read-only summary of its room type with "Open room type". **Pressing a room twice opens its room type's sheet** (today it only frames the room; framing stays on the button). Back returns to the room. The Browser's Room types tab becomes a table like Enemies: drawing, name, size, place, how many floor types use it, with Duplicate, Rename, Delete.
8. **Making.** New is a copy: Save as new, or Duplicate. The copy has its own id that never changes, a typed name, the drawing and the in-game look of its source, and a copy of its source's neighbour rules. **It joins the floor type on show at its source's weight there, and no other floor type**; the copy and that link are saved together, and the message says so. Elsewhere it sits under "Not on this floor type". The drawing can be changed to any of the existing ones.
9. **Deleting.** Delete lists what depends on it (floor types that weigh it or count it, neighbour rules, rooms on this seed) and offers a replacement or cancel; unused room types go at once, with undo. The six the code names cannot be deleted and say why; their sizes and rules can be edited.
10. **Old floor types and old text.** A stored floor type or a pasted text that changed a room type's size, place or a neighbour rule keeps its floors: it gets its own copies of the room types it changed, named for it ("kitchen · Old words"), and uses them in its mix. If a case cannot be kept exactly, it is listed in the status button as "no longer applies" with the old value. Nothing is dropped silently.
11. **Problems.** A room type on a floor type's mix that fits no box of that floor type's layouts, and a room type no floor type uses, are listed.
12. **Text.** Copy changes carries room types and neighbour rules as it carries enemies; Paste and `npm run floors -- --set` read it and every older text.
13. **The room map, to look at.** Opening a room (twice on the map or in the outline) also swaps the middle pane from the floor to that room, drawn large and to scale: its box in steps and storeys; each way out on the edge where it is (door, ladder, stairs, hatch, wall, rubble), naming the room beyond and pressable to go there; the container steps and the camp or gate step from the game's own placement; and what this seed put in it (enemies, finds, supplies), at a spot where the generator gives one and in a row beside the room where it does not. The path reads floor type, seed, room, each part pressable; Back and the path return to the floor at the same place and zoom. From the Browser a room type opens as a sample at a size he picks within its range, with no seed and no contents. Nothing is edited on the room map in this build.

## Also, from the P1.12 review

14. Enemies go by their game name ("Tunnel rat") in the table, the sheet, the Editing line, the outline and the census; a made thing goes by its typed name everywhere, never by `custom1`.
15. The Browser stays open when a delete or a rename is confirmed from it, and undo redraws its table.
16. Content numbers get a useful range, refused at the field like floor values (the builder proposes the ranges and lists them).
17. A delete with a replacement says what took its place, and on which floor types.
18. Pasting text that carries only content makes no floor type.

## Out of scope

What is in a room: layouts, spots, loot tables, enemy tables, budgets, drops, and placing or editing anything on the room map. A made room type is filled like any ordinary room. New drawings or in-game art. A dungeon of several floors. The building layouts (`plans`). Any new dependency. Any change to the game's own values.

## Checks

- **Part one, same game:** `npm test`; `npm run bot 30` identical line for line to the starting commit; `npm run floors` identical; floors for seeds 1 to 200 identical floor by floor; the full `npm run shot`; a flag-off build has none of the workbench; the normal save byte for byte the same around a tuned run, and a P1.12 tuned run still restores.
- **Catalog:** each refusal in item 3 has a test; a version 1 catalog, a P1.12 store and a P1.12 text load and give the floors they gave.
- **Old values (item 10):** stored floor types and texts that (a) changed a room type's width, (b) made a room type dead-end only, (c) changed a neighbour rule, give the same floors for seeds 1 to 200 before and after, or are listed as "no longer applies"; say which.
- **Draw order:** a copy made and deleted returns the same floors; renaming changes none; sorting the Browser changes none.
- **Live values:** every control on the sheet changes something measurable on 200 seeds.
- **A made room in play:** make a room type, raise its weight, Play this floor, walk into one; it has its source's look and its typed name wherever a room is named; reload keeps it; the normal game never sees it.
- **Delete:** each protected room type refuses with its reason; deleting a used one with a replacement leaves every floor type valid.
- `npm run build`, then captures by real clicks at 1440 by 900, 1280 by 720 and 820 by 700: the sheet at rest and with a draft, the size outline, a rule added and removed seen from both room types, the table, a room pressed once and twice, the room map with its ways out and a sample from the Browser, Save as new with its message, a delete with dependents, a made room on the map and in a tuned run.
- A warning or a console error is a defect.

## Assumed by the planner (say if any is wrong)

1. **A room type owns its size, its place and its neighbours; a floor type owns how often.**
2. **Neighbour rules are shared**: one rule between two room types, the same on every floor type.
3. **A new room type is a copy, drawn as its source, added to the floor type on show and to no other.**
4. **The six room types the code names can be tuned, not deleted.**
5. **A made room is filled like any ordinary room** until "what is in a room".
6. **Pressing a room twice opens the room**: its room type's sheet in the inspector and the room itself, large, in the middle, to look at. Placing and editing things on it comes with "what is in a room".
7. **Old per-floor sizes and rules become that floor type's own copies**; nothing is dropped silently.

## Deliver

Push the branch, fill in the section below (part one's results first, with its commit), report. Do not merge, and do not edit STATUS or DECISIONS; list what you had to choose under "Assumed by the builder".

---

## Built

### Part one

Started from `5e9dd4c` and merged main `9c21f7e` for the docs in `440bc16`. Catalog v2 contains 17 room types in cast order and nine undirected rules. A floor binds counts and weights by id. The running catalog owns the name and drawing. Version 1 libraries, text and tuned runs still load. The normal game keeps save version 16 and has no catalog in its save.

### Part two · `08a7971` through `6c6bbbc`

- Shared sheets for names, drawings, scaled size limits, placement and neighbour rules. Save or discard a rule from either end. The sheet links to each floor's mix, occurrences on this seed and a count across 200 seeds. Floor types keep the mix and the fixed counts.
- One press selects the room, its mix and its summary. A second opens the room map and the sheet. The frame button still zooms. The Browser compares types and opens an empty sample. Actual rooms have numbered exits, container positions, camp or gate, enemies, finds and supplies.
- Save as new and Duplicate make an ordinary room and link it to one floor in a single write. Delete shows floor, rule and seed dependencies. The six roles explain why they must stay. Added migration, Problems and v2 exchange through Paste and `npm run floors -- --set`.
- P1.12 findings 14–18 are in. Game names and typed names are used throughout the editor. Browser rename, delete and undo keep the table open and up to date. The confirmation names the replacement and affected floors. Out-of-range edits restore the previous value and explain the limit at the field. Content alone adds no floor.
- No room contents editor, map edits, building layout changes, new art, dependencies or changes to the game's own values.

## Results

### Part one · `0563805` (committed before the sheet)

- P1.12 baseline 462/462. Gate 475/475 tests in 31 files, with 13 new checks. Production and flag-off builds passed. Checked the flag-off bundle and Chrome for workbench markers, Dev and the backquote route.
- `npm run bot 30` matched all 215 lines byte for byte. Hands, tool, builder and rush finished 30, 30, 30 and 9 of 30 in 11.8, 14.4, 27.3 and 171.3 minutes. Careful and bold both finished 30/30 with 126.3 and 163.6 end viewers. `npm run floors` matched all 161 lines. Mean tries 1.09. Rebuilt 18/200, emergency 0, forced fallback 0/5193.
- Seeds 1–200 matched all 200 SHA-256 hashes of complete generated floors and random state. Compared normal game states with an archive of the P1.12 commit at creation and eight seconds later, 400/400 identical. Four P1.12 stores and matching texts gave 1,600/1,600 matching floors before the editor migration.
- Chrome resumed an archived P1.12 v1 tuned run at seed 121, then reloaded it with the same rooms, health and time. The normal seed 12 save was identical through Leave, all 24,440 bytes.
- Full `npm run shot` passed 22/22 suites, 740 pictures, no warnings or console errors. Inspected samples from the suites. Evidence stays local in `artifacts/c/` including `comparisons.md`, `captures.csv` and `archive.png`.

### Part two · `6c6bbbc`

- `npm test` passed 492/492 in 32 files. Both builds passed. The flag-off bundle contains no editor markers. The final bot and census matched the starting commit byte for byte again, 215 and 161 lines. All 200 floor and random-state hashes still match.
- Old store **and** paste, seeds 1–200 each. Kitchen minimum width 3, kitchen dead-end only and the kitchen to dining hall multiplier 11 each matched 200/200 per route. Compared entire generated floors after substituting only the old ids for their new copy ids. Also compared archived P1.12 output for the width, shared weights and the rule. P1.12 exposed the dead-end switch only on the already dead-end sealed room. Turning that off is the separate exception below. Verified v1 paste into a library with an existing copy and a draft rule.
- Renaming, sorting all five columns in both directions and making then deleting a copy preserved 200/200 draws. Protected deletes refused for all six reasons. Replacement validated on both floors. Saved v2 text round-tripped 200/200. The CLI read old and new text. Galley appeared 283 times on 146 floors in the CLI fixture.
- Kitchen occurred on 141/200 floors. Raising minimum width to 3 gave 104, lowering maximum width to 3 gave 126, lowering minimum height to 1 gave 152 and raising maximum height to 3 gave 172. Dead ends gave 54 and minimum distance 8 gave 76. Weight 12 gave 187. Kitchen–closet edges went from 19 to 0 with never and to 101 at ×7. Setting stores to three raised the count from 400 to 600. Renaming or switching drawings changed all 204 kitchen labels or looks respectively. Local evidence in `artifacts/c/controls.json`.
- `npm run shot` on the final code ran the three editor suites. All passed, 196 workbench + 66 content + 69 rooms = 331 PNGs, no warnings or console errors. Inspected the room captures from 1440×900, 1280×720 and 820×700. The workbench also passed the 390×844 keyboard route. The footer read `Prototype build 6c6bbbc (2026-12-14 14:26 UTC)`. Local results are in `artifacts/c/finalRooms.log` and `artifacts/shots/`.
- Seed 121, kitchen #4 to plain room #5 by hatch, Back and path with the same floor view box. Checked every exit and hidden passage at both ends across 200 seeds. Seed 7, copied kitchen as Galley, raised weight from 4 to 40, saved, entered room #5 in tuned play and reloaded there with its name and kitchen look. Leave restored the normal game without a catalog. Its save stayed byte-identical.
- Extra docs check passed on a Git archive with LF. In this Windows checkout the same check reports two byte caps because CRLF adds 44 bytes to STATUS and 55 to DECISIONS. Both files match main.

## Assumed by the builder

- Keep the six original roles tied to their ids. A drawing controls appearance only. Width and height use the generator's existing integer ranges. A rule with identical endpoints is allowed. A reversed duplicate is refused.
- Validation against the game's possible boxes belongs to the catalog. The particular floor type's layout gets a separate check. Emergency floors use the game's original geometry and the running catalog for enemies and finds.

- A sheet owns all incident rules. Save as new takes the draft and restores the source. Duplicate takes the saved source. A source with a positive weight passes it on. For a fixed or disabled source I used 1 so the copy actually joins this floor. A self-rule stays a self-rule on the copy. Counts stay on the floor. Made rooms default to zero minimum and no effective cap up to the floor editor's 60-room limit.
- On delete, existing replacement weights and rules win conflicts. A disabled replacement inherits the old weight. A copied room can also inherit counts when disabled. Preview and saved dependencies both count. Undo restores the whole change. Replacements come from the weighted mix, including the plain room.
- Older local settings get copies immediately after the source's draw slot with its old count limits. A changed pair gets copies of both ordinary ends. The source's weight is zeroed on that floor. V1 text leaves existing shared room records and draft rules in place. V2 carries the ordered room array and pair array when changed, so the CLI can reproduce draw order. Machine ids remain in exchange data.
- A floor-specific mismatch is a problem if that floor uses the type. A size impossible everywhere, an invalid catalog or a change that exhausts seed 1 is refused. A shaft is packed by the building. Start distance is always zero. Those controls are omitted where they would have no effect.
- Map units are four steps per cell and eight per storey. Floor exits have a matching numbered key. Enemies use the game's first frame on a detached floor. A shared position gets a count. Finds and supplies without a step are listed separately. Sample dimensions start at the minimum, change only the view and carry no seed or inhabitants.
- Editor ranges below apply to new edits. Older valid catalogs keep their stored values. Levels, tiers, hands and group share retain their existing limits. Room size uses width 1–6 and height 1–12 subject to fit. Distance is 0–34 and neighbour strength 0–20.

| Field | Allowed |
| --- | --- |
| Equipment attack, defence, stamina / sight / tool uses | 0–50 / 0–32 / 1–50 |
| Enemy health × / attack × | 0.01–5 / 0–5 in hundredths |
| Reach / difficulty | 0–64 / 0–20 |
| Mara and enemy health base / gain | 0–200 / 0–50 |
| Mara and enemy XP base / gain | 0–200 / 0–100 |
| Mara stamina / gain / supplies | 1–200 / 0–50 / 0–30 |
| Enemy attack base / gain | 0–50 / 0–20 |

Enemy base lines use tenths, group share hundredths. The other new limits use whole numbers. The existing positive totals and dependent checks still apply.

## Known wrong

Old local placement or size overrides on the six special roles cannot become ordinary copies and retain the role. They appear as “no longer applies” with the old value. In the archived sealed-room example, `kinds.3.deadEnd = false` matched only 1/200 seeds after migration on each route. This is not an exact conversion. The switch remains editable on the shared sheet.

The existing play link is unchanged. To review this build locally open Dev, set seed 121 and press kitchen #4 twice. Follow exit 1 and use Back. To review a copy, save kitchen as Galley on a clean Standard floor, set its weight to 40, save the floor and try seed 7. Director review is pending.

**Verdict (2026-12-28)**: accepted by Gilad with P1.6 to P1.18 together ("Accept and merge to main"), after playing the build at `ce090bb`; his six notes for what comes next are in [PLAY-1](../P1.18/PLAY-1.md).

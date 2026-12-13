# P1.11: The room mix on the floor type (build A2), with the P1.10 review fixes

Question this stage answers (a tool has no fun question): can the director give a floor its character from one section, and see at once what each weight does to 200 floors?

Builder: Codex. Branch `stage/p1.11-room-mix`, cut from the tip of `stage/p1.10-workbench-editor`. His words of 2026-12-13, after P1.10 was delivered: "Let's keep going, I'll do a full review with the full feature set". Background: the [plan](../../reference/PLAN-2026-12-13-workbench.md) (fifth pass), the [P1.10 review](../P1.10/REVIEW.md), his notes ([PLAY-1](../P1.9/PLAY-1.md)).

**No play rule changes and no change to the game's defaults.** With no floor type applied, the game, the tests, the census and the automated players behave exactly as on the branch's starting commit.

## Scope

### First, from the P1.10 review

1. **Rooms are not told apart by colour** (his note: "let's just do icons in the map key"). On the map every room has one neutral fill and carries its room type's drawing, the same one the outline uses, with the name when there is space. Colour is kept for state only: the selected room, rooms lit by a total. A layer that shades rooms (levels, distance) also writes its number in the room. The key lists the drawings.
2. **The editor's checks run in `npm test`.** Move what `tools/test-editor.mjs` checks into `tests/`, so the count rises above 402.
3. **A read-only sheet says so.** While a sheet (Mara, an enemy, equipment, a room type) is on top, the Editing line reads "Read only · from the game's code" and the Save row is hidden. A sheet is a step in the history: Back closes it.
4. **The Browser stays open** when a sheet opens from it, until he closes it.
5. Small: "1 problem", not "1 problems". The seed on show survives a reload, as the draft does. A floor type's card says when it differs from the game.

### Then, the room mix

6. **One section, "Room mix", on the floor type**, straight after Building. One row for each room type the cast may choose (today: every kind with a weight): its drawing and name; a weight as a slider and a number, 0 to 50 in steps of 0.1; its share of the weights as a bar; and, measured on the 200 census seeds, the share of floors that have one and the mean per floor. Where a room type has a most or a least on a floor today, those sit in the same row as steppers.
7. **Numbers replace the weight words.** The "Room frequency" section and the word choices leave the screen. A floor type's numbers are the words resolved through its own word table, so a stored P1.9 or P1.10 floor type that changed a word's number or a room's word gives exactly the floors it gave before. The cast already takes a number for a kind's weight (`floorgen.ts` reads `typeof k.weight==='number'`), so no change under `src/sim` is expected. If one turns out to be needed, stop and say so in the report before making it.
8. **Out of the mix and back.** An x on a row sets the weight to 0 and moves the row to "Not on this floor type". "+ Add room type…" opens a list with search and puts one back at the game's weight. Undo covers both.
9. **Rooms the cast does not choose** (start room, gate hall, store room, sealed room, shaft) are listed under "Always placed" with the counts they have today, and cannot be removed. Plain room is marked as the room that fills what nothing else fits.
10. **With a room selected**, its row from the mix comes first under "kitchen on Standard floor", then its size and the rest as today.
11. **Problems.** A room type with a weight above 0 that turns up on none of the 200 seeds is listed as a problem, "never turns up on 200 seeds". The census does not record why today; add the reason only if the cast trace can give it cheaply (no box of its size, a neighbour rule, its count), and otherwise say only that.
12. **Text.** Copy changes writes a changed mix weight as a number on today's id (`kinds.10.weight = 6  # …`). Paste and `npm run floors -- --set` read numbers, the old words, and old `weights.*` lines.
13. **Keyed by name inside the tool.** The mix is held by room type name, not by position, so a later build can add room types. The copied text keeps today's ids.

## Out of scope

Room types shared between floor types, and making or deleting room types (the content build). Editing enemies, equipment or Mara. Loot tables, enemy tables, budgets, room layouts, drops. A dungeon of several floors. Any new dependency. Any tuning of the defaults.

## Checks

- **Nothing changed for play:** `npm test`; `npm run bot 30` identical line for line to the starting commit; `npm run floors` prints the same census.
- **The mix gives the same floors:** for the game's values and for stored floor types that (a) change a word's number, (b) change a room's word, (c) set a room to "never", the floors for seeds 1 to 200 are the same floor by floor before and after the conversion, not only in the census.
- **Text:** the same floor type written as numbers and as old words gives identical reports through `--set`.
- **Out and back:** removing a room type and adding it back returns the game's weight and the same floors.
- **Values:** every description still sits in exactly one section; "every value is live" passes with the mix as numbers.
- **`npm test` includes the editor checks.**
- `npm run build`, then captures by real clicks at 1440 by 900, 1280 by 720 and 820 by 700: the map at Fit and near, rooms neutral with drawings, a room selected, a total pressed; the key; the mix with a changed row and its figures; a row removed and added back; the "never turns up" problem; a sheet open with the Browser still open and the Editing line reading read only. The full `npm run shot` still passes.
- A warning or a console error is a defect.

## Assumed by the planner (say if any is wrong)

1. **A room type's other values stay with the floor type in this build.** P1.10's note said shared room types came next; they now come with the content build, together with making room types. Sharing them before he can copy one would stop him comparing two candidate floors that differ in a room's size.
2. The least and most of a room type stay beside its weight on the floor type.
3. The words (common, uncommon, rare, very rare, never) are gone from the screen; a number says it.
4. Neutral rooms with drawings; colour only for state.

## Deliver

Push the branch, fill in the section below, report. Do not merge, and do not edit STATUS or DECISIONS; list what you had to choose under "Assumed by the builder".

---

Built: not yet
Results:
Known wrong:
Verdict: not played yet

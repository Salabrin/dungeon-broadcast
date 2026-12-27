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

## Built

Started at `f1851bb` on P1.10. The [brief on main](https://github.com/Salabrin/dungeon-broadcast/blob/fdcad6c/docs/stages/P1.11/NOTE.md) links to the planner's review and background.

- `baa36e9` addresses all five review items. Map, key, outline and Browser use the same 17 drawings. Neutral rooms show selection and totals, and both shaded layers include numbers. Editor checks run in Vitest. Sheets identify their source, hide Save and ignore Ctrl+S. Back closes a sheet and the Browser stays available for comparison. The problem count, reload seed and floor cards are fixed.
- `d4f84f5` adds Room mix after Building. Twelve weighted rows have numeric controls, raw shares, measured frequency and mean, and any existing count bounds. Five placed kinds have counts and no remove button. Selecting a weighted room puts its row ahead of its size. Zero moves it out. Search brings it back. Both actions support Undo. A positive weight with no appearances gives a problem that opens the setting.
- P1.9 and P1.10 floor types, recovery, Paste and the census CLI resolve old words. Copy changes still reads saved values and writes numeric overrides on the existing ids. No changes to simulation, defaults, play, packages or the later content and multi-floor tools.

Try seed 12. Set kitchen to 6, then set At most to 0 and open the problem. Undo, remove kitchen and search for it in Add room type. Compare two enemies in the Browser, then press Back.

## Results

- Recorded `npm test`, `npm run bot 30` and `npm run floors` before editing. Tests rose from 402/402 in 26 files to 414/414 in 28, with four editor and eight mix cases. Every one of the 336 descriptions has one control and a generator read. The five legacy word inputs still have read probes. Two tests hit five seconds during a concurrent bot and capture run. The two files passed 21/21 on retry, then the full suite passed with `npm test -- --maxWorkers=3` and again with plain `npm test` after captures finished. No timeout or assertion was relaxed.
- Bot and census logs match byte for byte, including all 215 and 161 lines respectively. Both runs gave the following results.

| Check | P1.10 | A2 |
|---|---|---|
| Hands, finished and minutes | 30/30 · 11.8 | 30/30 · 11.8 |
| Tool | 30/30 · 14.4 | 30/30 · 14.4 |
| Builder | 30/30 · 27.3 | 30/30 · 27.3 |
| Rush | 9/30 · 171.3 | 9/30 · 171.3 |
| Careful, finished and end viewers | 30/30 · 126.3 | 30/30 · 126.3 |
| Bold | 30/30 · 163.6 | 30/30 · 163.6 |
| Census | Mean tries 1.09. Rebuilt 18/200. Emergency floors 0. Forced fallback 0/5193 boxes (0.00%). | Mean tries 1.09. Rebuilt 18/200. Emergency floors 0. Forced fallback 0/5193 boxes (0.00%). |

- Before and after the conversion, hashed each complete serialized generated floor for seeds 1–200. Matched 1,000/1,000 across defaults, common = 5, kitchen using common, bunk room set to never, and a combined case with changed common, very rare, kitchen, bunk room and deep building. Vitest also loads both storage versions, compares full floors with numeric weights against the word inputs, and proves 200/200 after removing and restoring kitchen.
- Old and numeric `--set` reports matched all 157 lines after the npm header with the input filename. Chrome loaded a v2 kitchen saved at 6 with a draft at 8, copied 6, then saved 8 by name without changing v2. An inactive type's missing kitchen appeared in Problems. With all 12 weights zero, every bar read 0% and plain rooms still filled the floor. Adding only kitchen gave it 100% of the weight. Chrome accepted 0.1 and 50 and refused 50.1.
- `npm run build` and `npm run docs:check` passed. A separate build with `VITE_WORKBENCH=0` excluded the editor and stayed closed through #dev and backquote.
- Full `npm run shot` passed 21/21 suites in Chrome on an RTX 3080 at 1×. The 677 captures include 196 workbench pictures. No warnings or console errors. Normal saves stayed byte-identical and the stale tuned run was rejected. Reviewed the workbench contact sheets and individual captures from clicks at 1440×900, 1280×720 and 820×700 and keyboard use at 390×844. Adjusted the plain room drawing and compact label spacing during review. On the captured Study floor type, kitchen at 6 showed 8.1% of the weight, 78.00% of floors and 1.20 per floor. At most 0 produced one problem.
- Tested footer `Prototype build d4f84f5 (2026-12-13 17:52 UTC)`. Local evidence stays in `artifacts/a2/` (including `paired.md`, both floor hash lists and `captures.csv`) and `artifacts/shots/p19-workbench-2026-12-13T18-01-20-590Z/`. The shared play link still points to P1.10.

## Assumed by the builder

- All four planner assumptions stand. Room sizes and rules remain local to each floor type. Room mix starts open, then respects saved folds. A selected room shows its own controls. The floor view holds the full list, the searchable Add dialog and Always placed.
- Drawings carry identity when names would be smaller than 10 pixels or another layer needs the space. The seed belongs to this tab across reloads. Comparing several sheets occupies one history step. Floor cards describe the current preview.
- The tool stores sparse edits by room name for weight and mix bounds. The mix maps back to positional ids for exchange and generator data. Storage prefers v3, then v2, then v1 and leaves old stores intact. Resolve each saved set and recovery separately, using its complete word table regardless of line order. Explicit numbers win. Unchanged values inherit the game.
- Remove and entering zero have the same effect on random choices. Add restores only the game weight, retaining bounds and other edits. Plain room can still fill unmatched space. Always placed shows configured counts or ranges and the actual seed count. Shaft follows packing.
- Bars divide by the total before eligibility or neighbour rules. Measured means include all 200 floors, even those with zero. Count the active preview first and check other types in the background. The missing-room problem is advisory. The trace does not establish why all candidate sites failed, so the message states only what was observed.

## Known wrong

Drawings can be very small in the 12-seed gallery and on dense maps at Fit. Open a seed or frame a room for detail. Narrow screens stack the panes and need scrolling. Existing in-game phone label overlaps remain outside A2. The director has yet to judge how quickly the mix can be tuned.

**Verdict (2026-12-28)**: accepted by Gilad with P1.6 to P1.18 together ("Accept and merge to main"), after playing the build at `ce090bb`; his six notes for what comes next are in [PLAY-1](../P1.18/PLAY-1.md).

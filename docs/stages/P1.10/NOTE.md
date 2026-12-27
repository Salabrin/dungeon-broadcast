# P1.10: The workbench as an editor (build A1)

Question this stage answers (a tool has no fun question): does the director always know where he is, what he is editing and what Save will change, and can he tune a floor faster than in P1.9's folding list?

Builder: Codex. Branch `stage/p1.10-workbench-editor`, cut from the tip of `stage/p1.9-workbench`. His pick of 2026-12-13: "Brief build A1 now". Background: his notes ([PLAY-1](../P1.9/PLAY-1.md)), the [plan](../../reference/PLAN-2026-12-13-workbench.md) (fifth pass), the builder's own [review](../P1.9/DESIGN-REVIEW-CODEX.md), and the [fifth mock](../../reference/mocks/dev-workbench-5/index.html). The mock shows the intent and has known faults; this note is the specification. Much of the mock is later work (see Out of scope).

**No play rule changes.** With no floor type applied, the game, the tests, the census and the automated players behave exactly as on the branch's starting commit.

## Scope

1. **Opening it.** A "Dev" button at the right end of the game's header, the backquote key when no field has focus, and `#dev`. The footer button goes. Escape closes only the topmost thing (a dialog, the Browser, the status panel), never the tool; "Back to the game" closes it.
2. **Floor types replace sets.** A floor type is a name plus the values that differ from the game's, as a set is today. The game's own is "Standard floor". Sets stored under `floor-workbench-v1` load as floor types with the same values. Make one with Save as new or Duplicate; rename; delete with undo. Standard floor cannot be renamed or deleted.
3. **Draft and Save.** An edit changes a draft, and the map shows it at once. Nothing is kept until Save. Today every edit is stored at once and an edit to the defaults silently makes "scratch N"; both go. Any floor type, Standard included, can be edited and saved here; each value can always go back to the game's. The states are named **Preview** (draft differs from saved), **Saved in this browser**, **Different from the game**. A draft survives a reload, marked unsaved. Ctrl+S saves. Undo and redo (Ctrl+Z, Ctrl+Shift+Z) cover value edits, save as new, rename, delete and throw away.
4. **The screen.** A path across the top (floor type, seed, room). Left, the outline. Middle, the view. Right, the inspector. A Browser drawer over the bottom (key B). One status button at the top right.
5. **Two lines that never scroll away**, at the top of the inspector. **Viewing:** floor type, seed, and the room with "2 of 3" of its type when one is selected. **Editing:** what the controls below will change, and the one Save row (Save, Save as new, Throw away edits). In this build every value belongs to the floor type, so it always names the floor type.
6. **Selection stays true.** Press a room on the map or in the outline; both highlight it. Today a redraw clears the selection. Now, after any redraw (an edit, undo, a save, a switch of floor type): the same room stays if it is still the same room type; if not, another room of that type is selected and a message says it moved; if there is none, nothing is selected and a message says why. Never silently a different room. Back and Forward (buttons, Alt with the arrow keys) restore floor type, seed, view, zoom and selection where they still hold. Pressing a room twice frames it in the view.
7. **The outline.** The floor type; the totals on this seed (rooms, enemy groups, finds, supplies, containers), where pressing a total lists and highlights the rooms that make it up; then the rooms, nearest the start first, each with its drawing, name and what it holds. A search box (key /).
8. **The inspector.** With a room selected: "This room", today's inspection with why it became this type, then that room type's values on this floor type (size, how often, least and most, distance, dead end, its neighbour rules), headed "kitchen on Standard floor". With none selected: the floor type's sections, today's groups under plainer names, folding, remembered, with a filter box. Every described value appears in exactly one section.
9. **A control for the kind of value.** A least and most of one thing: one two-ended slider with two numbers. A list of weights (plans, ways, packing tables): rows with slider, number and the share each gets, as a bar. Yes or no: a switch. A weight word: a row of choices. A count: a stepper. A changed value shows a mark, what it was and compared with what (the game's, or saved), and a reset. A refused value shows the reason at the field and is not applied, as today. Where the census has the figure, it sits beside the control: a room type's share of floors and count per floor, a plan's share.
10. **The view.** Tabs: Map (today's diagram, layers, passes, zoom; the key behind a button, made of the map's own drawings; the selected room's name readable at any zoom; wheel zoom stops at both ends), "12 seeds" (today's gallery), Census (today's, with "compared with the game" or "with saved" on the same seeds; a recount shows progress and never shows stale figures as current).
11. **The Browser.** Floor types as cards with New, Duplicate, Rename, Delete and "Use here". Room types, enemies, equipment and Mara as read-only lists; each opens a read-only sheet in the inspector, numbers at a chosen level taken from the sim's own functions, marked "From the game's code. Editable in a later build." An enemy or a piece named in "This room" opens its sheet; Back returns.
12. **The status button.** Counts unsaved floor types, differences from the game and problems; its panel lists each, with a press to go there, Save, throw away or reset.
13. **Copy, paste, play.** Copy changes writes the saved values, never the draft; with unsaved edits it says so and offers Save first. Each line keeps its id and adds the label; Paste ignores the label and still reads P1.9's text. `npm run floors -- --set` still reads it. Play this floor plays what is on show and says "unsaved" in the footer when that is a draft; leaving the run returns to the same floor type, seed and selection.
14. **Words** in `src/dev/words.ts`: floor type, room type, "12 seeds", "Saved in this browser". No ids or table names on screen.

Made for a desk screen: at 1280 by 720 and up nothing is cut off. Narrower, the panes stack: view, inspector, outline.

## Order of work

1. Floor types, draft, save, undo, with tests. 2. The frame: path, panes, the two lines, selection and history. 3. Outline and totals. 4. Inspector sections and controls. 5. View tabs, census comparison. 6. Status button, copy and paste. 7. Browser and read-only sheets. 8. Captures. This is more than a few hours. Push at any of these boundaries and say what is in.

## Out of scope

Moving the room mix onto the floor type, and room types shared between floor types (next build). Editing enemies, equipment or Mara. Loot tables, enemy tables, budgets, room layouts, a room map, drops. A dungeon of several floors. Selecting several things. Special phone layouts. A new dependency. Any tuning of the defaults.

## Checks

- **Nothing changed for play:** `npm test`; `npm run bot 30` identical line for line to the starting commit; `npm run floors` prints the same census.
- **Old sets load:** a stored P1.9 value becomes floor types with the same changes; P1.9's copied text still pastes.
- **Draft and save:** an edit is not in the saved store until Save; a reload keeps the draft as unsaved; throw away returns the saved values; Save as new leaves the source as saved; Copy changes gives saved values while a draft differs.
- **Selection:** a scripted run (select a room, change a value so its type leaves the floor, undo, delete the floor type, undo, Back, Forward) where after every step the room named in "Viewing" is the room highlighted on the map and in the outline, or none is, with the message.
- **Values:** every description sits in exactly one section; P1.9's "every value is live" test still passes; a refused value is not applied.
- **Census:** the tool's figures for the game equal `npm run floors`; both sides of a comparison use the same seeds.
- **Sheets:** a sheet's numbers equal the sim's functions (Mara has 38 health at level 1).
- **The flag:** a `VITE_WORKBENCH=0` build has no Dev button, no key and none of the code.
- **Tuned runs:** the normal save is byte for byte the same afterwards.
- `npm run build`, then captures by real clicks and keys at 1440 by 900, 1280 by 720 and 820 by 700: just opened; a room selected, with the two lines; the same after an edit that moves the selection; each kind of control, one changed; a refused value; unsaved, then saved; the status panel; Save as new; delete and undo; 12 seeds; the census compared with saved; the Browser and an enemy's sheet; a tuned run and the return. Every action also by keyboard. The full `npm run shot` still passes.
- A warning or a console error is a defect.

## Assumed by the planner (say if any is wrong)

1. Every value still belongs to a floor type in this build, as the code has it. Shared room types and the room mix come next.
2. No dungeon level and no room map yet. Pressing a room twice frames it; editing what stands in a room waits for the game stage that gives rooms layouts.
3. Standard floor can be edited and saved in the browser. Values still reach the game only as copied text through the planner.
4. The backquote key opens it.
5. Enemies, equipment and Mara are shown and cannot be edited.
6. A desk tool; narrow screens only stack.

## Deliver

Push the branch, fill in the section below, report. Do not merge, and do not edit STATUS or DECISIONS; list what you had to choose under "Assumed by the builder".

---

## Built

2026-12-13 on `stage/p1.10-workbench-editor`, from P1.9 `a388e4b`. Footer `Prototype build aa5786b (2026-12-13 16:40 UTC)`. The brief and its background links live on [main at df2f9cf](https://github.com/Salabrin/dungeon-broadcast/blob/df2f9cf6d3b5e5b79f2b2f8e3cd43b2f59a08fb3/docs/stages/P1.10/NOTE.md).

A1 covers opening, navigation, outline and totals, the floor-owned inspector and Save row, Map, 12 seeds, Census, status, Browser, saved exchange and tuned play. The only change under `src/sim` exports the existing `makeFoe` so the sheet uses the same rounding. No play logic, defaults, dependency or save version changed. Shared room types and the mix wait for the next build. No new content editors, budgets, room layouts or multi-floor dungeon.

Try seed 12. Duplicate Standard floor and select bunk room 2 of 3. Set frequency to uncommon, then Undo. Try rare, Undo, then Delete the duplicate and Undo. Check the path, the two lines, both highlights and the message at each step. Compare a draft with saved, copy it and play it. Judge whether the owner stays clear and tuning is quicker.

## Results

- Before changes and on the finished editor, `npm test` passed 402/402 in 26 files, including every generator read. `node --import tsx tools/test-editor.mjs` separately checked migration, recovery, saved-only exchange, refusal, history including a whole drag, selection and exactly one section per description (341/341).
- `npm run bot 30` matched all 215 lines byte for byte. In both runs hands, tool, builder, careful and bold finished 30/30 each. Rush finished 9/30. `npm run floors` matched all 161 lines byte for byte. Both had 1.09 mean tries, 18/200 rebuilt, 0 emergency and 0/5193 forced fallback. Old and labelled `--set` text for deep weight 2 gave identical reports (19 rebuilt, 5197 boxes).
- The editor matched the game census and a saved 2 versus draft 3 run on seeds 1–200, including means and first-floor rows. Dragging cleared stale figures. The rejected minimum of 50 left 20 applied. The second bunk moved to the only bunk at uncommon and cleared at rare. Undo, deletion, Back and Forward kept Viewing, map and outline together.
- Chrome verified recovery after reload, discard, Save, Save as new, copy before and after Save first, both paste formats, jump and reset, read-only sheets and return from an unsaved tuned run through reload. Normal save bytes stayed identical and an old tuned version was rejected. Checked rat alone and paired against `makeFoe`, gear against `bonus`, Mara at 38 health at level 1 and 94 at level 8.
- Both builds passed. With `VITE_WORKBENCH=0` the bundle had no editor markers, button or response to backquote or `#dev`. Trimming a trailing blank line reproduced all three build files apart from the stamp.
- Full `npm run shot` passed 21/21 on RTX 3080 Chrome. I rebuilt after the long-name fix and repeated the first 12 suites to check all 21 on aa5786b. 649 PNGs, clock 1.00× throughout, zero warnings or console errors. I inspected the 168 editor images in `artifacts/shots/p19-workbench-2026-12-13T16-44-01-131Z` via contact sheets and checked individual screens at full size. Mouse and keyboard runs covered 1440×900, 1280×720, 820×700 and 390×844. The game suite played the opening minute. Local `artifacts/a1/` holds paired.md and captures.csv. No software-renderer or human speed comparison this time.
- Early checks caught keyboard focus loss after Rename, the pack shortcut intercepting typing, selection text during map drag, hover resembling selection and long names overlapping the totals. Fixed and recaptured. The reload check also needed to restore its debug URL and pause on the actual leave button.

## Assumed by the builder

- All six planner assumptions stand. Standard is a browser override. New starts at game values. Duplicate copies saved values. Save as new takes the preview and restores its source. Reset means game value. Throw away edits means saved values. Deleting the active type goes to Standard.
- One local `floor-workbench-v2` record separates saved data and draft recovery per type, leaving v1 intact. Names must be unique, with numeric suffixes for import collisions. Navigation and Undo each retain 100 entries in this session. Save itself can be undone. A slider drag is one edit. Folds persist separately for floor and room sections.
- Same generated room number and type means same selection. Otherwise take the first generated match and announce it, or clear with a reason. Outline order and ordinals use walking distance with room number breaking ties. Search keeps the selected row. Gallery and inspector content can scroll independently. Totals switch to the filled map. Enemy totals include the gatekeeper. Finds include hidden finds. The census keeps its own labelled definitions.
- Status counts previews by type and differences by value across types, using current previews. Problems include rejected entries and storage failures. Weight bars show raw shares before eligibility rules. Observed shares use the 200 census seeds. Gallery starts at the shown seed. Gear uses merge levels, enemies their level range capped at the game limit, and Mara the base values without gear.
- Panes stack below 1280 pixels. The map fits at 100% and stops at 4800%. Use the outline for keyboard selection, Enter again to frame, and arrows on the map to pan.

## Known wrong

Dense layers at Fit and 12-seed thumbnails still have tiny unselected labels. Select a room for the fixed-size caption, press it again to frame, or open the seed. The narrow gallery scrolls. P1.9's existing phone door and revealed enemy label overlaps are outside A1. The speed and clarity judgment awaits the director.

**Verdict (2026-12-28)**: accepted by Gilad with P1.6 to P1.18 together ("Accept and merge to main"), after playing the build at `ce090bb`; his six notes for what comes next are in [PLAY-1](../P1.18/PLAY-1.md).

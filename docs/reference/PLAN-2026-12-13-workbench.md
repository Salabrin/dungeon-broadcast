# Workbench, round two: the plan (planner, 2026-12-13; not approved, nothing briefed from it)

Asked by Gilad: "For the references I want visual references, let's do an interactive mock and plan this out properly before hooking it up and executing". This is the text of the plan. The version he reads, with pictures of the real tools beside our mock, is the page [Workbench plan](https://claude.ai/artifact/LM2KSg4Sz1WjfRoxbtm1ix) (source and pictures in the project files under `mocks/workbench-plan/`; the pictures are other projects' and are not copied into this repository). The mock to press is [Workbench mock, round two](https://claude.ai/artifact/3wzYnsy155ikGdgbPxHKPV), source in [mocks/dev-workbench-2](mocks/dev-workbench-2/index.html). His notes are in [PLAY-1](../stages/P1.9/PLAY-1.md); the control for each kind of value and the written sources are in the [research note](RESEARCH-2026-12-13-workbench-controls.md).

> **Second pass, same day.** He answered the first pass: "This is a step in the right direction but I want more references from actual game editors rather than data editor to improve the overall DX. I also don't see any ways to create new types (room,enemies,floors,etc.), save/delete types, browse, etc." The section [Second pass](#second-pass-a-game-editors-layout-and-making-deleting-and-saving-types) at the end replaces "The screen" and "Hooking it up" below. The picture page was rewritten in place; the mock to press is now [round three](https://claude.ai/artifact/YWdkDyeZ6pn26CzRdvUjWC), source in [mocks/dev-workbench-3](mocks/dev-workbench-3/index.html).

## Pictures used, and what is taken from each

| Picture | From | Taken |
|---|---|---|
| Editor Settings | [Godot docs](https://github.com/godotengine/godot-docs/blob/master/tutorials/editor/customizing_editor.rst) | Categories always in view; one typed control per row. Not the tree. |
| A sheet of creatures with stats and drops inside a row | [CastleDB](https://github.com/ncannasse/castle) | A table to compare many things; a cell that names a thing can be followed. Not editing everything in the grid. |
| A linked object opening in place | [NaughtyAttributes](https://github.com/dbrizov/NaughtyAttributes), and Godot's [sub-resource](https://github.com/godotengine/godot-docs/blob/master/tutorials/editor/inspector_dock.rst) | Anything that names a thing is a button to it. Ours moves there with one step back, since unfolding in place gets deep in a narrow panel. |
| A min-max slider | NaughtyAttributes | A pair of limits is one control whose handles cannot cross. |
| A field at low and high probability | [Tiled manual](https://github.com/mapeditor/tiled/blob/master/docs/manual/terrain.rst) | Show what a weight does beside the weight. |
| Curves in an inspector | NaughtyAttributes | Draw a line by level beside its numbers. Not dragging the curve; ours are two numbers. |
| Property Types Editor | [Tiled manual](https://github.com/mapeditor/tiled/blob/master/docs/manual/custom-properties.rst) | Pick a kind from a list, edit its definition. |
| Level editor with named layers | CastleDB | The nearest picture found for "the key uses the map's own drawings"; it is not a key. |

No picture could be brought for RPG Maker's database or for the loot table builders; both are quoted in the research note.

## The screen

- Top: eight category tabs (Building, Rooms, Ways, Contents, Equipment, Enemies, Character, Census), each with a count of changes; "N changed" opens the changes in plain words with a reset each, and Copy changes.
- Left, always: the floor, with seed, one or twelve floors, what to show, zoom, drag, and a key that can be hidden. Rooms have one neutral colour; a find is drawn as what it is; far out only kinds, enemies and finds are drawn.
- Right: the editor for the tab.
- Pressing a room opens the Rooms tab on that room (holds, lives here, leads to, why this kind) above the settings of its kind. Pressing a find, an enemy or a neighbour opens it, with one step back.
- The Dev button moves to the game's top bar and gets a key.

## Hooking it up

The built tool describes its 341 floor values in one list (`src/dev/words.ts`). Each description gains a category and a kind of control, and the screen is drawn from the list.

1. **Now:** agree the mock and the plan with him. No builder time.
2. **Build A:** the new screen on the values the tool already has. Tabs, the controls, the floor with drawings and the new key, a room opening its kind, changes in plain words, the Dev button. Equipment and enemies open from a room, read only. No play rule moves: tests, census and bot identical.
3. **Build B:** enemy, equipment and character numbers (`FOES`, `ITEMS`, the base lines in `content.ts`, the hero's numbers in `rules.ts`) move behind the same layer of changes the floor uses, so they can be edited, compared in a table, copied as text and played in a tuned run. Same checks.
4. **After:** the game stage "what is in a room". Its numbers land in the Rooms tab, where the mock shows a dashed sketch.

Left out unless he asks: the rest of the rules, and running the automated player inside the tool.

## His to decide (planner's recommendation first)

1. "Room settings" are the settings of that room's kind, under the facts of the one room pressed. The other reading, pinning one room by hand, is a level editor.
2. The floor stays in view beside every tab; only the compare table covers it.
3. Two builds, not the one the planner named earlier the same day.
4. One stand-in drawing per room kind and per equipment slot, one face for every enemy, until there is art.
5. "What a kind holds" waits for its own stage.

## Second pass: a game editor's layout, and making, deleting and saving types

How the planner read him: "types" are named things of four sorts (floor types, room kinds, enemies, equipment); "save" means what he makes is not lost and can become part of the game.

### Pictures used (all from the editors' own manuals)

| Picture | From | Taken |
|---|---|---|
| The 2D workspace; Create New Node; the GridMap palette | [Godot docs](https://github.com/godotengine/godot-docs) (`getting_started/introduction`, `getting_started/step_by_step/nodes_and_scenes.rst`, `tutorials/3d/using_gridmaps.rst`) | Three panes: things, the world, the selected thing. A create window with search and a description. Thumbnails in the library are left for when there is art. |
| The editor's numbered panes; the menu on an asset | [Defold manual](https://github.com/defold/doc/blob/master/docs/en/manuals/editor.md) | The same three panes; New, Copy, Rename, Delete on a right-click with their keys; a Changed Files pane with Revert. |
| The Project view with templates | [Tiled manual](https://github.com/mapeditor/tiled/blob/master/docs/manual/using-templates.rst) | One place that holds everything. Its templates stay linked to their instances; ours are plain copies for now. |
| The Objects table, its row menu, Add Record | [OpenMW-CS manual](https://gitlab.com/OpenMW/openmw-docs/-/blob/master/docs/source/manuals/openmw-cs/tour.rst) | Every record shows its state ("Base", "Modified", "Deleted", "Added"); Clone, Revert and Delete on the row; a deleted record is marked, not gone. |

Named from memory, no picture: Unity and Unreal (the same three panes), the Warcraft III object editor (a custom unit is a copy of a standard one).

### The screen

- Left, the library: floor types, room kinds, enemies, equipment, and three rules for everything (character, enemy base line, rarity words). Search, "Changed only", folding sections, + New, a menu on every row (also right-click; Del, F2, Ctrl D).
- Middle: the floor, or twelve floors, or a table of one sort of thing, or the census. "Floor type on show" picks which type is generated.
- Right, the inspector: the selected thing, its name editable, Duplicate, Revert to default, Delete, then the controls of the first pass. A pressed room shows above the settings of its kind.
- Top: Undo, Redo, the list of changes (new things, deleted things, changed values, each with its own way back), Export.
- Warnings where a hole appears (no enemy at a level of a floor; a kind that never turns up), on the thing and on its row.

### Making, deleting, saving

- A new type is a copy of an existing one with a new name: its numbers, one of the three behaviours, where it may appear, and a look borrowed from an existing thing. A new behaviour, a new sort of prop and real art stay builds.
- A floor type is everything that was on the Building, Ways and Contents tabs as one named thing, plus the enemies and room kinds it allows and its enemy levels. One is "in play" today; runs through several floors come with P3.
- Deleting removes a thing he made and crosses out a thing the game ships with, restorable until export. Not deletable: plain room, shaft, start room, gate hall, gatekeeper.
- Saving: kept in the browser as he goes, with undo; Export gives one content file, which can be imported elsewhere; committing that file makes it the default. For that the game must read floors, enemies and equipment from the file and no longer from code.

### Builds (recommended; replaces the two above)

- **A, the editor's frame.** Library, floor, inspector, the controls, search, undo, the list of changes, warnings, a Dev button he can find. Floor types can be made, copied, renamed and deleted, since the tool already holds every floor value. Room kinds, enemies and equipment are browsable and read only. No play rule moves; tests, census and bot identical.
- **B, enemies, equipment, character.** Their tables move out of code into the content file; then edit, new, duplicate, rename, delete, "drawn as", tables, export and import, and a tuned run that plays them. With the untouched file, tests, census and bot identical.
- **C, room kinds he can make.** New, duplicate, delete, with a look borrowed from an existing kind. Recommended to fold into "what is in a room".

### For Gilad to decide

1. Library, floor, inspector in place of the tabs (recommended).
2. A new thing is a copy, not a linked variant (recommended for now).
3. Deleting marks, and five things cannot be deleted (recommended).
4. Save means browser, then one exported file, then a commit (recommended; a direct Save is possible only if he runs the game on his own machine).
5. Three builds, room kinds riding on "what is in a room"; the alternative is A, then a game stage, then B.
6. Still open from the first pass: room settings are kind settings; stand-in drawings; "what a kind holds" waits.

## Third pass (2026-12-13, after his 2:28 PM notes)

His six notes are in [PLAY-1](../stages/P1.9/PLAY-1.md). The [fourth mock](https://claude.ai/artifact/3gZsrfDn4V3KbgMzL4p2bW) (`docs/reference/mocks/dev-workbench-4/`) and the same picture page answer them.

### The screen now

- **A hierarchy:** dungeon map, floor map, room map. Press a floor or a room once to select it, twice to go in. A path above the map and an arrow on the left go back. Ways out of a room can be pressed to walk to the next room.
- **Left, the outline:** only what is inside the place on show. Dungeon: Mara and the floors. Floor: its floor type and its rooms. Room: its room kind, what stands in it, its ways out.
- **The Browser:** a drawer for every archetype, by category (floor types, room kinds, enemies, equipment, loot tables, rules), as cards or a table, with search, New, and a menu on every card.
- **Right, the inspector:** the selected thing, with Save, Save as new and Throw away edits.
- **Loot tables:** a named list with a weight for each piece and for nothing, shown as shares, with trial picks and the list of what uses it. Floor types (plain containers), containers in a room kind, and enemies (drops) each point at one. Adding equipment opens a window with search and filters by slot and tier.
- **Room map:** the room cut open from the side; containers, an enemy spot and supplies stand along the floor and can be dragged, added and removed. It edits the room kind's layout. A thing can be limited to rooms of a least width.
- **Character sheets:** for an enemy and for Mara, the numbers at one level first, then drops, tuning and the curve by level.

### Saving

Save keeps the archetype in its category and everything that uses it follows. Save as new keeps what is on show as a variant, puts the original back, and offers to point the place he came from at the variant. Export, which hands content to the game, is separate.

### Builds, revised (the planner's estimates)

1. **A, the frame:** floor map, outline, Browser, inspector, Save and Save as new, undo, on floor types (the values the tool already holds). Everything else read only. A Dev button he can find. No play rule moves.
2. **B, content out of code:** enemies, equipment and Mara move into one content file; then sheets, tables, New, Save as new, Delete, Export.
3. **Game stage "what is in a room":** loot tables, room layouts and the room map become real here; enemy drops are a new play rule and belong here. Its cards go to him first.
4. **Later:** a dungeon of several floors (roadmap, phase 3). Until then the dungeon map is a planner.

### Put to him

1. An edit made in a room changes the room kind for every floor, once saved (recommended; no per-room overrides).
2. Loot tables against "A budget for the whole floor", which he picked: the table says what a container may hold, the budget how many hold something. To settle on the cards of "what is in a room".
3. Enemies drop one pick from a loot table when they fall: a new play rule that needs his yes as a rule.
4. Mara is not an archetype (one of her; no Save as new).
5. Order: A, B, then the game stage; B and the game stage can swap.

## Fourth pass (2026-12-13, after his 3:11 PM ask for a thorough review)

His words are in [PLAY-1](../stages/P1.9/PLAY-1.md); the sources and quotes are in the [review note](RESEARCH-2026-12-13-workbench-review.md). The [fifth mock](https://claude.ai/artifact/BQEkXzHyZupt3kYwDVaSL7) (`docs/reference/mocks/dev-workbench-5/`) carries the changes. This pass replaces the third where they differ. Not approved; nothing briefed from it.

### Five rules the mock now follows

1. **One shape everywhere.** A place lists what is in it, and each of those is built from a saved type. Dungeon lists floors, a floor lists rooms, a room lists what stands in it.
2. **The parent owns the mix.** A floor type has a room mix: the room types it is cast from and a weight for each. A room type has no rarity of its own.
3. **The floor says how many, tables say which.** A floor type has budgets for finds, enemy groups and supplies. A loot table answers which piece and an enemy table which enemy. No table lists "nothing". An enemy keeps its own chance to drop.
4. **One way to open anything.** Press twice on the map, in the outline or in the Browser. From the Browser a room type or floor type opens as a sample, with no seed.
5. **One save, no exceptions.** One Save at the top of the inspector, named for the type it saves. Mara, the dungeon and the neighbour rules save the same way. One status button lists problems, what is unsaved and what differs from the game.

### Also changed

- Enemy tables are a sixth saved type, on the same form as loot tables. A floor type names one; an enemy spot can name its own.
- The inspector shows "This room" (facts, not editable) above "Its type, shared by every ...". Controls that change a shared type say so.
- History arrows in the inspector (and Alt with the arrow keys). "Used by" on every type, shown before a delete. "Use here" on Browser cards when the open thing takes that type.
- The dungeon page ends in "The run at a glance": rooms, enemy levels and budgets per floor.
- Removed: the note banner, the bottom strip, the hint under the outline, the open map key (now a button). The seed sits in the path. Sections fold and stay folded.
- Words: floor type, room type, enemy, enemy table, equipment, loot table, container, enemy spot. "Kind", "archetype", "preview" and the rarity words are off the screen.

### The hierarchy

Dungeon (order of floors, who goes in) holds floors. A floor is built from a floor type (building, room mix, budgets, enemy levels, its loot table, its enemy table). The mix names room types (size and place, neighbours, a layout of spots). A container draws from the floor's loot table or its own; a loot table weighs equipment. An enemy spot draws from the floor's enemy table or its own; an enemy table weighs enemies; an enemy has a sheet, levels and a chance to drop from a loot table. A supplies spot is filled by the floor's budget. Mara has a sheet.

### Still weak (the planner's own list)

- Designer: no "play from here" in the mock (the built workbench plays a tuned run; starting in a chosen room is not designed); difficulty is not estimated; a room layout is one line along the floor; no one-off rooms; an enemy has two gates (its level range and the table).
- Builder: deleting something in use needs a defined fallback in the game; ids must not change on rename; one versioned content file checked on load, never written into a running game; derived numbers come from the game's code; a 200-floor recount may need to run in the background on the real generator.
- UX: pressing twice is learned, not seen; the floor type page is long and has no filter; contrast, target sizes, keyboard-only and screen reader passes were not measured; no multi-select; a phone only stacks the panes.

### Builds, revised

1. **A, the frame on what exists:** path, outline, map, inspector, Browser, the one Save, the status button, history, Used by, undo, a Dev button he can find. Floor types can be made and copied. The room mix moves onto the floor type: today `src/sim/plans.ts` keeps a rarity word on each room kind and `RULES.weights` turns it into a number, so this is a move of data and the census must be identical. Enemies, equipment and Mara are shown, not editable.
2. **B, content out of code:** enemies, equipment and Mara into one content file; then their sheets, with make, copy, rename, delete and export.
3. **Game stage "what is in a room":** room layouts, loot tables, enemy tables, the three budgets and enemy drops. Each changes play and needs his yes as a rule. Today `fillTables.start` decides finds, supplies and enemies room by room; his pick "A budget for the whole floor" replaces that here.
4. **Later:** several floors in one run (roadmap, phase 3).

### Put to him (replaces the third pass's list)

1. The floor type owns the room mix (recommended).
2. Budgets say how many and no table lists "nothing" (recommended; departs from the Creation Kit and Minecraft, follows his budget pick. Corrected after the builder's review: Dead Cells is no precedent for finds, see the fifth pass).
3. Enemy tables, keeping an enemy's own level range as a gate for now (recommended).
4. Enemies drop from a loot table with a chance set on the enemy; the chance is the planner's addition (recommended, as a rule of "what is in a room").
5. Mara, the dungeon and the neighbour rules save like everything else (recommended; reverses item 4 of the third pass).
6. The words.
7. No per-room exceptions; a one-off is a new room type (recommended for now).

## Fifth pass (2026-12-13, after the builder's independent review)

Gilad asked for a design review from the builder ([brief](../stages/P1.9/DESIGN-REVIEW.md)). The [report](../stages/P1.9/DESIGN-REVIEW-CODEX.md) came back at 5:41 PM. The planner reproduced its experiments in the mock and fetched six of its sources; all held. It keeps the design (outline, map, inspector, separate Browser, all seven choices with conditions) and asks for a smaller first build. Not approved; nothing briefed from it.

### A correction to the fourth pass

The planner cited Dead Cells for "the floor says how many". The article sets the number of monsters from the length of the combat tiles and says the loot recipe "is kept secret". It is a precedent for enemy counts by floor size only. The rule for finds rests on Gilad's budget pick alone.

### Rules adopted from the review (tool behaviour, for the brief of the first build)

1. **Viewing and editing are always named.** Two lines that stay in sight when the inspector scrolls: where he is (floor, seed, room) and what an edit will change (the type, who uses it, its Save). After undo, delete, regeneration or history the selection is resolved again; the inspector never shows a thing the map does not.
2. **One owner for each edit.** Save as new can save the copy and its new link together. A neighbour rule is one record, reachable from both rooms, and one change is one unsaved thing. Export writes the saved set, never the draft; the three states are named Preview, Saved here, Different from shipped.
3. **Delete shows what depends on it.** Every reference is indexed, fixed content included. Deleting something in use offers a replacement or cancel; nothing falls back silently on "the first table". Unused things delete at once with undo.
4. **Totals explain themselves.** Pressing a total shows requested, guaranteed, eligible, filled and skipped, by reason, for the seed on show. A budget below what is guaranteed is flagged. Numbers outside their range are refused at the field.
5. **Odds are shown as they apply.** A table shows the chance at the chosen level after level gates. "Was" names what it compares with (saved or shipped) and uses the same seeds; a new type is compared with the type it was copied from.
6. **Words:** "12 seeds", "Filled containers", "Chance at this level", "Saved in this browser", "Test floor"; "Room type" everywhere.

Known faults of the fifth mock, left as they are: the inspector can stay on another thing after delete and undo; Export shows the draft; "Used by" on a loot table misses the gate hall's container; a weight above its maximum can be typed; Mara has 30 health at level 1 (the game gives 38); a second enemy spot can be added that the sketch never fills.

### Builds, as the builder cuts them (the planner agrees)

1. **A1, the frame on today's loop:** a Dev button he can find; path, outline, map and inspector with the two lines above; today's seed, passes, trace, key, gallery, census, presets and "Play this floor" kept, with a way back to the same selection; every control the tool has today reachable; the automatic save replaced by a draft and an explicit Save; linked sheets shown, not editable. No play rule moves; census and bot identical.
2. **A2, the room mix on the floor type**, proven by itself: weights by stable id per floor type, old presets still load, exact floors per seed, identical census for seeds 1 to 200 and identical bot output against the stage before the change.
3. **B, content out of code:** first load the unchanged definitions through a versioned catalog and prove the same parity; then one complete route (room, equipment, edit, saved copy, tuned play); then general make and delete.
4. **Game stage "what is in a room":** the rules first, on cards to Gilad, then the controls.

### His to decide, added by the review (none blocks A1)

- For A2: do the count limits of a room type (at most two kitchens) move onto the floor type with the weight?
- For the game stage: when a floor cannot meet its budget, is it accepted short or built again; which rewards count toward the budget (the guaranteed early gear, sealed and store rooms); may equipment repeat on a floor; do supplies keep their own budget; can a room hold more than one enemy group; do enemies drop per kill or per group, and is that on top of the floor's finds or taken from them.

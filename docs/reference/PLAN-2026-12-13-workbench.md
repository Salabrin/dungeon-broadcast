# Workbench, round two: the plan (planner, 2026-12-13; not approved, nothing briefed from it)

Asked by Gilad: "For the references I want visual references, let's do an interactive mock and plan this out properly before hooking it up and executing". This is the text of the plan. The version he reads, with pictures of the real tools beside our mock, is the page [Workbench plan](https://claude.ai/artifact/LM2KSg4Sz1WjfRoxbtm1ix) (source and pictures in the project files under `mocks/workbench-plan/`; the pictures are other projects' and are not copied into this repository). The mock to press is [Workbench mock, round two](https://claude.ai/artifact/3wzYnsy155ikGdgbPxHKPV), source in [mocks/dev-workbench-2](mocks/dev-workbench-2/index.html). His notes are in [PLAY-1](../stages/P1.9/PLAY-1.md); the control for each kind of value and the written sources are in the [research note](RESEARCH-2026-12-13-workbench-controls.md).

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

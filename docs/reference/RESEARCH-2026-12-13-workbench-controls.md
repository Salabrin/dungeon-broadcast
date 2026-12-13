# Workbench, round two: categories and the right control for each value (planner, 2026-12-13)

Asked by Gilad after using the built workbench ([his notes](../stages/P1.9/PLAY-1.md)): "A long list of drop down filled with text boxes is bad DX, let's split it up into tabs by category and do some more research and thinking on the right UI component for each param". The working mock that goes with this note is in [mocks/dev-workbench-2](mocks/dev-workbench-2/index.html).

Quotes below are from pages fetched on 2026-12-13. Anything marked (memory) was not fetched.

## Short answer

1. **Lay it out the way game data editors do: categories on top, pick one entry, edit it in a form.** RPG Maker's database is the plainest example, and CastleDB adds the part he asked for in his fourth note: a value that points at another table can be followed.
2. **The control is chosen by what kind of value it is, not by what is easy to build.** A number box fits a few values (a base stat in a formula). Most of ours are something else: a share of a whole, a pair of limits, a chance, a small count, yes or no, one of a few words, a shape.
3. **Put what the value does beside the value.** A weight shows the chance it works out to; a limit shows what 200 floors came to. That is what loot table tools do, and it is the part the first workbench kept on a separate tab.

## What other tools do

| Tool | What it does | Source |
|---|---|---|
| RPG Maker MZ, Database | A side menu of data types (Actor, Classes, Skills, Items, Weapons, Armor, Enemies and more). "You can select data according to data type using the side menu in the [Database] window." Then "first click to select the data that you will edit using the data list on the left side of the window" and edit "the details of the parameters that are organized on the right side of the window". | [RPG Maker MZ help](https://rpgmakerofficial.com/product/MZ_help-en/01_08.html) |
| CastleDB (used for Dead Cells, memory) | "CastleDB looks like any spreadsheet editor, except that each sheet has a data model." "The model allows the editor to validate data and eases user input." And for links: "when a given column references another sheet row, you will be able to select it directly." | [castle readme](https://github.com/KnightNine/castle), a fork of the original project |
| CastleDB, seen from Unity | "a JSON editor that makes working with JSON feel more like working with a traditional spreadsheet", made as a "database editor for games". Against one file a thing: "ScriptableObjects don't natively scale. Having 100 items in your game would mean you need 100 individual assets". | [Game Developer](https://gamedeveloper.com/programming/beyond-scriptable-objects-unity-data-management-with-castledb) |
| Unity inspector | The control is declared with the value: "Say you want to limit floats or integers in your script to a certain range and show them as sliders in the Inspector. Using the built-in PropertyAttribute called RangeAttribute you can do just that". | [Unity manual, property drawers](https://docs.unity.com/en-us/engine/6000.6/manual/uitoolkits/ui-imgui/extending-the-editor/editor-property-drawers) |
| Unreal Engine | Two shapes of data, each with its own editor: "Data Tables are a table of miscellaneous but related data grouped in a meaningful and useful way" and "Curve Tables are useful for defining two dimensional numeric data." | [Unreal docs](https://dev.epicgames.com/documentation/unreal-engine/data-driven-gameplay-elements-in-unreal-engine) |
| A Minecraft loot table builder | Weights with the result beside them: the "drop odds update as you type", shown for each entry as a percentage and an average, for example "gold_ingot 44.4% · 4.00/drop". | [minecraftmaps.com tool](https://www.minecraftmaps.com/tools/loot-table-builder) |
| Conan Exiles modding wiki | Why weights and not percentages: "A pure "chance" table would need to have all the numbers add up to 100%", a weighted table "doesn't work like that". An entry's chance is its weight over the sum of the weights (the page's example: one entry raised to 1000 among five at 6 comes to about 97%). | [Weighted Tables Primer](https://www.conanexiles.com/wp-content/wiki/2685665760.html) |

Not read: Nielsen Norman Group's pages on sliders and on steppers. The fetch service's shared limit for that site was reached twice; the limit is the service's, not the site's. The usual guidance (memory): a slider suits a rough setting inside a known range and wants a number box beside it for exact values; a stepper suits small whole numbers changed by one or two.

## The control for each kind of value

| Kind of value | Ours today | Control in the mock | Why |
|---|---|---|---|
| A weight among siblings | building plans, the four frequency words, what a room kind holds | A slider and a number for each, with the chance it works out to and "about 1 in N" beside it. All rows move together. | The number means nothing alone; the share is what he tunes. |
| A pair of limits | rooms on a floor, a kind's width and height, an enemy's levels | One track with two handles and a number at each end. The handles cannot cross. | Removes the "fewest above most" mistake instead of reporting it. |
| A chance | solid rock, extra doorways, a find in a room | A slider in percent with "about 1 in N". | A rough setting inside 0 to 100. |
| A small count | at least and at most of a kind, tier, attack, containers by width | Minus, number, plus. "Any" sits one step past the top. | Changed by one at a time; no typing. |
| Yes or no | only at a dead end, opens doors | A switch. | |
| One of a few | how often (common to very rare), behaviour, hands, a neighbour rule | Buttons side by side, all visible. | A drop-down hides three options to show one. |
| One of many | an item's slot in the compare table | A drop-down. | The one place it is right. |
| A base line in a formula | enemy health by level, Mara's health by level | Two typed numbers ("30 plus 8 a level") with the curve drawn beside them. | Exact values matter here, and the curve is what he judges. |
| A shape | an item's cells in the pack | A grid to press. | It was a line of text. |
| A thing with many values | an enemy, a piece of equipment, a room kind | Tiles to pick one, a form for it, and "Compare all in a table" for the spreadsheet view. | A form to tune one; a table to balance many. |

Every control carries the same marks as before: a gold dot when changed, what it was, a reset. Where 200 floors can answer, the answer sits under the control.

## His four notes, as drawn

1. **Finds in the overview.** A find is drawn in its room as what it is (a sword, a boot), in gold. Enemies show a face and their level. Supplies and containers are drawn with a count. Far out, only kinds, enemies and finds are drawn; names and counts come in as he zooms. A line under the floor lists the floor's finds; pressing one opens it.
2. **Icons in the key.** Rooms have one neutral colour. The key shows the same drawings the floor uses. Gold marks a find, the selected room, the walk to the gate when shown, and anything changed.
3. **Tabs by category.** Building, Rooms, Ways, Contents, Equipment, Enemies, Character, Census, across the top, each with a count of changes. The floor stays on the left under every tab, because every change redraws it.
4. **Room to settings to equipment.** Pressing a room opens that room (what it holds, who lives there, where it leads, why it became that kind) above the settings for every room of its kind. Pressing a find opens that piece of equipment with a way back to the room. The same for the enemy.

## Assumed by the planner (his to overrule)

1. "Room settings" means the settings of that room's kind, shown under the facts of the one room pressed. A single room has no settings of its own, since the generator makes it.
2. The floor stays visible beside every tab. Only "Compare all in a table" covers it.
3. "What a kind holds" is drawn as a sketch and marked as not in the game. It belongs to the stage "what is in a room", whose questions go to him first.
4. One stand-in face for every enemy and one drawing per equipment slot, until there is art.
5. The mock leaves out what stays as built: named sets, Paste changes, the four passes, Play this floor.

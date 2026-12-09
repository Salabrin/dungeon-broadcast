# Research: the look of the dungeon (2026-12-09)

Source material for boards 14 to 18 of the [mock canvas](https://claude.ai/artifact/QHYFxLU7YKo2Gz59i1a2yE) (sources in [mocks](mocks/map-readability/)): how rooms sit together, doors, ladders, breaking through walls and ceilings, and the map from far out. Asked for by Gilad on 2026-12-09. It explains intent; nothing here is decided. Lines marked (memory) were not checked against a page.

## Cutaway buildings

- Fallout Shelter: the vault is "built on a 20x25 grid, with one ground level and 24 subterranean levels below"; rooms sit side by side and touch; the elevator is its own one-space room stacked on itself, and rocks must be paid to clear from level 4 down ([wiki](https://fallout-archive.fandom.com/wiki/Vault_(Fallout_Shelter))).
- XCOM: Enemy Unknown's base is the "ant farm", where players "watch their scientists and field officers wander XCOM's halls" ([Game Informer](https://gameinformer.com/b/features/archive/2012/02/03/interactive-ant-farm-exploring-xcom-s-hq.aspx)).
- This War of Mine: "The world is shown in a two-dimensional perspective"; a character "will automatically open any doors and climb a ladder"; "You can remove rubble since the beginning of the game, but it is far quicker and easier once you find or create a shovel"; "without a crowbar or lock pick it is impossible to open a closed door" ([guide](https://www.gamepressure.com/thiswarofmine/essence-of-the-game/z46c9b)). This is the nearest match to our obstacle rules: always passable, much faster with the tool.
- Oxygen Not Included: one continuous cross-section; rooms are spaces enclosed by built tiles; a darker back wall behind everything (memory).

## Doors and hatches

- FTL: "Functioning Door System allows operating (opening and closing) doors by the player"; "Blast doors (level 2+ doors system) impede intruders movement"; "Enemy boarders will break down blast doors"; "When broken, a door remains stuck open for 7 seconds"; "Fires spread effortlessly through open doors" ([wiki](https://ftl.fandom.com/wiki/Door_System)).
- Barotrauma: a door is "A sliding door" and a hatch is "A door, but on the horizontal axis"; a closed door can be forced with a crowbar, cut, or welded shut ([wiki](https://www.barotraumagame.com/wiki/Door)).
- Oxygen Not Included: a door is one tile by two and can be turned; "You can set a door to be always open"; "Dupes obey access restrictions even when doors are open!"; light passes through ([wiki](https://oxygennotincluded.wiki.gg/wiki/Pneumatic_Door)). Ladders are built through gaps in floors, with fire poles for going down fast (memory).

## Digging and breaking

- SteamWorld Dig: a grid "with tiles about as large as the player", chosen so tunnels are "comfortable to navigate around" (Olle Håkansson, [Game Developer](https://gamedeveloper.com/design/game-design-deep-dive-the-digging-mechanic-in-i-steamworld-dig-i-)).
- Dome Keeper: "the most simple mining mechanic possible, the complexity has come from elsewhere"; digging sounds are "small 'pfott pfott pfott' sounds" and "Mining a water-vein gives small bell chimes" ([Game Developer](https://www.gamedeveloper.com/road-to-igf-2023/how-dome-keeper-focuses-on-systems-that-feed-into-one-another)).
- Minecraft and Terraria draw cracks on the block in stages as it is mined; Zelda and Spelunky bomb walls go in one burst (memory).

## Reading a side view

- Dead Cells: "the background of the levels and the collisions have to contrast as much as possible"; interactive elements "have a degree of contrast somewhere between the backgrounds and the obstacles"; threats get "high levels of saturation, contrast and brightness" (Gwenaël Massé, [Game Developer](https://gamedeveloper.com/production/art-design-deep-dive-giving-back-colors-to-cryptic-worlds-in-i-dead-cells-i-)).
- Side-scroller tiles: "just add a bright outline to the surfaces"; "darker, receding tiles are using to indicate backgrounds" (Adam Saltsman, [Game Developer](https://gamedeveloper.com/art/sexy-tiles-sidescrollers)).
- Value test: desaturate the screenshot; "Contrast draws attention, and if everything is drawing attention, nothing will" (Peter Angstadt, [Game Developer](https://gamedeveloper.com/design/how-to-reduce-visual-confusion-in-your-game)).

## Maps

- Darkest Dungeon: rooms are "large grey squares at the end of a corridor", corridors "small, dark grey square tiles connecting rooms"; visited rooms get "a golden outline and a tick sign"; an obstacle tile is a wall that blocks passage until it is removed ([wiki](https://darkestdungeon.wiki.gg/wiki/Dungeon_map)).
- Strategic zoom that swaps units for icons (Supreme Commander) and corner maps in exploration platformers since Super Metroid (memory).

## Planner's recommendations (not decided)

14. Rooms: one building cut open, with shared walls and floor slabs that have thickness; solid masonry darkest, lit interior lighter, floor lines and openings brightest; cleared lit, seen dim, unknown solid.
15. Doors: open archways you can see through; a barricade and rubble are objects standing in the arch.
16. Storeys: a hatch in the slab with a ladder at one end of the room; a shaft kept for a lift later.
17. Breaking through: cracks that grow with each blow, then one burst with dust and a pile; the hole stays ragged; the same on slabs.
18. Far out: rooms simplify to one tile with one sign past a set zoom; a corner map only if floors outgrow the screen.

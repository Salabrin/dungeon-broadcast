# Research: intuition hints and inventories (2026-12-08)

Source material for P0.2 and P0.3. It explains intent; it is not a specification. Lines marked (memory) were not re-checked against a page.

## Hunches and passive perception

| Game | What it does | What we take |
|---|---|---|
| Disco Elysium | Passive checks roll silently; a success speaks up as one of the character's own inner voices. [Dev blog](https://discoelysium.com/devblog/2016/09/19/on-skill-checks) | Show only successes, in Mara's voice. |
| Baldur's Gate 3 | Passive Perception is a fixed score, 10 plus modifiers. [Wiki](https://bg3.wiki/wiki/Passive_checks) The game shows failed perception rolls over the party's heads, which tells the player something is hidden (memory). | Never show a failed roll. |
| Darkest Dungeon | A scouting chance reveals nearby rooms and corridors; secret rooms can only be entered once scouted. [Wiki](https://darkestdungeon.wiki.gg/wiki/Dungeon_map) | Trigger on arrival; reveal the category, not the details. |
| Pokémon Itemfinder / Dowsing Machine | Early versions say only that something is near; later ones point a direction (memory). | A direction with no distance is enough to act on. |
| Shattered Pixel Dungeon | Hiding things the player needs "ends up being annoying more often than interesting"; secrets became optional extras and searching got a real cost. [Blog](https://shatteredpixel.com/blog/coming-soon-to-shattered-better-secrets.html) | Hunches point at extras, never at the way forward. |

## Inventories

| Source | Finding |
|---|---|
| Tim Cain (Fallout, Arcanum, The Outer Worlds) | Lists are easy and controller-friendly but scroll. Grids make "full is full" obvious. Best for players: fixed-size icons on a grid that does not scroll. [Summary](https://turbo-wiki.pages.dev/tim-cain/ux-design/inventory-ui-grid-vs-list) |
| Out of Games, "Lost in the Grid" | Simple slot grids (World of Warcraft, Minecraft) scan and sort well but bloat. Shape grids (Diablo II, Path of Exile, Deus Ex: Human Revolution) make size mean something and force choices, and the tidying gets tedious. Keep currencies and quest items out of the main grid. [Article](https://outof.games/news/6699-inventory-systems-in-games-lost-in-the-grid/) |
| NGU Idle | Drag an item onto its twin to merge: levels add, plus one, to a cap of 100, each level worth 1%. Hotkeys merge or boost everything at once. Shift-click protects, ctrl-click trashes, right-click equips. Slots can be turned into auto-merge slots. A full pack discards new drops; a loot filter chooses what is discarded on pickup. [Guide](https://sayolove.github.io/ngu-guide/en/mechanics/inventory) |
| Backpack Hero | Arranging the pack is the game: where an item sits changes what it does. [Article](https://store.epicgames.com/news/backpack-hero-makes-inventory-management-a-blissful-delight) |
| Destiny 2, Diablo IV | Slot-first screens: pick a body slot and see only what fits it, with the difference from what is worn (memory). |

## Picking things up when the pack is a puzzle

| Game | What happens on pickup |
|---|---|
| Diablo II, Path of Exile | The item drops into the first gap of its shape. With no such gap it stays on the ground; nothing is rearranged for the player (memory). |
| Resident Evil 4 | If the item does not fit, the case opens with the new item held outside the grid. The player rearranges, turns or discards until it fits, or gives it up (memory). The remake added an auto-sort. |
| Deus Ex: Human Revolution | The game re-sorts and turns items by itself to make room. [TV Tropes](https://tvtropes.org/pmwiki/pmwiki.php/Main/InventoryTetris) |
| Backpack Hero | Loot appears loose beside the pack. The player drags it in and turns it with right-click; what is left outside is left behind (the last part from memory). [About](https://ashedletsky-pov.github.io/backpack-hero) |
| Dredge | A catch goes to the cargo grid held on the cursor; place it or throw it back (memory). |

## Item shapes

Two traditions. Loot games (Diablo II, Path of Exile, Resident Evil 4) use rectangles only, sized by kind: in Diablo II from 1 by 1 for a potion to 2 by 4 for a great bow ([wiki](https://purediablo.com/d2wiki/Inventory_size)), with helms 2 by 2, body armour 2 by 3 and belts 2 by 1 (memory). Packing games (Dredge, Backpack Hero, Backpack Battles, Save Room) use irregular shapes that echo the object, with no shared standard ([overview](https://www.gaming.net/best-games-with-inventory-tetris/)).

## Equipment slots

Diablo 4 has helm, chest, gloves, legs and boots, an amulet and two rings, and a main and an off hand ([list](https://segmentnext.com/diablo-4/mechanics/item-slot-types)); the slots stand in two columns beside the character model (memory). Path of Exile 2 has helmet, body armour, gloves, boots, belt, amulet, two rings, two hands with a weapon swap, flasks and up to three charm slots, and the belt decides how many charm slots are open ([guide](https://mobalytics.gg/poe-2/guides/equipment-guide)); its slots are arranged like a body, helmet at the top, armour in the middle, weapons at the sides, belt under the armour, gloves and boots at the lower corners (memory). Diablo II draws the same arrangement over a figure, and its belts add rows of potion slots (memory).

Mocks of the three options: https://claude.ai/artifact/6V1DC5gdfyqmo9YhVphy2Q

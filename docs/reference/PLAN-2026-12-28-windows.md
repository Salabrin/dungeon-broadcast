# The windows: her pack and sheet, a gift, the floor's end (2026-12-28)

Source material for the stage after UI.1. A proposal, not a specification. Gilad chose "The windows" as the next piece of the player's screen on 2026-12-28. Placement rules are in [SCREEN-RULES](SCREEN-RULES.md); pack research from 2026-12-08 is in [intuition and inventories](RESEARCH-2026-12-08-intuition-inventory.md).

Mock to operate, with today's captures and the reference pictures: https://claude.ai/artifact/7qLxe9M6vU9f3Rn3y6SHB1 (source in [mocks/player-windows](mocks/player-windows/); third-party pictures are on the page only).

## As it is today (build `3346895`, read from captures and code)

| Window | What it does | What is wrong |
|---|---|---|
| Pack (`#inventory`) | 1,100 wide, covers the map. Figure with slots, 8 by 6 shape grid, belt pockets, floor tray. Drag, right-click, R. | Time keeps running under a window that hides the map (`src/main.ts` stops time only for `.window[open]`, and the pack is not one). On a phone the hint still names drag, right-click and R. Opened from three places (portrait, Pack, I). |
| Sheet | Six numbers in a 390-wide window. | A window of its own for six numbers; what she wears, which makes those numbers, is in the other window. |
| Gift opening | Dimmed stage, crate, card, Continue. Stops time. | Every crate takes the stage whatever its tier. |
| Floor's end (`#win`) | A paragraph, two viewer numbers, "Biggest changes", New floor. | Reads as a paragraph; the heading shows with nothing under it when there were no changes; no way to look at the floor again. |
| Menu | Clock, history, a note about saving. | Nothing; it only needs the shared frame. |

Four windows have four frames: Close is top right on the pack, bottom left on sheet and menu, absent on the other two.

## Proposal

1. **One frame.** Name top left, close mark top right where closing is allowed (Esc does the same), one main button bottom right in gold. Planner's assumption; small and reversible.
2. **Her window.** Pack, worn things and numbers are one window opened from her card (portrait, Pack and I all lead there; the Sheet button goes). Pillar: everything has one home. Planner's assumption, told to him.
3. **Press, then act.** Pressing a thing shows its card, and the card carries what can be done: wear, take off, leave here, pick up. Dragging stays. This is what a phone needs, and it is the form a later "do it for me" can use. Planner's assumption.
4. **Where her window sits** is his choice: beside the map (Dredge, Backpack Hero, Loop Hero keep the place in view) or over it as today (Moonlighter's book). Recommended: beside. Time keeps running beside the map, because he can see it; a window over the map stops time.
5. **How a gift opens** is his choice: every crate on the stage as today, or only rare and better, with common and uncommon opening where they stand under a small card that leaves by itself. Recommended: by tier. Pillar: quiet at rest, loud when it matters.
6. **The floor's end** is his choice: a summary window (four numbers, what moved the audience, what is still on the floor, "Look at the floor", "Next floor") or only a line over the map. Recommended: the summary. Backpack Battles puts a "Hide" eye on its result; Moonlighter and Darkest Dungeon give a small result window.

## Not covered

A full pack when a gift arrives, opening several crates at once, sorting or "merge all", bags that add cells, the rarity ladder, and the viewer window. The summary's "what the audience came for" list needs nothing new from the rules if it uses the viewer history that the chip already keeps; that is to be checked when briefing.

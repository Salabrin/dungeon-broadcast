# Shape-grid packs in other games, and Mara's window rebuilt from them (2026-12-29)

Why: [his play notes 2 on UI.3](../stages/UI.3/PLAY-2.md): "Are we working off a reference here? I think we should find some references for games that have these types of grids."

Page with the pictures and a working mock: https://claude.ai/artifact/QSRKSQyhjt7ZmqaHNqQV6b. Its source without third-party pictures: [mocks/maras-window-2](mocks/maras-window-2/). The pictures are store screenshots (Steam store API); they are on the page and in the project files, never in this repository.

## What was looked at

Store screenshots of thirteen games were listed; these four show their inventory and were read at full size (1920 by 1080). Sizes are measured on the pictures by eye and ruler, good to a few pixels.

| Game | Where the window sits | Pack cell | Worn gear | Numbers |
|---|---|---|---|---|
| Stoneshard (store app 625960) | A window on the right, about 35% of the width; the world stays visible beside it | about 54 px, 5% of the screen's height; the grid spans the window | A compact block of slots above the pack, each slot the size of its item; no body drawn | None in this window |
| Last Epoch (899770) | A panel on the right | about 48 px, 4.4%; the grid spans the panel | A block of slots above the grid; the body is the character in the world | None in this window |
| Dredge (1562430) | A panel on the right | about 60 px, 5.5% | Not applicable | Three, in a short strip above the grid |
| Backpack Hero (1970580) | Over the middle of the screen | about 95 px, 8.8% | Not applicable | None |

In all four an item is a picture drawn to its shape and fills its cells; a count is a small number on the item; details appear in a card beside the item.

Not found among the store screenshots, so nothing is claimed about them here: Diablo IV, Path of Exile, Path of Exile 2, Resident Evil 4, Titan Quest. Listed but not read at full size: Escape from Tarkov, Backpack Battles, Grim Dawn, Diablo II Resurrected.

## Ours, measured the same way

Fix round 1 at 1440 by 900: pack cell 30 px, 3.3% of the height; the pack about a quarter of the window's width; a body 320 by 620; seven numbers as seven tall rows; the window stretched to the bottom of the screen.

## What the second mock does (proposal, not approved)

- Pack cell 52 px at 900 high (5.8%), the pack across the window's full width and the largest thing in it.
- The window is as tall as its content and 496 px wide (600 before). It is shorter when the worn gear is folded away or nothing lies on the floor.
- Worn gear on top, its slots assembled like a person: helm above with the neck beside it; main hand, body, off hand; ring, belt, ring; hands, legs, feet. Each slot is sized to what it takes. No body picture behind them (Last Epoch; his words in PLAY-2).
- The numbers on a tab of their own named "Stats", the window the same size on both tabs, each with its meaning written out (his words; Last Epoch and Stoneshard keep them out of the pack's window too).
- A thing's card floats beside the thing on hover, with what changes if she wears it; a press pins it and shows its buttons.
- Items as pictures that fill their shape. The mock's pictures are quick stand-ins; real ones belong to the art work.

Mock-only inventions: the item pictures, the slot block's exact arrangement, every pixel size. Dragging is not in the mock; it stays as built.

## Open, his to decide

Whether this mock is what gets built.

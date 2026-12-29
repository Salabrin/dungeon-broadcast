# UI.3 fix 2: Mara's window rebuilt from the approved mock

Source: [PLAY-2](PLAY-2.md) (his words, ending "Approved" on the mock) and [the references](../../reference/RESEARCH-2026-12-29-grid-packs.md). Branch `stage/ui.3-maras-window`, the existing conversation. No change in `src/sim`.

**The mock is the specification for layout and behaviour**: `docs/reference/mocks/maras-window-2/` (`index.html`, `mock.js`; open `index.html` from disk). Its item pictures, its numbers' values and its simplified rules are stand-ins: the game's own items, values and orders stay. Where this note and the mock disagree, this note wins. This replaces FIX-1's changes 1 to 4; FIX-1's 5 to 7 stand.

## Fun question

Is the pack now comfortable to read and sort beside a running game, and does the window stay out of the map's way?

## The window

1. **Size.** On the desk the window is about 496 px wide at 1440 by 900 and only as tall as its content; it never stretches to the bottom of the screen. Its height is the same on both tabs: the Stats tab takes the Gear tab's height. Scale it with the screen's height as the mock does (factor = height / 900), checked at 1280x720, 1440x900 and 1920x1080.
2. **Head.** "Mara", "Level 1", two tabs **Gear** and **Stats**, the close mark. Nothing else.
3. **Gear tab, top: the loadout, assembled like a person.** Rows, centred on one axis: head with neck beside it; main hand, body, off hand; ring, belt, ring; hands, legs, feet. Each slot is a tile sized to the largest shape it takes, in one slot unit (34 px at 900 high in the mock). No body picture behind the slots; remove the silhouette. An empty slot shows its name, small and faint. A worn item is drawn in its tile at the largest size that fits. Belt pockets are a column of three at the right of the loadout; the two that need a belt look locked until she wears one.
4. **Gear tab, below: the pack.** Across the window's full width. Cell 52 px at 900 high (5.8% of the screen's height; never under 5%). The side pouch keeps its hatched, locked look in its real place. "Pack" and the free-cell count above it.
5. **On the floor here.** A row under the pack, present only when something lies where she stands.
6. **One line of help** at the foot: hover to read, press to choose, drag to move.
7. **Stats tab.** One table: name, value right aligned in tabular figures, and its meaning written out in a third column (the words FIX-1 change 2 produced). Combat power first, in the accent colour.

## Reading and acting on a thing

8. **Hover** over any thing (pack, slot, pocket, floor row) shows its card beside it, outside the window on the map side, level with the thing and kept on screen: picture, name, kind, count, its numbers, and "If Mara wears it" with what changes against what that slot holds now (the game's existing comparison). On hover the card says "Press to choose what to do".
9. **Press** pins the card and adds the buttons (the same orders as today: wear, take off, pocket, drink, leave here, pick up, turn). Pressing elsewhere unpins it. The card at the bottom of the window goes.
10. Touch has no hover: a press shows the pinned card. The phone sheet keeps its tabs, renamed to match (Pack, Worn, Stats), and takes changes 7 to 9; no other phone work in this round.
11. Drag, right-click, R and double-click behave as they do now, on the larger cells and the new slots.

## Unchanged from FIX-1

Stop and what she is doing live only on her card on the map, which stays visible beside the window. An item's picture fills its shape, with no name written on it; keep the one function that returns an item's picture for a shape and turn.

## Out of scope

New art for items or a body, new rules, sound, the phone layout beyond line 10.

## Planner's assumptions (told to the director; reversible)

- The tab is named "Stats".
- Slot unit and cell size as in the mock; the builder may adjust by a few pixels to keep everything on one axis.
- The card sits on the map side of the window.

## Checks

`npm run build`, `npm test`, `git diff origin/main...HEAD -- src/sim` empty, bot 30 and floors identical to main. Extend `ui3-mara` at the three desk sizes and 390 wide to assert: the pack cell is at least 5% of the screen's height; the window's bottom edge is above the screen's bottom with a visible gap at all three desk sizes; the window's height is equal on both tabs; the head slot is above the body slot and the feet slot below it, all on one axis within 2 px; hover shows the card without buttons and a press shows it with buttons; no Stop inside the window. Read the pictures beside the mock before reporting, and say where the build differs from it. Merge `origin/main` first and say what conflicted.

## Report

Branch, final commit, game commit, footer stamp, totals, what you chose where the note left room, differences from the mock, what is known to be wrong. No pull request.

# UI.4: The floor's end

Builder: Codex, a NEW conversation. Branch `stage/ui.4-floor-end`, cut from `origin/main`. This brief and the mock are on `origin/claude/project-thread-1jsd9k`; bring them over as the prompt says.

## Fun question

When a floor is finished, does the ending feel like a moment worth reaching, and can he tell at a glance how the broadcast went and what she walks away with?

## His words

- 2026-12-28, on what follows the first screen stage: "The windows" (pack, gift opening, the floor's end).
- 2026-12-29, card "what the player's screen work does next": "The floor's end screen".
- 2026-12-29, card "where the floor's end summary sits, after trying both in the mock": "A · Centre stage".

He picked the layout on the mock; he has not said "approved" to every line of it. The rest stands on the planner's assumptions below.

## Today, checked against the code at `c369f04`

`showWin` in `src/main.ts` fills `#win` (in `index.html`) with `floorViewers` (`src/ui/viewers.ts`: final viewers, peak, biggest changes), one paragraph from `winText` (`src/ui/strings.ts`), and one plain button per unopened crate in her room. It shows once `state.won` and the gifts have settled. "New floor" is the window's only way on.

## The specification

**The mock is the specification for layout, order and behaviour**: `docs/reference/mocks/floor-end/` (`index.html`, `mock.js`; open `index.html` from disk; use layout "A · Centre stage"; layout B is not built). References and reasons: [RESEARCH-2026-12-29-floor-end](../../reference/RESEARCH-2026-12-29-floor-end.md). Every number, moment and item symbol in the mock is invented; the game's own values, words and item pictures are used. Where this note and the mock disagree, this note wins.

## Scope

1. **The window.** A panel in the centre, about 760 px wide at 1440 by 900, as tall as its content, the map dimmed behind it. It scales with the screen's height as Mara's window does. It replaces the content of `#win`. Time is stopped while it shows, as today.
2. **Title.** "Floor 1 cleared", under it the floor's name and the time taken as minutes and seconds.
3. **Three headline figures.** Viewers at the end with the peak beside it, in the accent colour; rooms cleared of the total; Mara's level.
4. **The broadcast.** The floor's viewer line (the game already draws one; reuse it) and the three viewer changes that moved the count most, gains and losses alike, each with its reason in the game's existing words and its amount in green or red.
5. **She carries out.** Everything she wears and holds in pack and pockets, one tile each with the item's picture, gifts outlined in their tier's colour. Hover or press shows the item's existing card. If the row would pass two lines, show the worn things and the gifts and end with "+N more".
6. **Unopened crates.** If any crate is unopened anywhere on the floor, one line says how many and one button opens them in turn through the existing opening; the summary returns when the last is done. This is drawing and existing orders only: if a crate out of her room cannot be opened by an existing order, keep today's rule (her room only), say so in the line's count, and report it.
7. **The floor.** Aligned rows, name left and value right in tabular figures, only from what the state holds: rooms cleared of the total, scouted before entering, walked in blind, fights won, knocked out, draughts drunk. Add a row only if its number is already recorded; invent no counter. No prose paragraph.
8. **Leaving.** Two buttons at the bottom right: "Look around" hides the summary and returns the camera and map to him, with one "Back to the summary" button in the top right corner in its place; and the main button, "New floor", which does what today's button does. "Floor 2 is not built yet." stays as a quiet line at the bottom left.
9. **Arrival.** The title, the three figures and then each row come in one after another over about three seconds, and the viewers figure counts up from the floor's starting count to the final one. A press anywhere in the window, or any key, finishes it at once. With reduced motion everything is simply there. Reopening it after "Look around" does not replay.
10. **Words** in `src/ui/strings.ts`. `winText`'s paragraph goes; keep its numbers as rows.
11. **Phone.** At 390 wide the panel is one column, full width with a margin, scrolling inside itself if taller than the screen, buttons pinned at its foot. No other phone work.

## Out of scope

Any change in `src/sim` (no new counters, no rule for a second floor, no clock), sound, new art, layout B, a full history of viewer changes (it stays in the menu).

## Checks

`npm run build`, `npm test`, `git diff origin/main...HEAD -- src/sim` empty, bot 30 and floors identical to main, a build with `VITE_WORKBENCH=0` clean. A new capture suite `ui4-floor-end` that finishes a floor by normal play or the existing dev route, at 1280x720, 1440x900, 1920x1080 and 390x844, and asserts: the window is centred and inside the screen with a margin; the three figures equal the state's values; exactly three changes are listed and they are the largest by size; every row's value equals the state's; the arrival finishes on a press; reduced motion shows everything at once; "Look around" hides it and "Back to the summary" restores it without replaying; "New floor" starts a floor. Read the pictures beside the mock before reporting and list every difference.

## Assumed by the planner (say if any is wrong)

1. The broadcast leads, because the game is a broadcast.
2. Three changes, not a list.
3. "Look around" exists.
4. The arrival counts up over about three seconds and a press skips it.
5. She "carries out" everything she has; nothing is lost between floors (there is no second floor yet).
6. Crates anywhere on the floor are offered if an existing order allows it.

## Results

(the builder fills this in)

**Verdict**: not played yet

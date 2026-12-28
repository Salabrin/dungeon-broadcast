# UI.1: The frame (Corners)

For a NEW builder conversation. Branch `stage/ui.1-frame`, cut from `origin/claude/project-thread-1jsd9k` (main at `1f31819` plus this note and its references). Do not merge into main.

Fun question: with the bar, the column and the log gone, is watching her the main thing on screen, and can he still find everything in one look?

## His words and picks (2026-12-28)

"It's becoming overflowing with buttons and toggles with no clear logic on arrangment, order, heirarchy, UI." Then, on cards: the four pillars ("Adopt all four"), "Pause only", "One switch, one strip", and the layout "A · Corners" after operating [the mock](../../reference/mocks/player-screen-layouts/index.html). The rules this stage implements: [SCREEN-RULES](../../reference/SCREEN-RULES.md). Open the mock and use it before writing code: it is the specification of where things are and how they behave, and of nothing else. Its greys, its fake rules and its straight-line walking are not.

## Scope

This stage moves and regroups what exists. It adds no rule to the game: no file under `src/sim` should change. If one must, stop and say why first.

1. **The scene fills the window.** The top bar, the side column, the log under the map and the footer are gone. `#map` is the whole app; the groups below float over it.
2. **Top left.** The floor (number, name, rooms cleared) as one small chip. Under it the session group: Pause (space), Follow Mara (today's "Find Mara"), Menu. The menu is a window holding the time on the floor, the history (today's log, the last 30 lines, newest first) and the line about progress being kept in this browser.
3. **Top right.** The viewer chip as today. Under it, alerts: a log line of kind `bad` becomes a red alert that stays until dismissed; a line of kind `gold`, and a gift arriving, becomes a plain alert that fades after about nine seconds; every other line goes to the history only. At most four show. An alert is words and a dismiss button; no new "Show me" yet. One exception, because it exists today: the breach notice becomes a red alert that keeps its press (it closes the pack and centres the attacked door), as the alert's one button, "Show me". Its capture checks stay as they are.
4. **Bottom right: Mara's card.** Portrait (press: the pack), name, level and title, power. Then **what she is doing**, the most prominent line on the card, with time left where there is one, and under it her state in words when something is wrong (tired, replacing today's badge). **Stop** sits beside that line whenever the `stop` order is allowed. Health, stamina, experience as bars with no numbers; the numbers are the hover title. Supplies as a count. Each tool she holds with its uses; pressing a usable pickaxe starts aiming (key P stays) and the card says so while aiming. Pack (key I) and Sheet.
5. **Sheet.** A small panel opened from the card: attack, armour, sight, scouting skill, searching skill, intuition. These leave the always-on screen.
6. **Camp leaves the bar.** Key C and pressing the room she stands in offer Rest and Make camp with its cost, where the map's choices already appear; a refusal shows its reason there. The question over the map and `#camp-control` go. Check how the map's choices and `campControl.ts` work today and reuse them; do not build a second menu system.
7. **Pause only for the player.** 1×, 2×, 4× and New floor move to the strip. Plus and minus change speed only while the strip is showing.
8. **The strip.** One bar along the bottom edge, hidden at the start, shown and hidden by the backquote key and by a small mark in the bottom left corner. It holds TESTING (1×, 2×, 4×, New floor, the floor's seed) and, when `__WORKBENCH__` is built in, DEV (Dev, Fog, Free camera, Whole floor, with their keys F, V, Home unchanged). The workbench now opens from its Dev button; backquote no longer opens it. Hidden, the strip leaves no trace and Mara's card sits at the corner; shown, the card moves up above it. Whether it is showing is not saved.
9. **The build stamp** stays on screen, tiny, in the bottom right corner under the card's margin, because reviews need it.
10. **At 390 wide** the same parts fold as in the mock's Phone size: the floor chip and the session group top left, viewers top right, at most two alerts, and Mara's card as a strip along the bottom without her name line. Every control stays reachable and at least 40 px tall.
11. Every word goes in `src/ui/strings.ts` (dev words where the workbench's words live).

## Out of scope

"Show me" on alerts, ranking, and the coming-back summary (UI.2). Zoom buttons and a far view for the player (UI.3). A full touch pass (UI.4). Any change to the pack window, the gift opening or the floor's end beyond what moving their openers needs. Any change of colour, type or art: keep today's look for the parts. The workbench's own screens. Room sizes, movement and sight: the main thread is reworking them, so do not tie the layout to today's room sizes.

## Assumed by the planner (told to Gilad; he tried them in the mock, he has not ruled on each)

- Camp moves from a button to the room's choices; Stop sits by her line.
- The log leaves the screen; alerts and the history replace it.
- Backquote changes from "open the workbench" to "show the strip".
- Plus and minus work only while the strip shows.

## Depends on decisions

[DECISIONS](../../DECISIONS.md), 2026-12-28, the player's screen.

## Checks

- `npm test` passes with the same count as main. `npm run bot 30` and `npm run floors` are identical, line for line, to main at `1f31819` (run them there first and keep the logs): no rule changes.
- The existing capture suites press things this stage moves (`button[data-speed]`, `#openPack`, `#camp-button`, `#newfloor`, `#find`). Keep an id where its control survives, show the strip in the capture helper where a suite needs speed, and move each assertion to the control's new home. Never drop or weaken one; list every assertion you moved in the results.
- A new suite `ui1-frame` at 1440 by 900 and 390 by 844, with assertions and not pictures alone: at rest nothing is docked and the map's box equals the window; the strip is absent until backquote, then holds every testing and dev control, and the workbench opens from it; pressing her room offers camp and the camp is made by a real click; Stop appears during a search and stops it; a knock-out raises a red alert that stays, a find raises one that fades; the history holds the lines; the sheet shows the six numbers; pressing the pickaxe aims; at 390 every control is inside the window.
- Read the PNGs. No console error or warning. Play the opening minute through the real controls.
- A build with `VITE_WORKBENCH=0` has the strip with TESTING only.

---
Built: not yet
Results:
Known wrong:
Verdict: not played yet

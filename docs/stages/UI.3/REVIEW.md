# UI.3 review (planner), 2026-12-29, at `2e8b6eb`

Built, not accepted. The play link shows this stage merged locally with `stage/p1.20-sight` (`005fb79`), because that stage was on the link waiting for Gilad; the footer reads `ae2ffd9 (2026-12-29 09:40 UTC)`, a merge commit that exists only in the planner's worktree.

## Checked by the planner

- On `2e8b6eb`: `npm run build` pass; `npm test` 588 of 588; `git diff origin/main...HEAD -- src/sim` empty; `SHOT_SUITE=ui3-mara` pass, pictures read at 1440 and 390.
- On the merge with P1.20 (no conflict): build pass; 598 of 598 tests; `ui3-mara` and `p119-proving` suites pass.
- Not rerun: `npm run bot 30`, `npm run floors` (no rules change; the builder reports both identical to main) and the other eleven capture suites the builder reports.

## What the pictures show

- Desk: a panel on the right under the viewers chip, 560 wide. Head: her name, class, level, power, the close mark, the doing line and both bars. Figure with slots, belt pockets, the pack grid, the floor tray, six numbers, and at the bottom the selected thing's card with its buttons (Wear, Leave here, Turn; Put in a pocket, Drink; Take off). The map is not dimmed and Mara stands in the visible part.
- A refusal ("That item does not go there.") shows under the buttons.
- Phone: a sheet from the bottom with Pack, Worn and Numbers tabs; Mara is visible above it. The menu has the shared head.

## Findings

1. Phone, with a thing selected after a refusal: a held-item ghost sits over her name in the head (`390-08-refused.png`). Cosmetic.
2. Desk: the figure's slots are small in the 200-wide column and some labels touch ("Off hand", "Hands"). Legible; for his eye.
3. Builder's limits stand: floor loot can overlap Mara's sprite; panning by hand can take her out of view until Follow Mara; phone checks used touch emulation.

## Not checked

How it feels to sort the pack while the game runs, which only playing shows.

## Fix round 1, at `f3b593a` (2026-12-29)

Built, not accepted. The play link shows it merged locally with `stage/p1.20-sight` (`005fb79`): footer `51f29ee (2026-12-29 11:32 UTC)`, a merge that exists only in the planner's worktree.

Checked by the planner:

- On `f3b593a`: build pass; 588 of 588 tests; `git diff origin/main...HEAD -- src/sim` empty; `ui3-mara` pass at 1280, 1440, 1920 and 390; pictures read at 1440, 1280 and 390.
- On the merge with P1.20 (only `docs/STATUS.md` conflicted): build pass; 598 of 598 tests; `ui3-mara` pass.
- `p119-proving` fails on the merge at `tools/shot-proving.mjs:191` (Mara's gap to the gatekeeper is 2 to 2.4 steps, not 0). It fails the same way twice on `stage/p1.20-sight` alone on this machine, so it belongs to that stage; the space thread is told. It passed on the first merge this morning.
- Not rerun: bot 30 and floors (no rules change; the builder reports both identical to main).

His seven notes against the pictures:

1. Dead space: gone at all three desk sizes; the thing's card sits under the content.
2. Numbers: one aligned table, "0 of 3". The meaning line shows at the foot of the table, away from the row pressed.
3. Slots: drawn at the size and shape of what they take, no written labels.
4. Body: a flat silhouette; slots sit on their parts.
5. Head: "Mara, Level 1". Combat power is the first row of the numbers, meaning "3 x attack + 4 x armour + max health."
6. Stop: only on her card, which stays beside the window.
7. Items: the symbol spans the item's box, no name at rest.

Findings:

1. The figure took the height and the pack grid shrank: about 242 px wide at 1440 (305 before), cells near 30 px, while the figure is 320 by 620. The pack is where the work happens.
2. A symbol runs outside the cells of a shape that is not a rectangle (the lamp cap's T).
3. Phone: the Worn tab scrolls to reach feet and pockets.
4. Carried: floor loot can overlap Mara's sprite.

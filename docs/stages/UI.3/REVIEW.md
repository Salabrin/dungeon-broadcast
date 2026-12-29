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

# UI.2 review (planner), 2026-12-28, at `62891cb`

Built, not accepted. Play link build stamp: `62891cb (2026-12-28 15:01 UTC)`.

## Checked by the planner

- `npm run build`: pass. `npm test`: 581 of 581 (42 files).
- `npm run bot 30`: 215 lines, identical to the P1.18 baseline apart from npm's four header lines. `npm run floors`: not rerun; the builder reports it identical to `main`.
- Rules diff read (`src/sim/gifts.ts`, `rules.ts`, tests): one roll at the award from its own stream (`upgradeRng`, the seed salted), `tier` shown and `realTier` kept, the item picked from the real tier, a legendary capped, save version 20. `revealSeconds` is gone from the rules; the beats are a table in `src/ui/gifts.ts`.
- `SHOT_SUITE=ui2-opening`: pass. Read by eye: every tier at wait, breath and card; the legendary cracks, burst and card; an epic that turns legendary; reduced motion; the legendary at 390 wide; "Show it in her pack" landing on the item.

## What the pictures show

- The ladder is there: common barely dims and has no rays; rare has faint rays and Skip; epic is dark with rays and sparks; legendary goes black around the crate, then gold rain and a glowing card.
- The upgrade starts as an epic crate with epic words, then the light and heading turn legendary and the card is a legendary item.
- Cards and buttons fit at both widths. No console errors in the suite.

## Findings

1. Words: the card says "Placed in your pack" and the button beside it says "Show it in her pack". One voice is needed. Small; for a fix round or the next stage.
2. The legendary crate shows its rays while it waits for the first press. The brief asked for rays behind the crate without saying when; the mock starts them at the breath. For Gilad to judge by playing.
3. The "why" line reads "Level up · 130 viewers" in the captures; in play it names whichever event tipped the meter. Not checked by the planner across event kinds.
4. Version 19 saves restart (builder's note). Acceptable for a prototype; said to Gilad.

## Not checked

The full `npm run shot` (the builder reports the three gift suites), `npm run floors`, and the feel of the timing, which only playing shows.

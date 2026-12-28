# UI.2: The gift opening

For a new builder conversation. Branch `stage/ui.2-gift-opening`, cut from `origin/claude/project-thread-1jsd9k` (main at `96f93e4` plus this brief and its research).

## Fun question

Does opening a crate feel like a loot box: a small, quick pleasure for a common one, a held breath and a roar for a legendary one, and now and then the luck of a crate that comes out better than it looked?

## His words

2026-12-28 ([in full](../../history/DECISIONS-2026-12-28-t.md)): "the idea is to get a proper lootbox experience. Obviously the better the lootbox the better and more bombastic the experience, but I always want the luck of the draw feel. For common way more muted, and increases in intensity with rarity, but always some celebration and anticipation." The same day he picked "Yes, now and then" for a crate that can come out better than it looked.

The mock he pressed through is the reference for feel, not for code: https://claude.ai/artifact/EAQZVTuLVN9KPPDpFwp6k5 (source `docs/reference/mocks/gift-opening/index.html`; open the file in a browser). Where it came from: [research](../../reference/RESEARCH-2026-12-28-gifts-and-collapse.md).

## Today, checked against the code at `96f93e4`

- `src/sim/gifts.ts` `earn()` sets a crate's `tier` from the viewer count (`tierAt`) and picks its item (`def`) from `g.rng` when the crate is awarded. `openCrate()` grants that item.
- `src/ui/gifts.ts` `createOpening()` plays every tier the same way: dim, a leak of light, a card back, one press to flip, one to close. Only `RULES.gifts.revealSeconds` (1, 1, 2, 3, 3) and the colour differ. Time is stopped while it is open (`src/main.ts`).
- The crate on the map is drawn in its tier's colour (`tierLight`), so the tier is known before the press.
- The game has no sound.

## Scope

**1. A crate can come out better (rules).** When a crate is awarded, roll once whether it is one tier better than it looks. Keep both on the crate: the tier it shows on the map (from `tierAt`, as today) and the tier it really is; the item is picked from the real tier. A legendary cannot go higher. The chance is one number in `RULES.gifts` (planner's assumption: 0.12). Draw the roll from its own seeded stream so that the items crates give on a seed stay what they are today whenever no crate is upgraded. The map and any text before opening use the shown tier; the view never decides the outcome.

**2. The opening, one sequence with five intensities (view).** Replace the body of `createOpening()`. Every tier has the same beats, and each beat grows with the real tier. The numbers live in one table (in `src/ui`, since they are presentation), starting from the mock's:

| Beat | Common | Uncommon | Rare | Epic | Legendary |
|---|---|---|---|---|---|
| Presses on the crate to break it open | 1 | 1 | 2 | 3 | 3 |
| The breath before it gives (crate rattles, light in the tier's colour leaks) | 0.2 s | 0.4 s | 0.7 s | 1.0 s | 1.7 s, crate lifts |
| How far the screen dims | a little, the room stays readable | more | clearly | dark | black but for the crate |
| Rays behind the crate | no | no | faint | yes | strong |
| Flash on the burst | no | no | light | medium | white-out |
| Screen shake | no | no | no | yes | yes, longer |
| Sparks | about 10 | about 20 | about 45 | about 90, some rain down | about 200, gold rain |
| Viewers chip jumps | no | no | no | yes | yes |
| Item card | plain | plain | glow | strong glow | glow and a moving shine |

- Each press visibly cracks the crate further (lid lifts, more light) and gives a hit. The prompt under it says what to do ("Press the crate", "Again", "Once more"). Space and Enter press it too.
- **The upgrade.** For a crate that is better than it looks, the sequence starts as the shown tier. Partway through the breath the light changes to the real tier's colour with a hit of its own, the heading changes to the real tier, and the rest (the remaining breath, burst, card) plays at the real tier's intensity.
- **Why it came.** The heading names the tier, and under it one line built from what the crate already carries (`cause`): the viewer count at the award, and the event that tipped it if that is cheap to name from the viewer history. Do not invent reasons.
- **The card** is the existing item card (`showItemCard`), with where it went ("Placed in your pack" or the pack-full line), then **Continue** as the main button, bottom right. From rare up, also **Show it in her pack**, which closes the opening and opens the pack with that item focused.
- **Skip** appears during a breath longer than half a second and jumps to the card. Nothing else skips.
- **Reduced motion** (`prefers-reduced-motion`): no shake, no flash, no moving rays or sparks; the dim, the colour, the presses and the card stay.
- Words in `src/ui/strings.ts`. No text or number on the map changes.

**3. Several crates.** Nothing new in the rules. At the floor's end the window already lists unopened crates; leave that as it is.

## Out of scope

- Sound. The mock has placeholder tones; the game has no sound yet and this stage does not add it.
- Mara's window beside the map, the floor's end and a floor on a clock. They are separate stages.
- New items, new tiers, changes to how viewers earn a crate, opening several crates in one sequence, crates chosen by a backer.
- Hiding the tier on the map.

## Checks

- Rules: tests that the roll happens once at the award, that shown and real tier are both saved, that a legendary never upgrades, that the item comes from the real tier, and that with the chance at 0 every crate and item on a seed is what it is on `main`. A crate still pays out exactly once, including after a reload between award and opening.
- Saving: the save version goes up; an old save either loads with every existing crate shown as it is, or is refused cleanly.
- `npm run bot 30` and `npm run floors` against `main`: record every summary line that moved. Only lines that follow from upgraded crates may move.
- View: a capture suite for the opening with a still of each tier at the wait, the breath and the card, an upgraded crate before and after the change of colour, reduced motion, and the legendary at 390 wide. Read the PNGs: the card fully on screen at both widths, nothing overlapping, zero console errors. Real presses on the drawn crate.
- The existing gift suites (`p11-gifts`, `p08-pack-and-opening`) are updated where their assertions named the old phases, with each moved assertion listed in Results.

## Assumed by the planner (say if any is wrong)

1. One crate in eight or so comes out better (0.12), and only by one tier.
2. The tier shown on the map stays the honest lower tier; the surprise is only upward.
3. Presses 1, 1, 2, 3, 3 and the times in the table.
4. No sound in this stage.
5. Time stays stopped during an opening, as today.
6. The "why" line uses only what the crate already records.

## Results

2026-12-28 · Game commit `a4b487f` · Footer `a4b487f (2026-12-28 11:11 UTC)`. Built for director review. No sound.

- Build and docs check passed. 581/581 tests across runs. The workbench generator probe timed out alongside Chrome, then its file passed 10/10 alone with the original timeout. Save 20 rejects v19. Tests cover a single award roll, the cap, both saved tiers, the real item, one payout through retreat, knockout and reload, and eight exact seed 4 awards from main with upgrades off.
- Against main `96f93e4`, no summary lines moved. Both complete logs matched byte for byte. Bot 30 had 215 lines and 158/180 finishes (Rush 8/30, all others 30/30). Gift counts report shown tiers. Floors had 198 lines, 200 seeds, 18 rebuilds and zero emergency floors.
- Chrome at 1440×900 and 390×844. All three suites passed at 1.00× with zero console errors and four SwiftShader ReadPixels diagnostics per suite. Inspected 97 PNGs under `artifacts/shots/` in `ui2-opening-2026-12-28T11-13-24-350Z`, `p11-gifts-2026-12-28T11-12-24-017Z` and `p08-pack-and-opening-2026-12-28T11-11-32-114Z`. Real presses, the first minute, five tiers, Epic turning Legendary across reload, reduced motion and pack focus passed. Cards and actions fit both widths. Fixed shine overflow, a tooltip covering the prize and a landing alert revealing it early.
- `p11-gifts` moved dim to wait, leak to breath, card-back concealment to the breath, flip/reveal to automatic card after 1 or 3 presses, and close to Continue. On the full phone pack, X now leaves wait and breath alone. Space, Enter, Space crack the crate and only Skip jumps to the card. `p08-pack-and-opening` had no gift phases. Only its save expectation moved from 19 to 20, as in the other captures and the tuned-save check.
- Builder choices. Keep `tier` for the map and `realTier` for the prize. Roll 12% on a separate seeded stream. Use the shown press count, then change colour at 45% of the real breath. Name the first matching viewer event alongside the award count. Focus the exact item in the pack or its floor strip on overflow.
- Known limits. Old progress restarts. Common and Uncommon breath stills use a second take with Chrome time held after the click. Full interactions run at normal browser speed. The local mock needed the sibling window images to show its backdrop. The feel of the wait and surprise awaits Gilad’s playthrough.

**Verdict**: accepted by Gilad on 2026-12-28 (his word "Approved" after playing `478bbad`, with fix round 1).

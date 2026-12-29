# UI.3: Mara's window beside the map

For a new builder conversation. Branch `stage/ui.3-maras-window`, cut from `origin/claude/project-thread-1jsd9k` (main at `1ca73fa` plus this brief and its plan).

## Fun question

Can he sort her pack, change what she wears and read her numbers while still watching the room she stands in, and can he do all of it with presses alone?

## His words

2026-12-28 ([in full](../../history/DECISIONS-2026-12-28-t.md)): his picks "Beside the map" for where Mara's window sits, and "Mara's window now" for what is built next. The pillars it serves are in [SCREEN-RULES](../../reference/SCREEN-RULES.md): the map is the show; everything has one home.

The mock he chose from is the reference for layout and behaviour, not for code: https://claude.ai/artifact/7qLxe9M6vU9f3Rn3y6SHB1 (source `docs/reference/mocks/player-windows/index.html`; "Mara's window", "Beside the map", at Desk and Phone). Why: [the windows plan](../../reference/PLAN-2026-12-28-windows.md).

## Today, checked against the code at `1ca73fa`

- The pack is `<dialog id="inventory">`, built in `src/ui/packView.ts` and opened with `showModal()` from the portrait, the Pack button and the I key. It is about 1,100 wide and covers the map. It is not a `.window`, so `src/main.ts` keeps time running under it.
- The sheet is `<dialog class="window" id="sheet-window">` with six numbers, opened by the Sheet button (`src/ui/hud.ts`). It stops time.
- In the pack: drag moves a thing, right-click wears or takes off, R or E turns a held thing, double-click picks up from the floor tray. The hint line names those three on a phone as well. A hover card (`src/ui/itemCard.ts`) describes a thing.
- Every act already has an order: `wear`, `takeOff`, `pocket`, `leave`, `pickUp`, `drink`, `turn`, `move`, `merge` (`ItemOrder` in `src/sim/types.ts`).
- Many capture suites open the pack (`grep -l inventory tools/*.mjs`).

## Scope

No change to the rules. This stage is `src/ui`, `index.html`, the styles and the captures.

**1. One window.** The pack, what she wears, the belt pockets, the floor tray and her six numbers are one window called by her name, with her class, level and power beside it. The separate sheet window and the Sheet button go. The portrait, the Pack button and I all open it; Esc, I and the close mark close it.

**2. Beside the map, at desk width.** The window is a panel on the right, below the viewers chip and down to the bottom edge, about 560 wide. It is not modal: the map is not dimmed, time keeps running, and the map can still be pressed, dragged and zoomed. While it is open it stands in for Mara's card (the card hides, so her bars and what she is doing must be readable in the window's head: the doing line and the health and stamina bars). The camera's follow keeps Mara in the part of the map that is still visible, so opening the window never hides her.

**3. On a phone (under 700 wide).** The window is a sheet from the bottom, about two thirds of the height, with the map and Mara visible above it. Three tabs in its head: Pack (grid and floor tray), Worn (figure and pockets), Numbers. Touch targets at least 40 high.

**4. Press, then act.** Pressing a thing selects it and shows its card in a fixed place in the window (not floating over the grid). Under the card are the acts that fit, as buttons, each sending the existing order:
- in the pack: Wear / Hold / Put in a pocket (by slot), Drink where it applies, Leave here, Turn where its shape allows;
- worn or in a pocket: Take off, Leave here;
- on the floor: Pick up.
A refusal shows its reason beside the buttons, as the pack's message line does today. Slots that the selected thing fits are marked. The comparison with what she wears stays on the card as today.

**5. Dragging stays** exactly as it is, with right-click, R and double-click. The hint line names only what the device can do: nothing about right-click or R when the pointer is touch.

**6. One frame.** Name top left, close mark top right, as in the mock. Apply the same head to the menu (close mark top right in place of the Close button at the bottom). The gift opening and the floor's end are not touched.

## Out of scope

- Anything in `src/sim`. New items, bags that add cells, sorting, "merge all", rarity changes.
- The floor's end, the clock, the gift opening, the viewer window.
- Moving or redesigning the frame's corners beyond hiding Mara's card while her window is open.
- A setting to choose between beside and over the map.

## Checks

- `npm test` green; `git diff main -- src/sim` empty; `npm run bot 30` and `npm run floors` identical to `main`.
- A capture suite for the window at 1440 by 900 and 390 by 844: closed; open with nothing selected; a thing selected in the pack, worn, in a pocket and on the floor, each with its buttons; a wear, a take off, a leave and a pick up done by real presses on those buttons, with the state checked after each; a refusal shown; the three phone tabs; a drag still working; time advancing while the window is open; Mara visible on the map in every open picture at both sizes.
- Read the PNGs: nothing overlaps the viewers chip or the floor chip, text is legible, the window never covers Mara. Zero console errors.
- Every capture suite that opened the old pack or the sheet is updated; list each moved assertion in Results. A build with `VITE_WORKBENCH=0` still builds and has the window.

## Assumed by the planner (say if any is wrong)

1. Time keeps running while her window is open, at both sizes (he chose "Beside the map", whose card said so).
2. Her card hides while the window is open; the window's head carries the doing line and the two bars.
3. The phone uses three tabs.
4. The pack grid's cell size may shrink to fit 560; shapes and the grid's 8 by 6 stay.
5. The menu gets the shared head in this stage; the gift opening and the floor's end do not.
6. The stage ids differ from the list in SCREEN-RULES, which named UI.2 and UI.3 before the windows were chosen; the planner updates that list.

## Results

Game `833e304` · Build stamp `833e304 (2026-12-29 09:21 UTC)`

- **Checks.** Both builds and the docs check passed. 588/588 tests passed in 42 files with two workers after one workbench timeout on the first parallel run. Against fetched main `eff5aa7`, `src/sim` has no diff and both reports matched byte for byte. Bot 30 finished 158/180 runs (Rush 8/30, each other player 30/30). Floors covered 200 seeds with 18 rebuilds and no emergency floors.
- **Browser.** All 13 suites passed across runs. On `833e304` the 55-order replay and gift overflow checks passed. Mara’s window passed with and without the workbench. At both sizes time ran at 1.00× with zero console errors. Real presses wore, removed, dropped and recovered gear and showed a refusal. Dragging, right-click, R, double-click and map input worked.
- **Pictures.** Reviewed 24 PNGs at 1440×900 and 390×844 in `artifacts/shots/ui3-mara-2026-12-29T09-25-07-417Z`. The window cleared Mara and both chips. The surge and overflow checks caught layout problems that were fixed and rechecked.
- **Moved assertions.** `ui1-frame` checks all six labels and values in Mara’s window (Numbers on phone) and closes with ×. `p08-pack-and-opening` and `p11-gifts` press for comparisons and gift cards. `p08-slots` checks 44 px on the whole hand target, matches preview cells to the compact socket grid, retains exact snap checks, measures phone rings under Worn and drags via Worn to the head. `p08-sight` projects the same room point again after close. `p08-walls` waits for the breach control after mobile reload and `p08-senses` waits for the refusal to paint. Added surge clearance in `p08-actions` and overflow notice bounds in `ui2-opening`.
- **Choices.** The panel is 560 px wide and the phone sheet uses 67.5% of viewport height. Dragging over a tab switches it. Opening and closing restore follow immediately. The live bars, action and Stop move with the window.
- **Known limits.** Floor loot can overlap part of Mara’s sprite. Manual panning can take her out of view until Follow Mara. Phone checks used Chrome touch emulation. Director play review is pending.

### Fix 1 · 2026-12-29

[Play notes](PLAY-1.md) and [fix brief](FIX-1.md) copied unchanged from `baf8fe8`. Branch `stage/ui.3-maras-window` merged main `eadf111` at `6d11128`. Only `docs/DECISIONS.md` conflicted. Kept main’s condensed history and the director’s “In from the lift” direction.

Game `aa00ca6` · Footer `aa00ca6 (2026-12-29 11:07 UTC)`

- Both builds and docs check passed. 588/588 tests in 42 files with two workers. The first runs timed out in the workbench probe. Its file passed 10/10 alone and the full run passed with the original timeout. No simulation diff. Bot 30 and floors matched main byte for byte (158/180 finishes, Rush 8/30, all others 30/30, 200 floor seeds, 18 rebuilds, zero emergency floors).
- Reviewed the window at 1280×720, 1440×900, 1920×1080 and 390×844. The final 54 PNGs are in `artifacts/shots/ui3-mara-2026-12-29T11-10-35-095Z`. The suite passed with and without the workbench, at 1.00× with no console errors. It checks the 48 px gap limit, label and socket separation, anatomical anchors, picture coverage of at least 70% on both axes, explanations and Stop while resting. The slot, pack and opening minute, frame and gift opening suites passed too.
- Checks moved with the brief. `ui1-frame` includes Combat power above the original six values. `p08-slots` checks the upgrade and merge marks without captions, compares measured pack and preview cells, counts the outer picture and measures the ring’s touch target. Exact snap checks remain. `ui3-mara` checks the card and bars in their new homes and all seven rows.
- All seven changes fit. The desk panel grows with height (534, 606 and 696 px at the tested sizes). The map card stays at the lower right of the visible map. The phone borrows its activity and bars. One replaceable silhouette carries the anchors. Existing glyphs scale and turn with the footprint. Combat power means three times attack plus four times armour plus maximum health. All seven rows have a one-line explanation.
- Limits. Worn scrolls on the phone to show the lower slots and pockets. Long or turned gear can need more scroll space. The glyphs span their boxes and can extend into empty corners of irregular shapes. Ground loot can still overlap Mara’s feet. Phone checks used Chrome touch emulation. Director review pending.

### Fix 2 · 2026-12-29

Branch `stage/ui.3-maras-window` merged main `7c0768c` at `fbff0fc` without conflicts. Git combined `docs/DECISIONS.md` automatically. [Fix brief](FIX-2.md), [play notes](PLAY-2.md), [research](../../reference/RESEARCH-2026-12-29-grid-packs.md) and [mock](../../reference/mocks/maras-window-2/index.html) match planner `a52ba8e` exactly. No planner merge.

Game `3544996` · Footer `3544996 (2026-12-29 15:06 UTC)`

- Both builds passed. 588/588 tests in 42 files with two workers. Docs check passed with the repository’s LF line endings. The Windows checkout’s CRLF bytes initially pushed DECISIONS over its limit. Its Git contents are unchanged.
- No simulation diff against main. Bot 30 and floors matched main byte for byte. 158/180 runs finished, Rush 8/30 and all others 30/30. Across 200 seeds, 18 rebuilds, no emergency floors and no forced box fallbacks.
- Played the mock at all three desk sizes, including hover, press, Wear, Pick up, Fully dressed, both tabs and closing and reopening. Compared Gear, hover, pinned, worn, equipped and Stats pictures side by side in `artifacts/r2-comparison/`. The 71 game PNGs are in `artifacts/shots/ui3-mara-2026-12-29T15-06-50-345Z/`. Reviewed the 390×844 sheet with Chrome touch emulation. The extended `ui3-mara` passed with and without the workbench, at 1.00× with zero console errors.
- At 1280×720, 1440×900 and 1920×1080 the cells measured 41.6, 52 and 62.4 px. Heights rounded to 660, 825 and 990 px with floor items, 586, 732 and 878 without. Both tabs kept exactly the same height. The smallest bottom gap was about 12 px. Phone cells measured 44.75 px.
- Regression checks passed for slots, the opening minute and pack controls, gifts, gift opening and the frame. Earlier captures caught a lingering pin after a drag, an obscured phone floor heading and a missed focus target for gifts left on the floor. Fixed and rechecked.
- Checks moved with the layout. `ui3-mara` replaces the silhouette, socket hints and old spacing checks with the common axis, named tiles, scaled grid, equal heights, card states and clearances. `ui1-frame` checks controls on Gear, verifies they disappear on Stats and reads the seven table rows. `p08-slots` counts all eleven tiles, measures the empty Feet square and reads its name. It compares the drag preview with the actual worn cell and still checks the final snap. `p11-gifts` measures the temporary floor target after taking hold.

#### Choices and differences from the mock

- FIX-2’s axis check puts Feet under Head and Body, so Legs moved to the right. The mock centres Legs. Kept the 34 px slot unit at 900 high. The top inset has a 48 px minimum to clear the viewer count at 720 high, about 2 px lower than the mock. Fractional scaling accounts for up to a pixel of height difference. Width is capped on narrow screens and a surge can make the panel scroll.
- The game keeps its fonts, outlined item pictures, continuous footprint edges, stack, use, upgrade and turn marks, slot highlights and pouch lock. Selection follows the occupied cells. Stats uses the seven live values and FIX-1 meanings, including the combat power formula. Card text, spacing and height follow real bonuses, comparisons, displaced gear, gift effects and available orders, including Turn. The live map reframes around the window. Low cards move up to clear Mara’s activity and Stop. Dragging over an empty floor uses the help area as a temporary drop target.
- The matching grid has 17 free cells and the starter ladle. The fully equipped capture uses all eleven slots, including both rings, with a one-handed ladle and shield. The two-handed axe stays in the pack. This leaves 26 free cells against the mock’s 35 and gives different stats. The worn-card comparison uses the first helm equipped, with loot still on the floor. Mock-only size and loadout switches stay out of play.
- The phone retains Pack, Worn and Stats, activity and meters. Press pins over part of the sheet above or below the item. Close the sheet for Stop. No new art or rules were needed and no line was skipped.

**Known limits.** A phone card can hide other tiles until dismissed. Existing glyphs can extend into unused corners of irregular shapes. Floor loot can overlap Mara’s sprite. Physical phone and director play review are pending.

**Verdict**: accepted by Gilad on 2026-12-29 (card "Accepted") after playing fix round 2 at `d25797e` on the play link, footer `4d08b92 (2026-12-29 15:15 UTC)`. Carried to a later pass: legs and feet swapped against the mock; drawn item pictures, which belong to the art work.

# UI.2 fix round 1: gifts on demand in the dev strip

For the existing builder conversation. Branch `stage/ui.2-gift-opening`, continued from `62891cb`.

## His words

2026-12-28, while playing `62891cb`: "Give me an option in the dev menu to gift myself the different gifts".

## Why

Crates arrive only as viewers grow, so judging five openings and the one-in-eight upgrade by normal play takes a long time. He needs each of them at a press.

## Scope

1. **A Gift group in the strip's dev tools** (the part of `#strip` that `src/dev/workbench.ts` fills; workbench builds only, absent from a build made with `VITE_WORKBENCH=0`). Five buttons, one per tier, named by the tier's own word and marked with its colour. Pressing one puts one crate of that tier on the floor where Mara stands, as an awarded crate would land, ready to be opened in the normal way.
2. **A "Comes out better" switch** beside them. While it is on, the next crates given this way really are one tier better than they look (a legendary stays legendary). While it is off they are exactly what they look like. Neither state rolls the 12% chance.
3. The crate is a real crate: it has a shown tier, a real tier, an item picked from the real tier's items, it opens through the same `openCrate` order and the same opening, it is saved, and it pays out once.
4. Pressing during a fight follows what an awarded crate does in a fight (it waits until the fight ends).

## How it must be built

- The crate is made in `src/sim` by a function that only the desk tools call, or by an order that only they send; the strip's button never writes the state itself. Say in Results which you chose.
- It must not move the game's own streams: giving crates this way draws its item from a stream of its own, or picks by a rule that draws nothing, so that the crates the game awards afterwards on that seed are what they would have been. A test shows this: same seed, with and without dev crates in between, the awarded crates match.
- It does not change the viewer count, the gift meter or the surge.
- Words in `src/ui/strings.ts` with the other desk-tool words.

## Also in this round (from the review)

- One voice on the card: "Placed in your pack" and "Show it in her pack" disagree. Use "her pack" in both, and in the pack-full line.
- The legendary crate's rays start with the breath, not while it waits for the first press, as in the mock.

## Out of scope

Giving a chosen item, giving several at once, changing viewers from the strip, sound.

## Checks

- Tests for the rules above (real crate, pays once after reload, streams untouched, fight case).
- `npm run bot 30` and `npm run floors` identical to before.
- The `ui2-opening` suite gains real presses on the five buttons and the switch, then opens what they gave; `ui1-frame`'s list of dev buttons in the strip is updated and the moved assertion named in Results. A flag-off build has no Gift group.
- Read the PNGs at 1440 and 390: the group fits the strip and does not cover Mara's card.

## Results

2026-12-28 · Game commit `092966c` · Footer `092966c (2026-12-28 15:18 UTC)`.

- Both builds passed. 588/588 tests across runs. The workbench generator probe timed out in the full run, then its file passed 10/10 alone at the original timeout. All 49 gift tests passed, including fight deferral, one payout across reloads and matching natural awards with and without desk gifts.
- Against `62891cb`, both logs matched byte for byte. No summary lines moved. Bot 30 had 215 lines and 158/180 finishes. Floors had 198 lines over 200 seeds.
- Chrome passed `ui2-opening` and `ui1-frame`, plus `ui1-frame` with `VITE_WORKBENCH=0`. All clocks read 1.00× with zero errors or warnings. Inspected 98 PNGs. The strip fits at 1440 and 390 without covering Mara’s card. The disabled build has no Gift group.
- The only moved assertion was the exact `ui1-frame` strip button list. After Whole floor it now expects the switch and Common, Uncommon, Rare, Epic and Legendary in workbench builds. Strengthened the flag-off absence check. Added real presses and openings for all five tiers with the switch off on desktop and on by touch, plus checks for both “her pack” lines and Legendary rays starting at the breath.
- Builder choices. The workbench calls `giveDevGift` in `src/sim/gifts.ts`. It cycles items per real tier without drawing randomness, shares normal crate placement and saves immediately. Desk gifts have no viewer cause or meter animation. The switch starts off and resets on reload.
- No known unmet fix requirement. Director play review is pending.

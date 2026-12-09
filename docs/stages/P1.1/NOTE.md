# P1.1: Gifts

Fun question: when the audience pays in crates of items found nowhere else, do I chase viewers on purpose, does a crate's colour make me want the next tier up, and do the items change how I dress and play Mara?

Builder: Codex. Branch: `stage/p1.1-gifts`, cut from `main` (P1.0 is accepted and merged). Source: Gilad's decisions of 2026-12-08 on gifts, boards 7b, 9, 9b and 10 ([DECISIONS](../../DECISIONS.md), his words in [history](../../history/DECISIONS-2026-12-08-c.md)); mocks [Viewers2](../../reference/mocks/map-readability/Viewers2.dc.html), [Chest](../../reference/mocks/map-readability/Chest.dc.html), [Tiers](../../reference/mocks/map-readability/Tiers.dc.html), [Gifts](../../reference/mocks/map-readability/Gifts.dc.html); references in the [research note](../../reference/RESEARCH-2026-12-08-map-readability.md). The mocks are a direction; this brief is the specification. Numbers are first guesses and live in `rules.ts`, items in `content.ts`, words in `strings.ts`.

**Names are our own.** Crates, tiers and items use the stand-in names here. Nothing from *Dungeon Crawler Carl* or *The Primal Hunter*: no box types, tier names, announcer or host lines.

## Scope

**1. Earning a gift.** A gift is earned each time the count passes 30% above where it stood at the last gift (the floor's entry count for the first). The chip gets a bar showing the way to the next one.

**2. The crate and its tier.** A gift is a crate that drops into the room Mara is in (after the fight, if she is in one) and stays there until opened, drawn on the map in its tier colour. The tier is fixed when the crate is earned:

| Viewers when earned | Under 150 | 150 to 249 | 250 to 499 | 500 to 999 | 1,000 or more |
|---|---|---|---|---|---|
| Tier (colour) | Common (grey) | Uncommon (green) | Rare (blue) | Epic (purple) | Legendary (gold) |

One tier higher if the 30% arrived inside 90 seconds of the last gift. Legendary is the top.

**3. Opening.** Opening is an action icon on the crate (as in P0.8), free and instant in the rules. It plays full-screen: the map dims, the crate takes centre stage, light leaks out in the tier colour before anything is shown, a card rises face down, the player flips it, and the item card is shown in full. About 1 second to the flip for Common and Uncommon, 2 for Rare, 3 for Epic and Legendary. Any click or key skips straight to the card. Game time and the quiet clock stand still while it plays. The item goes to the pack, or to the room's floor as loot if it does not fit.

**4. The items.** A crate holds one of its tier's two items, equal chance, from the seed. They appear nowhere else. The effect works while the item is worn (the pickaxe: while it is her tool).

| Tier | Item | Slot, shape, stats | Effect on the viewers table |
|---|---|---|---|
| Common | Ribbon | neck, 2 cells | Dead air starts after 20 s, not 15 |
| Common | Painted pot | head, 3 cells, armour 1 | First fight against a kind pays 2%, not 1% |
| Uncommon | Showman's gloves | hands, 2 cells, armour 1 | Each streak win pays 1%, not 0.5% |
| Uncommon | Bell boots | feet, 3 cells, armour 1 | Walking never counts as quiet |
| Rare | Sequin vest | body, 5 cells, armour 2 | A blind-entry win pays +5%, not +3% |
| Rare | Crowd's cleaver | one hand, 3 cells, attack 4 | A win above her level pays 2% more |
| Epic | Daredevil's buckle | belt, 3 cells, armour 1, opens the pockets | Close wins pay double: +8% / +16% |
| Epic | Encore ring | ring, 1 cell, stamina 10 | First knock-out on a floor costs no viewers |
| Legendary | Headliner's halberd | two hands, 5 cells, attack 12 | Every change of 5% or more is half again as large |
| Legendary | Gilded pickaxe | tool, 4 cells, 6 uses | Each wall knocked through pays 5% |

Effects from different items add. A second copy merges like any item: stats rise, the effect stays. Tiles and cards of these items carry their tier colour and state the effect in words. A change raised by an item shows that item's mark beside the number, on the map pill and in the chip's list. Nothing here changes how a fight is fought.

**5. The surge** (stand-in name). Three gains of 5% or more inside one minute open a bar under the chip: viewers gained since it began, three marks at 10%, 25% and 50% more than the count when it began, and a 60-second clock. Each mark reached drops a crate at once (base tier, one higher, two higher) and adds 20 seconds. When the clock ends the bar leaves and the viewers stay. It cannot start again for five minutes. It never takes anything away. Surge crates do not move the ordinary gift bar.

**6. Automated players** pick up and open crates and wear a gift item when its slot is empty or its stats are better. `npm run bot` adds crates by tier and surges per floor for careful, bold and rush.

**7. The crowd sees it coming** (Gilad, 2026-12-09: "let's allow some predictive spikes"). The audience knows what Mara does not. When she starts knocking through a wall, solid or cracked, and the room behind holds living enemies the map does not show her (no plate and no "?" there: not scouted, not seen, not remembered), viewers rise at the moment the job starts. The size follows the strongest living enemy there against her level:

| Enemy level against hers | 2 or more below | 1 below or equal | 1 above | 2 or more above |
|---|---|---|---|---|
| Gain | +1% | +2% | +4% | +6% |

It pays once per wall, not again if she stops and restarts, and never when the room is empty or she already knows it is occupied. It shows like any change, with its own reason line in our own words, and names no creature and no level: the size of the jump is the hint, on purpose. The rows that follow still pay as today (the wall opened, a blind entry, the win). Build it in `viewers.ts` as one kind of change with its numbers in `rules.ts`, so other cases can be added; build only this case.

**8. Loot at rest and where it lands** (Gilad, same day). Loot already lying in a room when the room comes into view (she enters, the view scrolls, a save loads) is drawn at rest with no animation. Only an item that appears while its room is on screen plays its drop. A search find drops in front of the container that produced it and rests there; a kill's drop lands where the enemy stood; a discarded item lands at Mara's feet; a gift item that does not fit the pack lands in front of its crate. If that spot is taken, it lands at the nearest free spot beside it, never on another item or a marker. A resting place does not change afterwards, including across a reload. The rules hold no pixel positions; if the view needs to know which container produced an item, the find may carry that container's number.

**9. From the P1.0 review.** In a cluttered room the search marker sits where Mara stands, so the dot, and the stop × with its countdown, are half hidden behind her. Move that marker's fixed place so that in every room kind no marker's centre falls inside her standing silhouette. Markers stay fixed and behind the figures; her standing spot does not move.

## Out of scope

Rarity colours on ordinary items. Choosing between items, rerolls, selling, a strip of near misses. Chat, viewer names, sponsors, any host voice. New fight rules or controls. Sound. Art beyond stand-ins that survive a change of graphics. Raising the tier sizes for later floors.

## Checks

- Tests for 7: each of the four bands; once per wall across stop and restart, reload and replay; nothing for an empty room or a known occupant. For 8 and 9, in `npm run shot`: a room entered with loot already there shows it still in the first frame; a find rests in front of its container on desktop and phone; three finds do not overlap; the search marker in a cluttered room is clear of Mara at rest and while searching.
- Tests: a gift at exactly 30% and not before; the tier table at each boundary; the 90-second step and the Legendary cap; a crate is earned and opened exactly once across retreat, knock-out and reload, and its item is the same on replay; each of the ten effects changes its line by the stated amount and nothing else; two effects add; a merged copy keeps one effect; the surge starts on the third big gain, pays each mark once, extends by 20 s, respects the five-minute rest and removes no viewers.
- `npm run bot 30`: lines that existed before are identical to the base branch except where a worn gift item or the new wall spike changes a result; say which and by how much, and report wall spikes per floor. Expected from the planner's model: careful about 1 crate a floor, Common or Uncommon; bold about 2, up to Rare; a surge on about 1 bold floor in 10. Report what you get; do not tune to hit it. Bold must earn clearly more crates and clearly more knock-outs than careful.
- `npm run shot`, read the PNGs: the gift bar; a crate of each colour in a room; the opening at the dim, the leak, the face-down card and the item card, for a Common and a Legendary; a skipped opening; a full pack sending the item to the floor; an item tile and card with tier colour and effect; a pill with an item's mark; the surge bar at start, at a mark, and gone; phone width. Zero console errors, clock 1.00×.
- Saves: an unopened crate, a running surge and the gift bar survive reload.

## Deliver

Push the branch, fill in the section below, report. Do not merge, and do not edit STATUS or DECISIONS; list what you had to choose under "Assumed by the builder". The planner reviews, republishes and tells Gilad what to try.

---

## Built

Not built yet.

Verdict: not played yet.

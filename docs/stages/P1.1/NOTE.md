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

2026-12-09. Game commit `b1f1aaa`, based on accepted main `6d0cb77`. Footer `Prototype build b1f1aaa (2026-12-09 11:35 UTC)`. Scope 1–9 implemented. The director's play verdict is pending.

### Fix round 1

2026-12-09. [Fix brief](https://github.com/Salabrin/dungeon-broadcast/blob/3d3f02a/docs/stages/P1.1/FIX-1.md). Game commit `798630f`. Footer `Prototype build 798630f (2026-12-09 12:56 UTC)`.

An ordinary gift now fills and holds the old target in its tier colour. The small crate waits there during combat, then arcs to the map crate's resting place. A surge payout flies from the mark it just reached. Each new crate stays hidden and unavailable to open until its own delivery finishes. The map stays where the player put it. The crate hover and a tier-coloured glyph in viewer history identify the cause.

**Results.** 182/182 tests across 12 files, including old-save compatibility and the causes of two payouts on one gain. Production build and docs check passed. Four screenshot suites passed at 1.00x with zero browser errors. Inspected 149 PNGs (66 earlier, 24 actions, 8 viewers, 51 gifts). The 17 new gift PNGs show the old target at 195/195, the tier-coloured crate, flight and landing, the reset to 195/254, waiting during combat, a second crate leaving the 25% surge mark on phone, off-screen delivery, reduced motion and both history rows. The three measured flight-to-button centre errors were 0.015625, 0.015625 and 0 CSS pixels against a 2 px limit. Gift screenshots are in `artifacts/shots/p11-gifts-2026-12-09T12-59-19-655Z`. In a fresh non-debug browser the local review build reached 1:01 on seed 272099748 through the door, search and pack controls. Raw logs are under `artifacts/p11-fix1/`. The complete before/after logs for `npm run bot 30` were byte-identical to each other, including the older policies and unfinished seeds.

| Policy | End / peak | Big gains / losses | KOs | Finished | Crates/floor | Common / Uncommon / Rare / Epic / Legendary | Surges / wall spikes in 30 |
|---|---|---|---|---|---|---|---|
| Careful | 153.8 / 154.8 | 2.3 / 0.1 | 0.2 | 30/30 | 1.1 | 27 / 6 / 0 / 0 / 0 | 0 / 0 |
| Bold | 282.8 / 282.8 | 7.1 / 0.3 | 0.3 | 30/30 | 3.8 | 15 / 59 / 31 / 8 / 1 | 18 / 0 |
| Rush | 104.8 / 142.9 | 6.5 / 6.9 | 204.0 | 4/30 | 0.9 | 4 / 20 / 4 / 0 / 0 | 7 / 0 |

**Assumed.** A single optional `crate.cause` object records the originating bar's base, actual audience reached, position in viewer history and surge mark when applicable. The ordinary bar displays the old threshold exactly during the award. Hover and history give the actual audience on an overshoot. The two entries for a single gain share the history's existing eight-row limit. Delivery follows earn order in real time, with half-length phases for queued crates. Reduced motion holds each crate for a full second, longer if its fight is still running. An off-screen flight fades at the inset map edge in the room's direction. On screen the existing landing settles from the end of the arc. A final-room summary waits for deliveries so it cannot cover or open a crate early.

**Known wrong.** Pre-fix version 11 saves still open their crates, but lack the data for a historical cause. Their old crates retain the tier-only hover and gain no invented history rows. The original balance and overview-readability findings still apply. Director play review of the fix is pending.

## Results

180/180 tests across 12 files. Production type-check and build passed. Tests cover reward boundaries, all ten items, additive and merged effects, both kinds of wall, exact replay, interrupted fights, last-use tools, overflow, surge marks and expiry. A browser reload preserved an unopened crate, a running surge, the ordinary bar and the positions of loose items.

`npm run bot 30`, seeds 1–30 on both builds. Paired cells show base → candidate. Single values were identical in both runs.

| Legacy policy | Finished | Minutes | KOs | Cleared / rooms | Scouted | Blind | Hand / pick / knock-through / barricade |
|---|---|---|---|---|---|---|---|
| Hands | 30/30 | 10.5 | 0.2 | 26.0/31.0 | 23.9 | 0.9 | 0 / 0 / 0 / 0 |
| Tool | 30/30 | 13.1 | 0.2 | 27.7/31.0 | 25.7 | 0.9 | 0 / 0.7 / 1.3 / 0 |
| Rush | 3→4/30 | 219.7→212.0 | 211.9→204.0 | 18.5→18.9/31.0 | 0 | 12.3→12.7 | 0 / 0 / 0 / 0 |

The three unfinished rush lines were byte-identical. Each timed out at 240 minutes on a 31-room floor with one camp and zero hand, pick, knock-through, barricade, left, drunk, passage or scout counts. Seed 1 reached level 5, 175 KOs, 21 cleared, 15 blind. Seed 2 reached level 4, 274 KOs, 13 cleared, 13 blind. Seed 3 reached level 4, 278 KOs, 13 cleared, 11 blind.

| Viewers | End | Peak | Big gains | Big losses | KOs | Finished |
|---|---|---|---|---|---|---|
| Careful | 152.0→153.8 | 153.1→154.8 | 2.3 | 0.1 | 0.2 | 30/30 |
| Bold | 272.8→282.8 | 272.8→282.8 | 7.0→7.1 | 0.3 | 0.4→0.3 | 30/30 |
| Rush | 102.0→104.8 | 139.9→142.9 | 6.5 | 6.5→6.9 | 211.9→204.0 | 3→4/30 |

| New lines, per 30 floors | Crates/floor | Common | Uncommon | Rare | Epic | Legendary | Surges | Wall spikes |
|---|---|---|---|---|---|---|---|---|
| Careful | 1.1 | 27 | 6 | 0 | 0 | 0 | 0 | 0 |
| Bold | 3.8 | 15 | 59 | 31 | 8 | 1 | 18 | 0 |
| Rush | 0.9 | 4 | 20 | 4 | 0 | 0 | 7 | 0 |

A diagnostic replay left crates closed, then opened them with gifts kept unworn. Closed crates reproduced the three base viewer lines. Careful's ribbon delayed quiet losses. Bold had marked glove, vest and cleaver gains, and lost two fewer fights. Rush's new finisher was seed 17, which wore Bell boots and went from 157 KOs to 5. Rush had more large audience losses despite fewer KOs overall. Only losses big enough after the viewer floor is applied are counted. Tool produced 16 wall spikes in 30 floors. Hands produced zero. Raw command output and diagnostic runs are local under `artifacts/p11/`.

Bold seed 6 earned the Legendary crate. The local review URL ran from a fresh browser profile with the debug handle absent. Real door, search, pack and speed controls reached 1:01 on seed 575408215 with one room cleared and zero errors.

All four screenshot suites passed with zero browser errors and 1.00x clocks. Inspected 132 PNGs (66 earlier, 24 actions, 8 viewers, 34 gifts). On desktop and phone the gift meter, tier marks and card remained legible. The blue vest mark sat beside the +9 change. Both opening sequences froze the room, including the Epic skip with a full pack. Three finds in the cluttered room rested by their source across reload. Its search countdown and stop target stayed clear of Mara. The earlier suites also covered the opening minute, wall and door actions, pickup motion and viewer history.

- `artifacts/shots/p08-fix2-earlier-2026-12-09T11-35-22-144Z`
- `artifacts/shots/p08-fix2-actions-2026-12-09T11-36-49-387Z`
- `artifacts/shots/p10-viewers-2026-12-09T11-37-51-129Z`
- `artifacts/shots/p11-gifts-2026-12-09T11-38-05-519Z`

## Known wrong

- The reward difference is clear, 114 bold crates against 33 careful. The danger difference is small, 9 bold KOs against 5 careful across 30 floors. Bold completed every floor and surged on 18/30, well above the planner's roughly 3/30. No tuning was applied.
- Pack space also changes old bot lines. With gifts held unworn, careful ended at 152.1 viewers, bold at 272.4, and rush took 6,402 KOs against 6,358 with crates closed. This is a measured exception to attributing all drift to worn effects and wall spikes.
- Ordinary loose items can be hard to distinguish from their containers at overview zoom. Opening viewer history still pushes the map down, particularly on phone. Version 10 saves start a fresh floor.

## Assumed by the builder

- Floor entry starts the first quick-gift clock. The next threshold rounds up to a whole viewer. A single gain earns one ordinary crate and records the actual new count as its base. Exactly 90 seconds misses the quick bonus. A separate RNG seeded from the floor fixes the contents at earn time.
- Three actual rounded P1.0 big gains strictly inside 60 seconds qualify. The count after the third gain is the surge baseline. Each mark uses the current audience tier, gains can pass multiple marks, and the five-minute rest begins at expiry. Only gains after the rest count toward the next surge.
- Bonuses add in percentage points before the halberd multiplier. The halberd checks the size of the rounded, floor-clamped change. A prevented first KO above the viewer floor shows a marked zero. Bell boots preserve accumulated quiet time while walking. A merged ribbon gains one stamina per level. Bots keep their existing equipment score and wear equal-stat gifts only in empty slots.
- A usable gilded pick in the pack takes priority when work starts. The job consumes that specific tool and a completed wall pays 5% in total, including on its last use. A predictive spike uses the undirected wall and the same occupant memory that draws the enemy plate.
- An interrupted fight releases a pending crate in the original room. Opening requires idle Mara in the room. A final-room crate can also be opened from the floor summary. The reveal waits for an explicit flip or skip, then Continue resumes the previous speed.
- The last defeated enemy supplies the origin for a room-clear drop. Bare finds, empty-room loot and discarded gear use Mara's feet. Later drops take the nearest available horizontal space first, with leftward ties. Resting places are saved as view data. The search marker sits above the leftmost container in ordinary and cluttered rooms. Gift marks use the item's coloured equipment silhouette.

Verdict: accepted by Gilad on 2026-12-09 after fix round 1 at `07c3f14`: "1.1 is approved, what's next?"

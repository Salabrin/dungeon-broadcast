# P1.0: Viewers

Fun question: with a live count that pays for risk and leaks away in quiet stretches, do I pick the dangerous option on purpose and keep moving, and does a fall feel earned rather than unfair?

Builder: Codex. Branch: `stage/p1.0-viewers`, cut from `main` if P0.8 is accepted and merged by then, otherwise from `stage/p0.8-actions` with the latest `stage/p0.7-sight` merged in. Source: Gilad approved boards 7, 7b and 8 of the mock canvas on 2026-12-08 ([DECISIONS](../../DECISIONS.md), his words in [history](../../history/DECISIONS-2026-12-08-c.md)); mocks [Viewers2](../../reference/mocks/map-readability/Viewers2.dc.html) and [Triggers](../../reference/mocks/map-readability/Triggers.dc.html). The mocks are a direction; this brief is the specification. Every number is a first guess and belongs in `src/sim/rules.ts`.

**This stage pays nothing.** It adds the count, what moves it and how it is shown. Gifts, crates and the surge are P1.1. No existing rule, cost or outcome changes.

## Scope

**1. The count, in `src/sim`.** Mara starts a floor with 100 viewers. Every change is a percentage of the current count, rounded, and at least 1 viewer. The count never falls below what she entered the floor with. Each change is one event carrying its amount, its reason and the room it happened in. It replays exactly and is saved.

**2. Fights pay on the win, never on entry.** One change per fight won, the sum of:

| Part | % |
|---|---|
| A win | 0.5 (the gatekeeper: 10 in its place) |
| She walked in without scouting | +3 |
| Toughest enemy 1 level above her / 2 or more above | +3 / +6 |
| Won under 25% health / under 10% | +4 / +8 |
| Third win in a row and each after (a camp, knock-out or retreat ends the row) | +0.5 |

If the toughest enemy was 2 or more levels below her, the win is −1 and nothing in the table applies. Levels are read when the fight starts, health when it ends.

**3. Other changes.**

| Event | % |
|---|---|
| First fight against a kind of creature on this floor (when it starts) | +1 |
| Level up | +1 |
| Hidden passage found | +3 |
| Wall knocked through: first on the floor / each later | +2 / +1 |
| A hunter starts on her barricade | +2 |
| Spotted while scouting | +1 |
| A search turns something up | +0.5 |
| Knocked out | −10 |
| Retreat (under 25% health) | −3 (−1) |

**4. Dead air.** A quiet clock runs in game time. It resets while a fight is on and whenever something happens: entering an occupied room, a room cleared, loot picked up, a scout or a search finished, a camp built, an obstacle opened, a level up, a passage found, being spotted, a barricade attacked, a knock-out, a retreat. After 15 seconds of quiet the count leaks 0.5% every 5 seconds, at most 10% in one quiet stretch. Long walks, long obstacle work and resting in camp all count as quiet. A paused or closed game leaks nothing.

**5. The chip.** Always on screen, top right of the map, styled as a live badge: a red dot, the eye icon, the count, the change over the last game minute with an arrow, and a trend line of the last five minutes. It ticks with every change. While the leak runs the chip says so plainly (a "quiet" state), so a falling count is never a mystery. Hover, focus or tap opens the last eight changes with their reasons.

**6. Big bumps on the map.** A single change of 5% or more, up or down, shows a pill at the top edge of the room it happened in: the eye icon, a sign and the number. It rises and flies to the chip. Smaller changes show on the chip only. The pill must not be mistakable for damage or loot numbers.

**7. The floor end.** The floor-end card adds viewers at the end, the peak, and the three biggest changes with their reasons.

**8. A bold automated player.** Add a third policy to `tools/`: the careful player, except that it never scouts and does not turn away from a room one level above it. `npm run bot` prints end and peak viewers, big gains and big losses for careful, bold and rush.

## Out of scope

Gifts, crates, items, the bar to the next gift, the surge (all P1.1). Chat, viewer names, any announcer or host voice. Any new fight control: the push-on-or-pull-out call is the retreat that exists today. Sound. Changing what an existing action costs or does. Tuning the table beyond what the checks below force; report instead.

## Checks

- Tests in `src/sim`: each row of both tables pays exactly its amount, once; a fight lost pays nothing; a blind win above level under 25% health sums correctly; the −1 case suppresses the rest; the count never drops below the entry count; the leak starts at 15 s, stops at 10%, and resets on each listed event; a win pays once across retreat-and-return, knock-out and reload; replay from a seed gives the same count.
- `npm run bot 30`. Every line that existed before must be identical to the base branch. New lines, expected from the planner's model on P0.6 (say plainly if far off; do not tune to hit them): careful ends near 150, rush near 103, bold clearly above careful with clearly more knock-outs. Neither careful nor bold should be simply better.
- `npm run shot`, read the PNGs: the chip at rest; the chip in its quiet state mid-leak; the list of recent changes open; a big gain pill over a room during a fight, distinct from damage numbers; a big loss pill on a knock-out; the floor-end card; phone width. Zero console errors, clock 1.00×.
- Saves: round trip keeps the count, the quiet clock and the trend. An older save loads or is refused cleanly.

## Deliver

Push the branch, fill in the section below, report. Do not merge, and do not edit STATUS or DECISIONS; list what you had to choose under "Assumed by the builder". The planner reviews, republishes and tells Gilad what to try.

---

## Built

Built 2026-12-09 from P0.8 `242f147`, with the brief from main `f32dd2e`. Playable commit `a1bc32f`. The footer reads `Prototype build a1bc32f (2026-12-09 00:17 UTC)`. The following commit only updates the action capture.

**Rules and saves.** Production build, type check and docs check passed. All 144 tests passed across 11 files, including 40 new viewer cases. The sim checks cover both tables, starting levels and entry knowledge, health thresholds, loss and retry, quiet timing, the entry floor, and seeded replay. The browser save check covers the live count, peak, quiet progress, fight and trend history together. A version 9 save starts a fresh version 10 floor.

**Automated players.** Seeds 1–30. These six lines appeared verbatim both before (`242f147`) and after (`a1bc32f`). Removing the three new lines from the captured output reproduced the entire base log byte for byte.

```text
hands: 30/30 finished | minutes 10.5 | knockouts 0.2 | cleared 26.0/31.0 | scouted 23.9 | blind 0.9 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
tool: 30/30 finished | minutes 13.0 | knockouts 0.2 | cleared 27.7/31.0 | scouted 25.6 | blind 0.9 | hand 0.0 | pick 0.7 | knock-throughs 1.2 | barricades 0.0
rush: 5/30 finished | minutes 209.1 | knockouts 209.5 | cleared 19.3/31.0 | scouted 0.0 | blind 12.7 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
  not finished: {"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":1,"won":false,"minutes":240,"level":6,"knockouts":173,"left":0,"drunk":0,"passages":0,"cleared":21,"rooms":31,"scouted":0,"blind":15,"camps":1}
  not finished: {"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":2,"won":false,"minutes":240,"level":6,"knockouts":181,"left":0,"drunk":0,"passages":0,"cleared":21,"rooms":31,"scouted":0,"blind":18,"camps":1}
  not finished: {"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":3,"won":false,"minutes":240,"level":4,"knockouts":278,"left":0,"drunk":0,"passages":0,"cleared":13,"rooms":31,"scouted":0,"blind":12,"camps":1}
```

P1.0 adds these lines. Figures are means per run, including runs that reached the 240-minute limit. Big gains and losses count qualifying changes.

```text
viewers rush: end 103.3 | peak 138.3 | big gains 7.1 | big losses 6.9 | knockouts 209.5 | finished 5/30
viewers careful: end 153.3 | peak 154.2 | big gains 2.3 | big losses 0.1 | knockouts 0.2 | finished 30/30
viewers bold: end 270.6 | peak 270.6 | big gains 6.9 | big losses 0.4 | knockouts 0.5 | finished 30/30
```

Careful and rush finished near the planner's estimates of 150 and 103 viewers. Bold drew more viewers than careful. Both finished all 30 seeds, and the extra knockout cost was modest in absolute terms. The table uses the brief's original percentages.

**Screenshots and play.** I inspected 93 PNGs from the stamped build. All folders below are under `artifacts/shots/`.

- `p10-viewers-2026-12-09T00-24-13-930Z` (8). The opening chip reads 100. Mid-leak it reads Quiet at 121, with a −1 quiet stretch at the head of the eight-change list. On the final blow the green eye +9 sits at the room roof above 12 damage. On knockout the red eye −16 sits above −12 damage and both enemy plates. The floor-end card shows 225 final and peak, with +26, −22 and +18 explained. The chip and history fit at 390 px, and tapping opens and closes the list.
- `p08-fix2-earlier-2026-12-09T00-21-42-239Z` (66). Looked at fog and remembered rooms, range plates, loose loot and its cards, searches, barricade alerts, camp, equipment and phone views. The opening minute ran through real map and pack buttons.
- `p08-fix2-actions-2026-12-09T00-23-08-641Z` (19). Checked hover costs, the stop marker, the occupied room read at the start of crossing, doors, ladders and crowded floor items. Seed 9 finished via 73 map orders. An earlier action capture read the previous hover card. The capture now dismisses it with Escape and waits for the rubble marker to own the tooltip.

The final `npm run shot` passed all three suites. Each measured 1.00× and recorded zero console or page errors in the successful captures. Reload restored 121 viewers, a peak of 122, 161 quiet steps and all nine changes.

**Known wrong and review limits.** Older saves start a fresh floor. Opening all eight changes temporarily shortens the desktop map. Phone input was checked in Chrome touch emulation. Gilad's verdict on whether the extra viewers make risk worth taking is pending.

**Assumed by the builder**

- The existing **Knock through** action pays for both cracked and solid walls. Rubble only restarts quiet. A camp built or a rest at camp ends the streak. The existing enter event supplies the blind flag.
- The quiet cap is 10% of the count at the start of that stretch, rounded down to whole viewers. Loss at the floor produces no change entry. The 5% pill threshold uses the actual movement after rounding and the floor clamp.
- Floor highlights rank absolute viewers gained or lost. Earlier changes win ties. The chip occupies a reserved margin at the top right of the map. The final blow is the instant for a fight's gain pill.

Verdict: not played yet.

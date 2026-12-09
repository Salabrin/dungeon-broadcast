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

Verdict: accepted by Gilad on 2026-12-09 after playing fix round 1 at `78e3d31`: "P1 is approved, let's add these notes to 1.1 (including your notes)". His notes went to the P1.1 brief.

### Fix round 1

Built on the director's played tip `b5a470c` from the [fix brief](https://github.com/Salabrin/dungeon-broadcast/blob/db2dfbd/docs/stages/P1.0/FIX-1.md). Implementation commit `03a23154435e83856a7216d22097f7e93f455810`. The captured production build reads `Prototype build 03a2315 (2026-12-09 10:21 UTC)`.

Markers use fixed room or opening coordinates. The figure silhouettes and their bars and plates cover the portions of markers they cross. During a job, the job's × is the sole marker. A walk shows its destination, trip and stamina. A search holds its anchor while successive containers shake. Collecting gear updates the inventory immediately and plays the flight to Pack.

The sole simulation change is the living-enemy check on knock-out. The two-enemy test kills one, wounds the survivor, and verifies that only the survivor recovers full health. Returning pays that survivor's XP, clears the room, drops the loot and pays one viewer win. Revisiting pays nothing further.

**Checks.** `npm test` passed all 146 tests in 11 files. `npm run typecheck`, `npm run build` and `npm run docs:check` passed.

**Automated players.** Every result line from `npm run bot 30` follows. The stamped commit reproduced the post-fix output byte for byte.

Before, at `b5a470c`

```text
hands: 30/30 finished | minutes 10.5 | knockouts 0.2 | cleared 26.0/31.0 | scouted 23.9 | blind 0.9 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
tool: 30/30 finished | minutes 13.0 | knockouts 0.2 | cleared 27.7/31.0 | scouted 25.6 | blind 0.9 | hand 0.0 | pick 0.7 | knock-throughs 1.2 | barricades 0.0
rush: 5/30 finished | minutes 209.1 | knockouts 209.5 | cleared 19.3/31.0 | scouted 0.0 | blind 12.7 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
  not finished: {"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":1,"won":false,"minutes":240,"level":6,"knockouts":173,"left":0,"drunk":0,"passages":0,"cleared":21,"rooms":31,"scouted":0,"blind":15,"camps":1}
  not finished: {"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":2,"won":false,"minutes":240,"level":6,"knockouts":181,"left":0,"drunk":0,"passages":0,"cleared":21,"rooms":31,"scouted":0,"blind":18,"camps":1}
  not finished: {"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":3,"won":false,"minutes":240,"level":4,"knockouts":278,"left":0,"drunk":0,"passages":0,"cleared":13,"rooms":31,"scouted":0,"blind":12,"camps":1}
viewers rush: end 103.3 | peak 138.3 | big gains 7.1 | big losses 6.9 | knockouts 209.5 | finished 5/30
viewers careful: end 153.3 | peak 154.2 | big gains 2.3 | big losses 0.1 | knockouts 0.2 | finished 30/30
viewers bold: end 270.6 | peak 270.6 | big gains 6.9 | big losses 0.4 | knockouts 0.5 | finished 30/30
```

After, at `03a2315`

```text
hands: 30/30 finished | minutes 10.5 | knockouts 0.2 | cleared 26.0/31.0 | scouted 23.9 | blind 0.9 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
tool: 30/30 finished | minutes 13.1 | knockouts 0.2 | cleared 27.7/31.0 | scouted 25.7 | blind 0.9 | hand 0.0 | pick 0.7 | knock-throughs 1.3 | barricades 0.0
rush: 3/30 finished | minutes 219.7 | knockouts 211.9 | cleared 18.5/31.0 | scouted 0.0 | blind 12.3 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
  not finished: {"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":1,"won":false,"minutes":240,"level":5,"knockouts":175,"left":0,"drunk":0,"passages":0,"cleared":21,"rooms":31,"scouted":0,"blind":15,"camps":1}
  not finished: {"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":2,"won":false,"minutes":240,"level":4,"knockouts":274,"left":0,"drunk":0,"passages":0,"cleared":13,"rooms":31,"scouted":0,"blind":13,"camps":1}
  not finished: {"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":3,"won":false,"minutes":240,"level":4,"knockouts":278,"left":0,"drunk":0,"passages":0,"cleared":13,"rooms":31,"scouted":0,"blind":11,"camps":1}
viewers rush: end 102.0 | peak 139.9 | big gains 6.5 | big losses 6.5 | knockouts 211.9 | finished 3/30
viewers careful: end 152.0 | peak 153.1 | big gains 2.3 | big losses 0.1 | knockouts 0.2 | finished 30/30
viewers bold: end 272.8 | peak 272.8 | big gains 7.0 | big losses 0.3 | knockouts 0.4 | finished 30/30
```

Changes in the reported means, calculated at the printed precision

| Player line | Difference after the knock-out fix |
| --- | --- |
| hands | Identical |
| tool | +0.1 minutes, +0.1 rooms scouted, +0.1 knock-throughs |
| rush | −2 finishes, +10.6 minutes, +2.4 knock-outs, −0.8 rooms cleared, −0.4 blind entries |
| rush unfinished, seed 1 | −1 level, +2 knock-outs |
| rush unfinished, seed 2 | −2 levels, +93 knock-outs, −8 rooms cleared, −5 blind entries |
| rush unfinished, seed 3 | −1 blind entry |
| viewers rush | −1.3 end, +1.6 peak, −0.6 big gains, −0.4 big losses, +2.4 knock-outs, −2 finishes |
| viewers careful | −1.3 end, −1.1 peak |
| viewers bold | +2.2 end and peak, +0.1 big gains, −0.1 big losses, −0.1 knock-outs |

The viewer table and automated-player policies are identical to the played build.

**Screenshot review.** I inspected all 98 PNGs from the final `npm run shot`. Each suite measured 1.00× and recorded zero console or page errors. The folders are under `artifacts/shots/`.

- `p08-fix2-earlier-2026-12-09T10-22-04-999Z` (66). Checked room and fog art, enemy plates, loose loot, the draught hint, wall and ladder work, barricade alerts, equipment and phone layouts. The real door and barricade buttons both responded with the hover card open.
- `p08-fix2-actions-2026-12-09T10-23-31-715Z` (24). In `17-fixed-room.png`, Mara covers part of the search icon. In `12-walk-stop.png` the destination × stands alone, with three loose items and the enemy plate visible. In `18-search-third-container.png`, the first two containers are open, the third is tilted, and the four-second timer is still at the search anchor. Green health and amber stamina are the two bars above Mara. I also checked the 390 px search view, door choices, a ring midway to Pack and its reduced-motion fade.
- `p10-viewers-2026-12-09T10-24-32-291Z` (8). Checked the 100-viewer opening chip, Quiet at 121, the desktop and phone history, +9 and −16 room pills above the combat figures, and the 225-viewer floor end.

**Measured positions.** Largest centre error against the independently projected art anchor, in CSS pixels, rounded to three decimals.

| Action | Maximum error | Action | Maximum error |
| --- | ---: | --- | ---: |
| through | 0.019 | build | 0.014 |
| wall | 0.014 | cracked | 0.013 |
| rubble | 0.017 | remove | 0.013 |
| camp | 0.017 | search | 0.018 |
| go | 0.009 | scout | 0.009 |
| retreat | 0.017 |  |  |

The separate door and ladder sweep, including both ladder approaches and three zoom settings, stayed within 0.021 CSS px. Comparing rendered crops with and without Mara's silhouette found 112 marker pixels behind her. Two search frames differed at 431 pixels on the active container and zero on the opened barrel. The same search anchor passed across container changes and after resizing to phone width.

The ring was already in the pack at mid-flight. At 200 ms it was 120 CSS px above the straight path. At arrival it was within 0.016 CSS px of the Pack button centre, which pulsed for 220 ms. With reduced motion the ring stayed at its source throughout the 150 ms fade.

**Assumed by the builder**

- A cluttered room anchors search on the front cluster. A bare room uses its floor patch. The barricade control has a fixed place above the door or beside the hatch. The card clears both the through and barricade controls.
- A committed crossing still shows its destination ×. The existing stop refusal disables it and supplies its explanation. A fight continues to offer retreat until Mara starts a removal job.
- The older seed-9 click script reached a fight when it expected to issue its next walk. The replacement starts the same fresh seed and equips found gear using the Pack. It won in 845 game seconds via 46 map orders and 11 equipment orders, with two knock-outs.

**Known wrong and review limits.** All requested checks passed on the stamped build. Phone input used Chrome touch emulation.

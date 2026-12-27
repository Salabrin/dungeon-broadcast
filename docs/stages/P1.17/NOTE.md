# P1.17: Patrols that patrol

For the builder's EXISTING conversation. Branch `stage/p1.17-patrols`, cut from `stage/p1.16-holes` at `eeef0d6`. P1.6 to P1.16 are built and reviewed, none accepted: do not merge anything.

## Fun question

When patrols really walk their rounds and hunters really roam, does the floor feel alive, so that she has to watch a doorway and time her move, without becoming unfair?

## His words (2026-12-16)

- "If patrols stand still then: They shouldn't be designated patrols. They should still be able to patrol. Designating a group a patrol has intend behind it, if we're unable to fulfill this intent then that's a design issue".
- His pick of three: "Patrols walk through occupied rooms", "for now".
- For later, not this stage: "what I'll want eventually is affiliations, territories, and interactions with those. I.e., each floor (on in some cases multiple floors) has a set amount of enemy factions. Each faction controls a section of the floor territory (with some section being neutral). Enemies then usually patrol within their sections and can overlap friendly units (i.e. travel through rooms where there are static guards from their faction). Some groups venture beyond their territory and fight opposing factions, but most patrol and stay within their territory."

## Today, checked against the code at `eeef0d6`

Counted on seeds 1 to 200 with Mara left at the start for five minutes.

- A floor has 15.6 groups on about 25 rooms. 848 groups are patrols (4.24 a floor; 456 bats, 392 rats); 489 are hunting kinds.
- A group at peace never enters a room another group is in (`blocked`, `nextRoom` and `free` in `src/sim/living.ts`, all through `groupAt`). Only a group that is hunting does. `tests/living.test.ts` holds this as a rule: one group to a room.
- Of the 848 patrols, 133 walk their whole round, 114 part of it, 601 never leave their room. Another group lives in a room of the round for 553 of the 601; rubble lies on the round of 149 patrols in all; 24 have a round of one room.
- Of the 489 hunting kinds, 328 never leave their room: at peace they pick a neighbouring room no group is in, and there is seldom one.
- A round is drawn in `src/sim/fill.ts`: two to four rooms through any way that is not a wall, rubble included. Doors on it start open.
- A group's `behaviour` is its first member's kind's. The player reads it: "Guards its room.", "Patrols a route between rooms.", "Follows sight and noise." (`src/ui/strings.ts`).

## Part one: the rules (`src/sim`, tests), to a gate

1. **One question, asked in one place.** Write one function in `src/sim` that answers: may this group, at peace, enter a room other groups are in? Every place in `moveGroups` that today refuses a room because a group is in it asks that function and nothing else. In this stage the answer is yes for a patrol and for a hunting kind, whoever is in the room. (With factions the answer will become "same faction"; build nothing for that now.) A group that is hunting, chasing or searching moves as today.
2. **Patrols.** A patrol walks its round, goes back to its round after a chase, and takes a side trip through a hole, through rooms other groups are in, and pauses there as in any room of its round.
3. **Roaming.** A hunting kind at peace picks among its neighbouring rooms as today, occupied or not.
4. **Unchanged**: a sitting group never moves; the gatekeeper stays in its hall; no group at peace enters the gate hall or a sealed room; a roaming group does not enter the room of her camp; a round does not include the start room; a side trip does not end in the start room or the room of her camp.
5. **A round is never drawn across rubble.** It is drawn another way; the rubble stays. Doors on the round start open as today.
6. **A group that gets no round of at least two rooms is not a patrol.** Its `behaviour` is "sit", for the rules and for what the player reads.
7. **A walker does not strand itself** ([P1.16 review](../P1.16/REVIEW.md), finding 1): a patrol that does not fly takes a side trip through a hole only when, at that moment, it has a way back to its round.
8. **What Mara is told about a room covers every group in it.** Go through each use of `groupAt` in `src/sim/game.ts` (the look through a doorway, the paid look, the blind entry, entering, "fight first", the working and resting refusals, clearing) and through the view. A look reports all the enemies there. Groups in reach fight her together, as a joined fight does today. A room is cleared when no group is left in it. Each group's experience, find and payout come when that group is beaten.
9. **The automated players** keep their policies. If one stalls or loses a floor because two groups share a room, stop at the gate and report it.

### The planner's trial (a stand-in on `eeef0d6`)

The stand-in has rules 1 to 5 in their simplest form (three edits in `living.ts`, two in `fill.ts`) and none of rules 6 to 8.

| | Today | Stand-in |
|---|---|---|
| Patrols that walk their whole round | 133 of 848 | 781 of 848 (64 have a round of one room) |
| Hunting kinds that leave their room | 161 of 489 | 374 of 489 |
| Careful | 30 of 30, 12.7 min, 1 knock-out | 30 of 30, 12.9 min, 14 |
| Hands | 30 of 30, 11.8 min, 3 | 30 of 30, 12.3 min, 20 |
| Tool | 30 of 30, 13.6 min, 4 | 30 of 30, 13.5 min, 21 |
| Builder | 30 of 30, 27.2 min, 5 | 30 of 30, 26.1 min, 13 |
| Bold | 30 of 30, 9.3 min, 11 | 30 of 30, 10.2 min, 24 |
| Joined fights a floor (careful) | 0.1 | 1.1 |
| `npm test` | 558 of 558 | 554 of 558 |

In the stand-in a room holds two groups for 12% of the time it holds any, three or more for 1.2%, and never more than five. The fastest careful floor is seed 1 at 6.2 minutes; with patrols alone and no roaming it was 5.8, under the six-minute floor of `tests/sim.test.ts`.

The four tests that fail in the stand-in hold the old rule or a frozen floor, and change by design:

- `tests/living.test.ts`, "keeps unalerted patrols, sitters and occupied rooms legal for ten minutes": rewrite to the new rule. Sitters stay home; a patrol is on its round or on a side trip; the rooms it forbids today stay forbidden; every patrol has a round of two rooms or more.
- `tests/holes.test.ts`, "keeps the patrol out of a occupied side room": the side trip is now taken; keep the part about her camp and the start room.
- `tests/budgets.test.ts`, "replays every visible part-one floor…" and `tests/layouts.test.ts`, "preserves visible floors at 47faddf…": first show on seeds 1 to 200 that the floors differ from `eeef0d6` only in rounds, in which doors start open along them, and in the behaviour of groups with no round; then freeze the new fingerprints.

No other test and no limit changes.

### Gate for part one

`npm test` whole with no failure; careful, hands, tool, builder and bold 30 of 30 inside today's limits. If a floor is lost, or a careful floor ends under six minutes, stop and report with the seed, a trace of the rooms, and which groups shared a room. Never change a limit or skip a seed. If it holds, go on.

## Part two: the game and the counts

10. **Two groups in one room are drawn apart.** Figures of different groups do not stand on one another at rest, and their level plates do not overlap. A group passing through stands by the way it came in or the way it leaves by; the one that lives there keeps its place.
11. **The census** (`npm run floors`) gains three lines: patrols a floor, patrol kinds left guarding for want of a round, and the mean length of a round.
12. **Two tests so the fault cannot come back**: on seeds 1 to 30 with Mara left at the start, every patrol that does not meet her visits every room of its round within five minutes; and at least two in three hunting kinds leave their room.

## Out of scope

Factions, territories, enemies fighting enemies. A limit on how many groups share a room. The floor's budgets. The other small findings of the [P1.15](../P1.15/REVIEW.md) and [P1.16](../P1.16/REVIEW.md) reviews.

## Checks

- Tests for each rule: a patrol walks into a room a sitting group lives in, pauses and walks on; two patrols cross; a roaming hound enters an occupied room and not her camp's room; a round bends round rubble; a bat with no second room guards and reads "Guards its room."; a rat does not drop into a room it cannot leave; a look through a doorway at two groups reports both; entering such a room is a fight with both; the room clears only when both are beaten, with experience and a find from each; a save and reload with two groups in one room.
- `npm run bot 30` before and after, against the trial table. `npm run floors` with its new lines; say what else moved.
- A capture suite `p117-patrols`: a patrol walking in on a sitting group, two groups seen from a doorway, the fight with both, at 1440 by 900 and on a phone width.
- A build with `VITE_WORKBENCH=0`; the whole `npm run shot`.

## Assumed by the planner (say if any is wrong)

1. Hunting kinds roam through occupied rooms too. He chose it for patrols; they had the same fault (328 of 489 never left their room).
2. No limit on groups in a room. Three or more is rare (1.2% of the time).
3. A side trip through a hole may also end in an occupied room.
4. A patrol kind with no round guards its room, and the game says so.
5. A round goes round rubble; the rubble is not cleared.
6. A patrol pauses in an occupied room as long as in any other.
7. Every group in a room fights her when in reach, and the room is cleared when all are beaten.
8. The floor gets harder: careful play is knocked out about once in two floors, against once in thirty today.

## Results

### Part one

Started at eeef0d6 with the docs from 9124620. Baseline npm test passed 558/558. The first implementation passed 566/567. It lost the lone opponent when restoring a fight from before individual positions. The existing dismantling check caught that. Restored the ongoing fight and reran that check, then the whole gate. No automated player, limit or seed changed. Only the four existing checks named above changed.

- A single occupancy decision in living.ts admits patrols and roaming hunters, including on return and side trips. Before dropping, a grounded patrol checks the ordinary route back both when departing and at the lip. A chase still ignores occupancy.
- Rounds exclude rubble. A patrol kind with no second room guards instead. Sightings retain group boundaries and behaviour. One paid look uses one roll for all the groups, with a reading for each. A blind opening counts once and tracks which groups were unread. The existing joined fight awards each group's experience, carried item and payout separately.
- Before changing either fingerprint, saved complete generated floors and outgoing RNG at eeef0d6 for seeds 1–200, both standard and repeat divisor 1. Reproduced both old digests. Compared the new objects seed by seed. Each set had 253 changed round lists, 256 changed door states where round membership changed and 64 patrol-to-guard changes on one-room runs. All other fields, deals, hidden contents and RNG matched exactly.
- Five minutes at the start, sampling once a second over 200 seeds. Before, 133/848 completed a round of at least two. After, 781/784 completed one and 64 guarded. The other three met Mara on seeds 36, 120 and 178. Hunters leaving home rose from 161/489 to 374/489. Both completion counts match the stand-in. Of 814,729 occupied room-seconds, 93,932 held two groups (11.53%) and 9,723 held three or more (1.19%). Maximum five.
- Extra hole probe across 200 seeds, placing one eligible opening at a time with the finish routine and leaving Mara at the start for five minutes. Rats entered 9/34 and returned in all nine. Bats entered 345/350 and returned in 344. The one exception encountered Mara. The rat on seed 153 now has round 12–11 and refused to drop to room 13 behind the shut door.

Each cell gives finishes, mean minutes and total knockouts over seeds 1–30. Rush includes timeouts.

| Player | eeef0d6 | Trial | Built |
|---|---|---|---|
| Careful | 30/30 · 12.7 · 1 | 30/30 · 12.9 · 14 | 30/30 · 12.8 · 14 |
| Hands | 30/30 · 11.8 · 3 | 30/30 · 12.3 · 20 | 30/30 · 12.2 · 20 |
| Tool | 30/30 · 13.6 · 4 | 30/30 · 13.5 · 21 | 30/30 · 13.5 · 16 |
| Builder | 30/30 · 27.2 · 5 | 30/30 · 26.1 · 13 | 30/30 · 25.7 · 13 |
| Bold | 30/30 · 9.3 · 11 | 30/30 · 10.2 · 24 | 30/30 · 10.2 · 24 |
| Rush | 8/30 · 178.0 · 5,087 | — | 8/30 · 179.9 · 4,456 |

176 of 180 floor lines changed. Fastest careful was seed 1 at 6.2 minutes, six paid looks and no blind entry. Careful joined fights rose from 0.1 to 1.0 per floor, against 1.1 in the trial.

Gate passed 567/567 in 41 files. All five required players finished within the original limits. The repeat bot log after the restoration fix matched the first run byte for byte. The census was identical to eeef0d6 before adding its three new lines.

### Part two

Rules and gate in 923e8ea. Display, census, captures and regression checks in ff09e4c.

- The resident keeps its feet. Visitors use a separate resting spot near the entrance and walk between that spot and the actual openings. The labels stack by their measured bounds. Clicks still aim at the simulated step. A remembered room uses the saved groups, without querying their current positions.
- Full npm test passed 569/569 in 41 files, up from 558. The new five-minute checks advanced each seed 1–30 one second at a time. All 129 patrols completed their rounds and 63/74 hunters left home (85.1%).
- npm run floors over seeds 1–200 added only three lines. There were 3.92 patrols and 0.32 patrol kinds left guarding per floor. The mean round covered 2.75 rooms (2,159 rooms across 784 rounds). No other line changed.
- The before probe counted 118 partial rounds and 597 stationary patrols, against the brief's 114 and 601. It counted the home room at time zero and sampled every second. The 133 whole rounds, 848 patrols and 161 mobile hunters matched. I did not establish the cause of that four-group split.
- Production build and VITE_WORKBENCH=0 build passed. Checked the latter's output for workbench strings and styles. Save version remains 19.
- Read the six p117-patrols captures of arrival, the doorway and the joined fight at 1440×900 and 390×844. In the first pass the arriving rat was already at its resting mark. Fixed the interpolation and added a movement assertion. The slime stayed put at both sizes. Clicking it brought both groups into the fight. Also inspected generated rooms with Mara placed at the doorway on seeds 54 (two groups in a shaft at 224 seconds) and 187 (four in a guard post at 59 seconds).
- Full npm run shot completed all 27 suites. 26 passed and p08-pack-and-opening timed out waiting for the refused footprint. It reproduced alone. After the approved setup change in 216070f, reran only that suite against the identical ff09e4c production build. It passed. The 27 passing results contain 953 images, zero application warnings or errors and 108 SwiftShader ReadPixels driver diagnostics counted separately by the existing harness. Result index in artifacts/p17/verified-shots.csv, local only.
- The old capture search at eeef0d6 first found an upright axe on seed 11. With roaming and patrols, the same search now reaches its first qualifying pack on seed 14 in room 11 at 802.5 seconds. Fireaxe 26 is at (6,0) with turn 2. Its first cell is (1,2), so dragging that cell to (7,5) puts the axe at (6,3), which fits. Confirmed with the actual move order. As approved, the fixture issues one move at (6,0) setting turn 0 before opening the pack. The first cell is now (0,0) and the same drag goes out of bounds. Inspected the green and red footprints. No change to seed selection, captured actions, original assertions, limits or automated players.

### Known wrong and scope

An extra npm run docs:check failed on the Windows checkout. CRLF adds 42 bytes to STATUS and 60 to DECISIONS. They are unchanged from 9124620. Ran the same checker on the archived LF files and it passed (4,088/4,096 and 12,250/12,288 bytes). Left both files untouched.

Rush still ran out of time on 22 floors. It was outside the five required policies and also finished only eight before. Careful knockouts increased from one to fourteen in thirty floors. The movement results support the planner's concern about difficulty. Whether watching the door makes that feel fair needs play. There is no cap on visitors and space can be tight, especially in a shaft. The captures are a sample.

No factions, territories, fights between enemies, budget changes or unrelated review fixes. No change to player policies or limits.

### Assumed by the builder

Kept all eight planner assumptions. A whole round means visiting every room on a route of at least two, counting the start. The mean weights each actual round equally. A grounded patrol needs a usable ordinary path to any room on its round. The paid reading uses one shared offset applied to each group's lead level. A blind door costs one blind opening even when several groups are unread. Drawing extra space between visitors and residents changes neither reach nor the destination of a click.

## Deliver

One report: what changed, what was checked and how, the numbers against the trial table, what is not done, what is known to be wrong, the assumptions made. Push the branch. No merge, no pull request.

**Verdict (2026-12-28)**: accepted by Gilad with P1.6 to P1.18 together ("Accept and merge to main"), after playing the build at `ce090bb`; his six notes for what comes next are in [PLAY-1](../P1.18/PLAY-1.md).

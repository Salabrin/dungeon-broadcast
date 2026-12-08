# P0.6: Show, don't write

Fun question: with the words gone from the map, can Gilad still tell at a glance what each room is, what is left in it and how dangerous it is, and does the floor now look like a place instead of a diagram with labels?

Builder: Codex. Branch: `stage/p0.6-show`, cut from `stage/p0.5-walls` (built and reviewed, not yet accepted; if it has been merged, cut from `main`). Source: Gilad's notes of 2026-12-08 after playing P0.5 and his picks on the mocks, all under "Decided" in [DECISIONS](../../DECISIONS.md). Mocks: https://claude.ai/artifact/QHYFxLU7YKo2Gz59i1a2yE, sources in `docs/reference/mocks/map-readability/` (open the `.dc.html` files as plain HTML for the drawings; they are a guide to what to show, not a specification of pixels). References: [note](../../reference/RESEARCH-2026-12-08-map-readability.md). Small rules and numbers below are the planner's, under "Assumed".

**One rule for the whole stage.** Gilad will change the graphics soon. Every new drawing comes from a small table of stand-in parts (one kit per room family, one set of containers, one set of marks) drawn by one function each, so new art replaces a table and nothing else. Nothing a room, enemy or item *is* gets written on the map. Words stay in the room panel, hover lines, tooltips and the log.

## Scope, in build order

**1. Rooms without names (mock board 5, option C).**
- Room names come off the map. The name stays in the hover line and the room panel.
- Each room belongs to one of six families: fire, water, stores, living, work, holding. Sort the 34 current names into them in `content.ts`. A family gives the back wall a treatment and puts one or two fixed props in the room. Camps, the entrance and the gate keep their own marks.
- Families are looks only in this stage. No rule reads them yet.

**2. Clutter and searching (board 3, option A, plus Gilad's comment).**
- "Bare", "Ordinary", "Cluttered" and "Searched" are no longer written. A room holds containers (crates, sacks, barrels, lockers): none when bare, about 2 when ordinary, about 5 when cluttered.
- A search opens the containers one by one. A container that holds something drops it onto the floor as it opens, using the floor loot from P0.4. An opened container looks opened for good.
- The search keeps today's total time and stamina, split evenly across the room's containers. Progress is kept: if she is interrupted, opened containers stay open and a later search carries on with the rest.
- A bare room has nothing to open but can still be searched, for a passage. It costs what a search costs today, and afterwards a small mark sits on its floor line, since nothing else would show it.

**3. Intuition and hidden exits in the room (board 4, option C).**
- The italic hunch text goes. "Worth a search": the room's unopened containers glint. "Nothing here": they look dull and cobwebbed. "Something good that way": a row of arrows pulses at the door or ladder that leads there.
- A draught is a shimmer on the wall that hides the passage. This shows which wall, so a pickaxe can open it without the Perception; that is intended.
- Hovering any of these gives one line saying what Mara senses. The log keeps its line. Hunches stay always true.

**4. Enemies: a plate each, read by Perception (board 1b).**
- "About level 3 to 6" leaves the room text. Each enemy that is drawn carries a small plate above it: an exact level, a range, or "?". Colour compares it with Mara (below, around, above); the number is always there too.
- Reading rule A: each kind of creature has a "hard to read" number in `content.ts`. Mara's reading is her Perception, plus her scouting skill once she has scouted that room. Reading at least the number: a range (as wide as scouting gives today). At least the number plus 2: exact. Less: "?". Starting numbers: rat 1, squatter 1, bat 2, slime 2, armour 3, imp 4, hound 4, warden 5, gatekeeper 5.
- Hovering an enemy shows a tooltip in the item card's layout: name, one line on how it behaves, the plate, then health, attack, experience and how it compares with Mara. Three states: scouted and read; scouted but too hard to read (numbers show "?" and the last line says why); seen but not scouted ("Something is here").

**5. What she knows about a room that is not moving (Gilad's note; the planner's recommended answer, his card is still open).**
- The standing ring on every occupied room goes, and so does "Occupied" and "Quiet".
- A group in a room next to Mara, through an open door or ladder, is drawn as dark figures, one per enemy, with plates by the reading rule.
- Farther away, within hearing, only movement shows: a brief ripple at the room when a group moves in or out, which fades after about a second. It replaces the "Rustle" word.
- A scouted room keeps its figures, dimmed when out of sight, as today.
- Route warnings and the automated players keep working from what Mara has actually seen or scouted.

**6. One way to mark a wall (Gilad's note).** The crack tile drawn on a hidden room behind a cracked wall goes. A cracked wall gets the same bolt mark between the rooms as any wall, in its own tint, and becomes a third row of the obstacle table with its cheaper cost. Marks sit on the middle of the wall they open, not at the room's corner (P0.5 review).

**Below the cut line: build only if everything above is done and checked.**
- Gear slots (board 2, option B). Each slot over Mara's figure is drawn in pack cells. Empty: the family's first shape as a dashed outline. Worn: the item's own cells, filled, with its icon. Slot labels go; the name is in the hover line. Drop targets are at least as large as today.
- Pack tile labels. "+0" is never shown. A merge level of 1 or more shows as "+N". A wearable item whose main number beats what is worn in its slot shows a small up-arrow. The tooltip is unchanged.

## Out of scope

Real art. Family effects on rules. Changing search odds, loot tables or scouting risk. Sound. Bigger rooms. A second tool. The audience.

## Checks

- Rules tests: every room name maps to a family; container counts follow the room's mark; a search opens containers in order, drops each find when its container opens, costs the same in total as before, and keeps progress across an interruption; a bare room searches for a passage and is marked; the reading rule gives "?", a range and an exact level at the thresholds, with and without scouting; a group next door is seen without scouting and one two rooms away is not; movement within hearing emits a ripple and standing still emits nothing; a cracked wall is an obstacle row with its own cost; hunches stay true over 30 seeds; replay is exact.
- `npm run bot 30` before and after for the careful players. This stage should change what is shown far more than what happens: report minutes, knock-outs and rooms cleared, and explain any change larger than a tenth.
- `npm run shot`: one wide shot of a played floor at default zoom with no room text on it; a room of each family; bare, ordinary and cluttered rooms before and after a search, and one mid-search with a find dropping; each hunch; a draught shimmer; plates in all three states on one screen; each tooltip state; a still group next door; a movement ripple mid-fade; a cracked wall mark with its hover line. If built: the slots, and tiles with "+N" and the arrow. Read the PNGs and say plainly, for the wide shot, whether a person could answer the fun question from it. Zero console errors, clock 1.00×.
- A P0.5 save is refused cleanly.

## Deliver

Push the branch, fill in the section below, report. Do not merge. The planner reviews, republishes and tells Gilad what to try.

---

## Built

Built 2026-12-08 on `stage/p0.6-show` from P0.5. Game commit `ba95ea5`. Verified footer `Prototype build ba95ea5 (2026-12-08 20:17 UTC)`. All six map items and both pack items are built.

**Checks.** Production build passed. All 69 rules tests passed across seven files, including 30-seed hunch checks, replay, search interruption and reload. The browser replaced a played P0.5 save with a fresh 32-room floor at time zero. The opening minute ran through the real controls. Chrome reported zero errors and the clock measured 1.00×.

**Screenshots.** `artifacts/shots/p06-2026-12-08T20-17-55-579Z/` contains 56 reviewed PNGs and `result.json`. Start with `show-wide.png` (seed 1, 6:59, 14 rooms cleared, default zoom). The family, search and hunch shots use played floors. The mid-search shot catches a drop 2.4 seconds into the search. Three simultaneous plate readings use a controlled junction. Browser checks also hovered each sense and enemy card, clicked the cracked bolt, collected loot on a phone, and equipped a merged weapon by dropping it at the outer edge of the socket target.

**Wide-shot answer.** Partly. I can pick out a furnace, bunks, a water tank and a barred room, see closed containers on the floor, and compare a remembered level 3 with Mara's level 4. The floor reads as a place. The exact room name still takes a hover. In a crowded room a floor item or figure can cover an open container. Dim enemies and the fading ripple are easy to miss. Gilad's play verdict is pending.

**30-seed bots before P0.6**

```text
hands: 30/30 finished | minutes 10.8 | knockouts 0.3 | cleared 25.9/31.0 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
tool: 30/30 finished | minutes 13.5 | knockouts 0.2 | cleared 28.3/31.0 | hand 0.0 | pick 0.7 | knock-throughs 0.8 | barricades 0.0
rush: 5/30 finished | minutes 209.1 | knockouts 209.5 | cleared 19.3/31.0 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
```

**30-seed bots after P0.6**

```text
hands: 30/30 finished | minutes 10.3 | knockouts 0.1 | cleared 25.9/31.0 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
tool: 30/30 finished | minutes 13.2 | knockouts 0.1 | cleared 28.0/31.0 | hand 0.0 | pick 0.9 | knock-throughs 1.0 | barricades 0.0
rush: 5/30 finished | minutes 209.1 | knockouts 209.5 | cleared 19.3/31.0 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
```

Both careful players still finish every seed. Their frontier order changed because they use the plates Mara can read. A diagnostic run restoring the old target ranking on the new simulation gave hands 10.8 minutes and 0.2 knockouts, and tool 13.4 minutes, 0.2 knockouts and 28.4 rooms. The tool player also considers cracked walls alongside other shortcuts. Restoring its old cracked-wall priority as well gave 0.7 rubble clears and 0.9 knock-throughs, close to the baseline. Routes account for most of the difference. Neither careful player built a barricade or cleared rubble by hand.

### Assumed by the builder

- Search success is fixed at the start. Each completed opening pays its stamina share. An interruption restarts only the unfinished opening. The main reward's position is deterministic, with the pouch in the first container and a bonus draught in the second if present. Bare rooms keep their old find odds as loose floor caches. Supplies keep their existing direct payout.
- A bare-room hunch uses a floor glint or web. A direction expires when its prize is taken and follows a new open route if the floor changes.
- Perception still reveals terrain. One open connection reveals occupants. A range overlapping Mara's level is amber. At maximum scouting a range still spans at least two possible levels until she meets the exact threshold. The careful bot budgets an unreadable enemy at two levels above Mara.
- Worn sockets use the item's current orientation. An empty slot counts as zero for the upgrade arrow. Rings compare against the slot the normal wear order would choose.

Verdict: accepted by Gilad on 2026-12-08 ("P0.5 and 0.6 approved"), with changes asked for in the next stage. Merged to main.

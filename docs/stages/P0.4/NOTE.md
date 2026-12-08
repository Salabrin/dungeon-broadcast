# P0.4: Things you notice

Fun question: when loot lies where it fell, the dark makes noises and walls may hide a door, does Mara's floor feel like a place worth stopping to look at, or like more clicking?

Builder: Codex. Branch: `stage/p0.4-senses`, cut from `main`, which holds the accepted P0.3. Source: Gilad's notes of 2026-12-08 after playing P0.3, quoted under each item and recorded in [DECISIONS](../../DECISIONS.md). The numbers and small rules are the planner's, listed there under "Assumed", tunable in `rules.ts`.

## Scope

**1. Loot lies where it falls.** *"Not enough indication when a piece of equipment drops, let's drop stuff on the floor of the room. On hover shows tooltip, tapping collects (if there's enough space, if there isn't enough show the item jumping up then down with indication of not enough space)."*
- Every item won by clearing a room or by searching lands on that room's floor, using the floor place P0.3 already has. Nothing goes into the pack by itself any more. Supply crates still go straight to the count.
- The map draws each floor item in its room with its pack icon. A new drop pops up and settles so it is noticed, and the log names it. Items stay drawn while the room is in sight and dimmed when it is only remembered.
- Hovering an item on the map shows the same full card the pack uses.
- Clicking or tapping it sends a collect order. With a gap in the pack it goes to the first fit (the existing pick-up rule). With none, nothing changes in the rules; the item hops up and down once and a short "No room" tag shows beside it.
- Clicking an item in another room walks Mara there and collects on arrival; if the walk is interrupted the order is dropped. No collecting during a fight.
- The pack screen's floor strip keeps working and shows the same items.

**2. Rustles.** *"Some indication of movement in rooms that aren't in line of sight, something like a rustle as if you can hear movement. No indication of how much or what, just that there's something moving (distance depends on perception stat)."*
- Hearing reaches Perception + 2 rooms along doors and ladders.
- When a group moves into or out of a room that is within hearing and out of sight, the rules emit a rustle for that room. It says nothing about kind or number and does not change what Mara knows about the room. Groups that sit never rustle.
- The map shows a rustle as a brief mark (about 3 s) at the room's place. For a room Mara has never seen, only the mark is drawn: no outline, no name.
- To keep the two senses apart, the in-sight label "Movement" becomes "Occupied".

**3. Secret passages.** *"Secret passages that you can only find if you search (and only if you have enough perception)."*
- Each floor gets 2 hidden doors. Each joins two rooms that touch on the grid but are not connected, is a real shortcut (it shortens the walk between them by at least 3 rooms), and never touches the gate hall or a sealed room. One needs Perception 2, the other 3.
- Until found, a passage is not drawn and is not used by routes, sight, hearing or enemies.
- Searching a room on either side finds it when Mara's Perception meets its need: from then on it is an ordinary door for everything, drawn in its own colour.
- If her Perception is short, Mara notices a draught: the room is marked, and it may be searched again. The loot part of a search still pays once only.
- A room with an unfound passage never gets the "nothing here" hunch, so hunches stay true.
- Every floor must still be finishable without finding any passage.

**4. Carried over from the reviews.** Pack tiles show a short name and the merge level. A room with a hunch stops quoting its search chance. The hunch line no longer sits on Mara's bars.

## Out of scope

Collecting automatically (a convenience earned later, like "merge all"). Hidden rooms behind passages. Sound. Changing how draughts or pockets work. Rarity. The audience.

## Checks

- Rules tests: loot never enters the pack by itself; a collect pays once; a refused collect changes nothing; walk-then-collect, and its cancel on interruption; a rustle fires only for a move within hearing and out of sight, never for a sitter, and carries no kind or count; a hidden passage is unused by routes, sight, hearing and movers; found at enough Perception; a draught mark when short, then found after gaining Perception, with loot paid once across both searches; over 30 seeds no room with an unfound passage gets "nothing here", and every floor is finishable with passages ignored; replay is exact.
- `npm run bot 30` before and after. Teach the careful player to collect what it would keep and to search again where it felt a draught. Report minutes, knock-outs, items left behind and passages found.
- `npm run shot` with real hovers and clicks: a drop mid-hop; loot on a floor with its card; the "No room" hop; a rustle in an unseen room; a draught mark; a found passage. Read the PNGs. Zero console errors, clock 1.00×.
- A P0.3 save is refused cleanly.

## Deliver

Push the branch, fill in the section below, report. Do not merge. The planner reviews, republishes and tells Gilad what to try.

---

## Built

2026-12-08, from main `f4d2e40`. Tested game commit `f3d44ed` on `stage/p0.4-senses`. Footer `Prototype build f3d44ed (2026-12-08 18:07 UTC)`.

**Checks.** Production build and type-check passed. All 50 rules tests passed across five files. On the same 30 seeds the careful player also finished 30/30 with searching disabled and zero passages found. Tests cover clear/search drops, atomic refusals, interrupted pickups, anonymous rustles, enemy traversal, truthful hunches, repeat searches, save/reload and deterministic replay.

**Before** (`npm run bot 30` on main; passages did not exist)

```text
careful: 30/30 finished | minutes 13.1 | level 6.1 | knockouts 0.3 | cleared 30.0/31.0 | scouted 27.7 | camps 5.1 | left behind 3.8 | drunk 1.0
rush: 3/30 finished | minutes 229.5 | level 4.5 | knockouts 339.6 | cleared 9.8/31.0 | scouted 0.0 | camps 1.0 | left behind 0.0 | drunk 0.0
```

**After** (same seeds and time limit)

```text
careful: 30/30 finished | minutes 13.1 | level 6.1 | knockouts 0.3 | cleared 30.0/31.0 | scouted 28.0 | camps 4.8 | left behind 4.3 | drunk 1.2 | passages found 1.0
rush: 2/30 finished | minutes 225.8 | level 4.6 | knockouts 341.7 | cleared 9.7/31.0 | scouted 0.0 | camps 1.0 | left behind 0.0 | drunk 0.0 | passages found 0.0
```

**Browser.** Read all 16 PNGs in `artifacts/shots/p04-2026-12-08T18-07-44-919Z/` locally. Shots 09 through 15 show the drop at its apex, both full cards, refused pickup, an anonymous rustle in the dark, a draught, and the same passage open at Perception 3. Verified real clicks to search, collect and walk back for loot, a phone-width touch pickup, the opening minute, pack controls and save round-trip. A progressed P0.3 save started a fresh 32-room floor at time zero. Clock 1.00×. Zero console or page errors.

**Known limits.** The careful player still cleared 30.0 of 31 rooms. At phone width, floor icons and pack labels are small. Touch was checked in Chrome emulation at 420 px. The planner owns republication and Gilad's play verdict is pending.

Verdict: accepted by Gilad on 2026-12-08 ("P04 is approved"). Merged to main.

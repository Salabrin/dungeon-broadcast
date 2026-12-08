# P0.2: A floor that moves

Fun question: when Mara sees only a short way and the floor changes while she is not looking, do sight, hunches and scouting each earn their place, and does a cleared floor stop feeling solved?

Builder: Codex. Branch: `stage/p0.2-living-floor`, cut from `main` if P0.1 has been merged, otherwise from `origin/stage/p0.1-play-notes` (pull first; it carries two planner document commits after `b279f63`). Source: Gilad's notes of 2026-12-08 after P0.1, quoted under each item. Gilad approved this brief on 2026-12-08 (DECISIONS). The numbers stay tunable and live in `src/sim/rules.ts`.

## Scope

**1. Perception and fog.** *"Rooms that aren't within range of perception (stat) are hidden."* Mara gets a Perception number: how many rooms she sees along open doors and ladders, not through cracked walls. Base 2; the lamp cap gives +1.
- In sight: the room is on the map and shows whether something is in it right now, as an unidentified "movement" marker. Kind, number and level still come only from scouting or fighting.
- Seen before, out of sight: drawn dimmed, showing what Mara last knew. It does not update.
- Never seen: not drawn.
- What scouting learns belongs to the enemy group, so a scouted group is recognised wherever it is seen again.

**2. Enemies that move.** *"Each enemy has different movement behavior, some don't."* Each kind in `content.ts` gets one behaviour:
- **sit** never moves: squatter, slime, armour, warden, gatekeeper.
- **patrol** walks back and forth along a fixed run of 2 to 4 linked rooms picked when the floor is made, resting about 10 s in each: rat, bat.
- **hunt** waits at home until Mara is within 2 rooms, then comes one room every 8 s; gives up when she is more than 4 rooms away and walks home: imp, hound.

Movers use doors and ladders only. They never enter a camp, the gate hall, a sealed room or a room that holds another group, and never move mid-fight. A room is still **cleared** by beating what first lived there; that stays true if something walks in later, and searching, camps and the room count keep using it. If a group and Mara end up in the same room a fight starts; if she was scouting, searching, digging or making camp they strike first and the work is interrupted by the existing rules. Routes avoid rooms known to hold enemies when another way exists; the room panel warns when an order would walk into one. A home room whose owners are away can be entered and cleared without a fight. Enemy groups will need their own record with a position; rooms stop owning them. Movement runs on the fixed step and the seeded generator only.

**3. Intuition.** *"If the intuition mechanic trips it tells you to search a room because there's something in it, not to search because there's nothing there, or can suggest a direction that leads to something good."* A skill from 0 to 3 that grows through use, like scouting and searching. A hunch is a hidden roll (25, 40, 55, 70%). **The player only ever sees a hunch that fired, and a hunch is always true.** Nothing is shown or logged when a roll fails.
- Room hunch, rolled once when a room is cleared: "worth a search" or "nothing here", shown on the room and in its panel.
- Direction hunch, rolled once on first arriving in a room with three or more exits: marks the exit that leads towards the best unfound extra (gear, pickaxe, cracked wall) within Perception + 2 rooms. It never points at the way to the gate.
- For a hunch to be true, whether a search finds something must be fixed when the floor is made: store a hidden roll per room and compare it with the search chance when the search ends. Give "nothing here" only when no searching skill could change the answer.
- Every 4 hunches that fire raise the skill. Voice them as Mara's own thought in `strings.ts`.

**4. Walk straight through.** *"The character always moves to a specific position in each room before moving to the next one."* View only. When the route goes on, Mara walks from the door or ladder she came in by to the one she leaves by, with no detour to the standing spot and no visible pause. She goes to the standing spot only where she stops. Step timing in the rules does not change.

## Out of scope

The inventory screen, discarding, draughts and merging (P0.3). New floor shapes. Sneaking past enemies. Enemies entering camps or fighting each other. The audience.

## Checks

- Rules tests: sight range in and out; remembered rooms do not update out of sight; each behaviour over ten minutes (sit never moves, patrol never leaves its run, hunt approaches, gives up and goes home); no mover ever stands in a camp, the gate hall, a sealed room or an occupied room; a walk-in during a search strikes first and the search stays unpaid; same seed and same orders give an identical state after ten minutes; on 30 seeds every hunch given matches the later search, and failed rolls emit nothing; a search still pays once.
- `npm run bot 30` before and after, pasted here. The careful player must finish every floor; teach it about walk-ins. Report minutes and knock-outs. If knock-outs average above 1.5 or minutes above 20, say so; do not retune other numbers to hide it.
- `npm run shot`: the fog edge (in sight, remembered, unseen in one picture), a group part-way through a door, a room hunch, a direction hunch, Mara crossing a middle room without stopping. Read the PNGs. Zero console errors, clock 1.00×.
- A P0.1 save is refused cleanly and replaced with a fresh floor.

## Deliver

Push the branch, fill in the section below, report. Do not merge. The planner reviews, republishes the play link and tells Gilad what to try: watch a patrol and time a crossing, get hunted and run for a camp, follow a hunch and ignore one.

---

## Built

Playable source `a692884`. Footer `Prototype build a692884 (2026-12-08 16:45 UTC)`. Build/typecheck and all 28 tests passed. Rules checks include ten-minute replay and movement, perception memory, an interrupted search, and hunch truth across 30 seeds. Existing test fixtures now set the encounter and floor-time search roll explicitly.

Before, 30 seeds

```text
careful: 30/30 finished | minutes 13.1 | level 6.1 | knockouts 0.3 | cleared 30.2/31.0 | scouted 28.5 | camps 4.9
rush: 1/30 finished | minutes 237.1 | level 3.7 | knockouts 385.8 | cleared 7.7/31.0 | scouted 0.0 | camps 1.0
```

After, same seeds

```text
careful: 30/30 finished | minutes 13.6 | level 6.1 | knockouts 0.9 | cleared 30.2/31.0 | scouted 28.3 | camps 5.1
rush: 1/30 finished | minutes 234.3 | level 4.4 | knockouts 366.3 | cleared 8.9/31.0 | scouted 0.0 | camps 1.0
```

Chrome completed a minute from the opening buttons, reloaded the exact state, and replaced a real P0.1 save. Clock 1.00×, zero console errors. Inspected eight PNGs in `artifacts/shots/p02-2026-12-08T16-45-08-684Z/` locally, including a three-frame middle-room crossing, the unidentified group crossing a door, both hunches and phone framing. Reproduce with `npm run build` and `npm run shot`.

Known limits: the careful player still clears about 30 of 31 rooms. A patrol whose next room is occupied waits, so some runs see little traffic. At phone width the lower panels need scrolling. Human play verdict pending.

Verdict: accepted by Gilad on 2026-12-08 ("Stages so far are accepted"). Merged to main.

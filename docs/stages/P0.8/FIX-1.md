# P0.8 fix round 1: a real stop, and every capture runs again

For the builder of P0.8, on the same branch (`stage/p0.8-actions`). Source: the planner's [review](REVIEW.md), items 1 and 2, and Gilad's ruling of 2026-12-09 on a card: "Add a real stop order". Two things, nothing else.

## 1. The × stops; it never starts anything

Today the × issues a replacement order (a walk next door, a scout, another job). Gilad wants a plain stop.

- **One new order in `src/sim`: stop.** Mara ends what she is doing and waits where she is. Nothing new is started and nothing is refunded: time, stamina, tool uses and supplies already spent stay spent. Whatever progress today's rules keep when a job is interrupted by another order (a half-opened set of containers, for instance) is kept in the same way; whatever they drop is dropped. Stop adds no rule beyond that.
- **Where it is legal:** during a search, a scout, making camp, clearing rubble, knocking through a wall, building or removing a barricade, and a walk. A walk stops at the end of the crossing she is on; any follow-up (a scout at the far end, for instance) is dropped.
- **Where it is refused:** when nothing is running; in a fight (retreat is the control there); while knocked out; during a crossing into a room that is not cleared, which stays committed as it is today.
- **The ×** issues stop and only stop. Its card says "Stop" and what is kept or lost, in one line. Remove the replacement-order logic and its strings. Where stop is refused there is no ×, as now.
- The automated players do not use stop. This is the first rule change in P0.8: say so in the note.

Checks: tests for stop in each legal job (Mara idle in the same room; stamina, supplies and tool uses equal to the moment before; the job can be given again and behaves as after any interruption today), each refusal, a walk of three rooms stopped during the first crossing ends in the second room with no scout, and replay still exact. `npm run bot 30`: every summary line identical to before the fix. A capture of the × card on a running search, and of Mara idle after a real click on it.

## 2. One `npm run shot` that runs everything

`npm run shot` was pointed at the new actions script alone, and the previous script (`tools/shot.mjs`, 67 captures from P0.5 to P0.7) now fails at once: `shot-sight.mjs` reads `#room`, which no longer exists.

- `npm run shot` runs the earlier captures and the actions captures in one go and fails if any of them fails.
- Update the earlier scripts to read what replaced the panel (the map, hover text, action cards). Do not delete a capture to get green; if one no longer has a subject, say which and why.
- Read the earlier PNGs on this build, in particular the fog, walls and pack ones, and report anything that P0.8 changed in them.

## Deliver

Push to `stage/p0.8-actions`, add a "Fix round 1" part to the Built section of the branch's NOTE.md (commit, stamp, test totals, bot lines before and after, capture count, what you looked at, anything assumed), and report. Do not merge, and do not edit STATUS or DECISIONS.

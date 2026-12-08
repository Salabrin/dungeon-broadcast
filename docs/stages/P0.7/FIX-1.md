# P0.7, fix round 1: seen is not scouted

From Gilad after playing P0.7 on 2026-12-08: *"I shouldn't see any item in a room I haven't scouted. We can show the background just to show what type of room it is, but it also has to be tinted grey (as in, still in the fog)."*

Builder: Codex, on the existing branch `stage/p0.7-sight`. This replaces one line of the [brief](NOTE.md): "A room on a sight line is in sight: it shows what it is (its family look), its containers and their state, loot on its floor and its marks". Everything else in the brief stands. The grey look follows the usual fog of war, where explored ground out of sight is greyed and shows terrain only; the references are in the [research note](../../reference/RESEARCH-2026-12-08-map-readability.md).

## Scope

**1. A room has four looks.**
- Never seen: dark, as today.
- Seen only (on a sight line, never scouted, never entered): its background alone, which is the family wall and the fixed furniture that says what kind of room it is, drawn in grey with no colour. Nothing else: no containers, no loot, no search or clutter state, no glints or marks about what is inside, no enemies. Its doors, ladders, rubble and barricades are still drawn, because the layout is what a sight line shows.
- Known and in sight (scouted or entered): full colour with everything in it, as today.
- Known and out of sight: remembered and dimmed, as today. It must be easy to tell from "seen only": remembered keeps its colour and is darker, seen only has no colour.

**2. Scouting reveals what is in a room, not only who.** A successful scout shows the room's containers and their state and the loot on its floor, together with its enemies by the reading rule. From then on the room is known. Scouting's cost, time and risk do not change.

**3. A room stays "seen only" until scouted or entered,** including after the sight line moves away: it keeps its grey background and is never dropped back to dark.

**4. Nothing may leak what a seen-only room holds:** not the hover line, not the room panel, not the pack's floor strip, not route warnings, not the automated players' choices.

## Out of scope

The reach of a sight line. What a blind entry reads. The room-actions interface (P0.8). Anything in the review that Gilad did not raise.

## Checks

- Rules tests: a seen-only room exposes its family and its openings and nothing else to the player-facing view of the state; scouting it exposes containers, loot and enemies; entering does the same; a room that leaves the sight line unscouted stays seen-only; the automated players never head for loot or containers in a seen-only room. Replay still exact.
- `npm run bot 30` before and after for the careful players, same columns as the brief. Say plainly what changed.
- `npm run shot`, read the PNGs: the junction with the run in grey and Mara's room in colour; the same run after scouting one room on it, that room in colour with its containers and loot; a remembered room beside a seen-only room, clearly different; the never-entered occupied room in grey with nothing in it; hover and panel on a seen-only room. Zero console errors, clock 1.00×.
- A P0.7 save from before this fix is either read correctly or refused cleanly.

## Deliver

Push to `stage/p0.7-sight`, add a "Fix round 1" part to the Built section of NOTE.md on the branch (commit, stamp, test totals, bot lines before and after, screenshots folder, known wrong, anything you had to choose), report. Do not merge, and do not edit STATUS or DECISIONS.

# P1.2: Watchers

> **Replaced on 2026-12-11 by [P1.7](../P1.7/NOTE.md), not built.** Gilad chose to hold this stage and have it rewritten on distance once Mara and enemies have a place inside the room (see [DECISIONS](../../DECISIONS.md)). The notice that fills and the chase carry over; every reach counted in rooms below does not. Do not build from this text.

Fun question: when an enemy that can see Mara comes for her, do where she stands and how long she lingers become decisions, and does slipping past one or being caught feel fair rather than arbitrary?

Builder: Codex. Branch: `stage/p1.2-watchers`, cut from `main` if P1.0 is merged by then, otherwise from `origin/stage/p1.0-viewers` once it holds fix round 1. Source: Gilad's play note of 2026-12-09 ("If enemies have a line of sight to the character let's make them chase it (each enemy type should have a different line of sight)") and his answer "Notice builds over seconds" ([DECISIONS](../../DECISIONS.md)). Numbers are first guesses and live in `rules.ts`, the per-kind reach in `content.ts`, words in `strings.ts`. Everything goes through `advance()`; no new order.

## Scope

**1. Enemy sight.** A group sees Mara when she stands in its own row through open doors, or its own column through ladders, within its reach in rooms. It is the same straight-line rule as Mara's own sight (`sightLines`), measured from the group. A wall, rubble, a barricade or a sealed room stops the line. A group never sees her while she is in a camp. During a crossing she counts as standing in the room she is leaving until the crossing ends.

| Kind | slime | rat | armour | squatter | warden | imp | bat | hound |
|---|---|---|---|---|---|---|---|---|
| Reach in rooms | 0 | 1 | 1 | 2 | 2 | 3 | 3 | 4 |

A group uses the reach of its first living member. Reach 0 never notices anything. The gatekeeper does not watch or chase in this stage.

**2. Notice builds.** Each group has a notice value from 0 to 1. While it sees her, the value rises; a full rise takes `noticeTime` 10 s when she is one room away and `noticePerRoom` 4 s more for each room beyond that. While it does not see her, the value falls at the one-room rate. It rises during her fights with another group and while she works, scouts or searches. A group she is fighting, and a group in her own room, do not use the value. It is 0 again when a fight with that group ends, whoever won, and when she is knocked out.

**3. The chase.** At 1 the group is chasing. It remembers the room it last saw her in and walks towards it, one room every `chaseTime` 8 s, by the shortest open route. Each time it sees her again the remembered room is updated. If it reaches the remembered room and does not see her, it waits one move, then walks home and is calm again (notice 0); a patrol picks its run back up. A chasing group obeys the rules groups already obey: it does not enter a camp, the exit, a sealed room or a room that holds another group, and it waits at the door if her room is taken by a fight. Walking into her room starts a fight exactly as a patrol's arrival does today, including the free first strike if she was scouting, searching, digging, making camp or working.

**4. What does not change.** Imps and hounds keep today's hunting by sound and nearness and stay the only ones that attack a barricade; sight is one more way for them to start. Any other chaser stops at a barricade, waits one move and goes home. The gatekeeper never leaves its room. The roll for being spotted at the end of a scout stays as it is. Viewers: no new rows; a fight a chaser starts pays as any fight does, and the quiet clock is untouched.

**5. Showing it.** Quiet by default, and nothing here is an action marker, so fix round 1's "one job on screen" rule does not hide it.

- A watcher she can see: a small eye over the group, its outline filling as notice rises. At full it becomes a "!" that stays while the group chases. When it gives up, a "?" shows for about a second.
- A watcher she cannot see (unknown room, or beyond her own sight): the same filling eye at the edge of her room on the side the watcher is, and nothing about what it is. A chaser she cannot see keeps the "!" at that edge.
- Hovering a group she has identified tints the rooms it can see, and its card says "Sees N rooms" (or "Does not see"). Nothing is shown for kinds she has not identified.
- Log lines for "noticed", "is coming" and "lost her", written without naming a creature she has not identified.
- No sound. No new panel.

**6. Automated players.** All three keep working without a new policy: they already react to a group that walks in. `npm run bot` adds, per floor and per policy: groups that noticed her, chases that reached her, and free first strikes taken.

## Out of scope

Stealth as a skill, hiding places, sneaking speed, noise from her own actions beyond today's digging rule. Enemies that call others. Changing what a retreat or a knock-out does. A viewer row for being chased. New art, sound. Changing Mara's own sight, the scouting roll, hunting ranges or barricade rules. Tuning to rescue a bot result.

## Checks

- Tests: sight along a row and a column at each kind's reach and one room past it; each of wall, rubble, barricade, sealed room and camp blocks it; the rise takes 10 s at one room and 14 s at two, and falls when she steps out of line, so a 4 s scout followed by a 3 s walk out of line is never noticed from one room away; a full value starts a chase to the last seen room; the remembered room updates; the chaser gives up, goes home and a patrol resumes its run; a non-hunter stops at a barricade and a hunter attacks it; the gatekeeper never notices; a chaser waits outside a fight and enters after it; arrival gives the free strike only when she was busy; reach 0 never notices; replay from a seed is exact; save and reload keep notice, chase and remembered room.
- `npm run bot 30` before and after, all three policies: finish rate, minutes, knock-outs, viewers and the three new counts. Report what you get; do not tune. If careful no longer finishes every floor, say so first in the report.
- `npm run shot`, read the PNGs: the eye at a third and at two thirds, the "!", the "?", the edge-of-room eye for an unseen watcher, the hover tint and the card line, a chaser waiting at a door during a fight, phone width. Real play at 1.00×, zero console errors.

## Assumed by the planner (say if any is wrong)

1. The reach table above, and that the far-seeing kinds (imp, bat, hound) can see further than Mara does (2 rooms without gear), which is why the edge-of-room eye exists.
2. Notice starts from 0 after a retreat, so the group she just fled does not give chase at once. The harsher reading (it chases immediately) would make walking in blind dearer.
3. Enemies see her during a fight, so a second group can arrive just after the first is beaten.
4. One chase pace for every kind (8 s a room against her 3 s), so she can always outrun a chaser she has noticed.
5. Camps hide her completely.
6. The scouting roll stays for now, although the notice value could replace it later.

## Deliver

Push the branch, fill in the section below, report. Do not merge, and do not edit STATUS or DECISIONS; list what you had to choose under "Assumed by the builder". The planner reviews, republishes and tells Gilad what to try.

---

Built: not yet
Results:
Known wrong:
Assumed by the builder:
Verdict: not played yet

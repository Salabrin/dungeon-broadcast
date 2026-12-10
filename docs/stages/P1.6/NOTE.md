# P1.6: Doors and hatches that shut

Fun question: does a shut door make the player stop and choose (open it, peep, or leave it), and does shutting one behind her feel like a move worth making?

Lines marked (his) are Gilad's own decisions. Every other rule and every number here is the planner's and is listed under "Assumed" in DECISIONS; build them as written and say in the report where one felt wrong.

## Scope

1. **A door or hatch is open, shut or broken.** (his) This is state on every `door` and `ladder` edge that has no obstacle. On a new floor every hatch starts shut and about half the doors, set by the seed (his). Draw the shut ones from their own stream off the seed, so the rooms, enemies and loot of every seed stay what they are on main.
2. **A shut one stops sight and walking.** Sight lines end at it, so the room beyond stays as it was: undrawn if never seen, otherwise shown from memory like any room out of sight today. Hearing and hunches are unchanged. A tap beyond a shut door or hatch walks her up to it and stops there with its choices showing (his). Nobody passes one without opening or breaking it.
3. **Her choices** (his, apart from the notes in brackets). Shut: open, peep, board up. Open: close, board up (and "look first" and "go in" exactly where a doorway offers them today). Boarded: take it down, as today. Broken: as an open doorway today, and it can still be boarded. Opening and closing each take a tiny bit of time (his, 2026-12-10 2:18 PM; this replaces "no time"): `RULES.doorTime`, 0.75 s, no stamina. The door is drawn swinging over that time and counts as shut or open only when it ends; a new order before then leaves it as it was. No ring for it: the swing is the sign. Both are allowed during a fight, as taking a barricade down is today. Boarding an open one shuts it first.
4. **Peep is today's look** (his): the same order, cost, skill and two failures. If she is noticed, the door flies open and the fight starts as it does today.
5. **The hatch is its own thing** (his), apart from its ladder: its own hover, name and choices (open, peep, board up; close, board up). She acts on it from the ladder's step in her room. The choices that sit on the ladder today move to the hatch; a click on the ladder is a climb, which stops at a shut hatch.
6. **Some enemies open doors, some cannot** (his; which ones is the planner's). A new flag per kind in `content.ts`: squatter, living armour, imp, warden and the gatekeeper open; rat, bat, slime and hound do not. One that opens does so as part of its move and leaves it open. Only the imp moves today; set the flag for all nine.
7. **One that cannot open turns back, unless it is chasing.** A patrol turns at a shut door as it turns at a barricade today (same event and line). A hunter that is not chasing waits.
   **A shut door hides her** (his, 2026-12-10 2:17 PM; this replaces the first version of this item), from notice and from noise, as a barricade does today. A hunter that loses her keeps the last room it knew her in (today's `trail`) and goes there, opening or breaking what is in its way. If she is not there and it cannot notice her from there, it picks one of that room's other ways out at random, from the sim's own stream, and searches the room beyond, opening or breaking as before (his: "they choose a random direction to search"). Finding nothing there it gives up and goes home, as a hunter that loses her does today. Noticing her at any point resumes the chase.
8. **A chasing enemy that cannot open attacks it** (his: "so doors have HP"; hatches the same). A door or hatch has 10 points. Each living attacker takes 1 point a second. Damage stays when the attacker leaves. At 0 it is broken for good and the group comes through.
9. **Boards.** A barricade adds 20 points in front of the door's own; they go first, and when they are gone the barricade is gone. Boards stop openers too: an imp breaks the boards, then opens the door. This replaces the 20 second timer (`RULES.breachTime`); one attacker against boards alone still takes 20 seconds. Building, cost and taking down are unchanged.
10. **Shown, not written.** Shut, open and broken are drawn and tell apart at a glance at both zooms. Damage shows as three steps of splintering, no number and no bar. A door or hatch under attack shakes and warns exactly as a barricade under attack does today, in the same panel line. Hover names: shut door, open door, broken door, and the same three for a hatch; "Ladder" stays.
11. **A ring in place of the count** (his). The seconds over running work become a small ring that fills, with no digits, for every kind of work that shows a count today (walls and barricades, searching, making camp).
12. **Automated players** open what is in their way. Every policy but bold peeps before opening where it looks first today.

Reference only, not a specification: boards 15b (Doors2) and 16b (Ladders2) in `docs/reference/mocks/map-readability/`, and the [research note](../../reference/RESEARCH-2026-12-10-doors.md).

## Out of scope

Locked doors, keys, and Mara breaking a door or hatch herself (the next stage, his pick). Enemies that slip under or through doors. Any change to what the audience pays or to fights. Being seen by range (watchers). The pickaxe mode. Doors on rubble or cracked walls. New art beyond stand-ins.

## Depends on decisions

In [DECISIONS](../../DECISIONS.md): "All hatches, about half the doors"; his words on enemies and doors; the hatch apart from its ladder and the ring ([PLAY-2](../P1.5/PLAY-2.md)); "Next stage, with locks and keys". The kinds and the numbers are under "Assumed".

## Checks

- `npm test`, with new tests for: every hatch shut and 40% to 60% of doors shut over 30 seeds, with each seed's rooms, enemies and loot the same as on main; sight ending at a shut door and at a shut hatch; a walk beyond one ending at its step with it still shut; open and close each taking `RULES.doorTime` and no stamina, an order given meanwhile leaving the door as it was, and an enemy that arrives during a close coming through; a noticed peep opening the door; a patrol turning; a hunter not noticing her through a shut door or hatch; a hunter going to the room she shut herself in, and, when she has moved on behind a second shut door, picking a way out that replays exactly from the seed, searching one room and going home, or resuming the chase when the pick finds her; a chasing imp opening and leaving it open; a lone chasing hound through a door in 10 s and through a boarded one in 30 s, two attackers in half that, and damage kept when it leaves; a broken one that cannot be closed and can be boarded; a save round trip, with an older save handled as the last stage handled one.
- `npm run bot 30`, all six policies, on main and on the branch, every line of both tables in `docs/stages/P1.6/BOT.md`. No policy may finish fewer floors than on main. Explain each line that moves. Also report, per 30 floors: patrols whose run is cut by a shut door at the start, doors and hatches broken by enemies, chases lost at a shut door, and peeps.
- `npm run build`, then `npm run shot`: every existing suite passes, plus a new suite driven by real clicks showing a shut, open and broken door and hatch at rest and hovered, at both zooms; the choices at each; a door halfway through closing; a peep; the hatch and the ladder hovered apart; a door at each step of damage and under attack; the ring over a search, a barricade and a camp; one phone-sized run by touch. Read the pictures.
- No warnings, no console errors. `node tools/docs-check.mjs`.

---

## Built

(builder)

## Results

(builder)

## Known wrong

(builder)

## Verdict

(Gilad, after playing)

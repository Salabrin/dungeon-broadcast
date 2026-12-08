# P0.8 fix round 2: quiet icons, doors that lead somewhere

For the builder of P0.8, on the same branch (`stage/p0.8-actions`). Source: Gilad's notes after playing `9abf537` on 2026-12-09, quoted in each item; the planner's reading follows each quote and its choices are under "Assumed" in [DECISIONS](../../DECISIONS.md). Review items 9 and 10 in [REVIEW](REVIEW.md) are covered here.

## 1. A door takes Mara through it

"Tapping on the door should lead to the next room; I keep tapping the barricade button when I mean to move."

- The control on an open door or ladder is **go through**: one click sends Mara into the room on the other side, exactly as today's go order does. Its card gives the trip and, for a room not scouted, says she walks in without scouting.
- **Barricade** becomes the door's second, smaller action: it appears beside the door's control only while the door is hovered or focused, and as a second button on the card on touch.
- Rubble, a wall and a standing barricade keep their own action on the opening (clear, knock through, remove), since nobody can walk through them.
- "Some barricade buttons don't sit in the right position": every opening's control sits centred on its opening, for doors and for ladders up and down, at every zoom. Add a check that measures it.

## 2. Quiet until wanted

"The action buttons are too noisy. They're everywhere and stand out too much. Make them smaller and pop up on hover."

- At rest an action is a **small, low-contrast marker** on its thing: about half today's size, no ring glow, no label, no time.
- Hovering or focusing the thing or its marker **pops it up** to full size with its time, and opens the card as today.
- On touch the first tap pops it up with its card and the second commits, as today. Keys 1 to 9 still work, and the numbers show on the small markers once a key has been used.

## 3. Timers

"Remove all timers for completed actions; show the timer for an uncompleted action only on hover or when active and available." "For unavailable actions, make them smaller and more clearly unavailable (don't show the timer)." "All timers count down as you move through a room."

- A time is shown in two cases only: on the popped-up marker of an available action, and as the countdown of the one job that is running.
- A finished action shows no time. Where nothing is left to do on a thing (all containers opened, for instance), it has no marker at all.
- An unavailable action is smaller still than an available marker and visibly struck out or hollow, with no time anywhere. Its card still gives the reason.
- **Defect:** during a walk every label counts down. Only the running job's label may change.

## 4. Loot lies in the room, as itself

"Items now drop between the levels and under other buttons or labels. Also let the items themselves drop, not within a container."

- Loose loot is drawn as the item's own picture standing on the room's floor line, with no box or frame round it. It never sits in the gap between storeys or outside its room.
- Loot, enemy plates, Mara and action markers do not cover one another. When space is short the marker moves, not the thing. The counted pile for overflow stays.

## 5. A room is revealed when the door opens

"The room should be revealed the second the character opens the door."

- The moment Mara starts a crossing into a room she has not been in, that room is read as it is today on arrival: colour, containers, loot and its occupants with their plates. This is a change in `src/sim` (the read moves from the end of the crossing to its start) and nothing else moves with it: the crossing is still committed, the fight still starts on arrival, and an entry that was blind when the door opened still counts as blind everywhere (the `enter` event, the statistics, and the viewers table to come).

## Checks

- Tests: the action-points function gives go on an open door with barricade as its secondary; a finished search gives no point; an unavailable point carries no time. The read at the start of a crossing: contents known at t=0 of the crossing, `blind` still true on arrival, fight not started early, replay exact.
- `npm run bot 30`: every summary line identical before and after. If item 5 changes one, say which and why; do not adjust anything to hide it.
- `npm run shot`, all suites, PNGs read. New or updated: a junction room at rest (quiet markers only); the same with one marker popped up; a door hovered showing go and the small barricade; an unavailable marker beside an available one; a walk in progress with one countdown; a finished room with no markers; loot of three kinds on the floor as itself, with a marker and an enemy plate in the same room and nothing covered; the moment a door opens on an occupied room, before arrival; a ladder's control centred on the ladder; phone width with a door card showing both buttons. Zero console errors, clock 1.00×.

## Deliver

Push to `stage/p0.8-actions`, add a "Fix round 2" part to the Built section of the branch's NOTE.md, and report. Do not merge, and do not edit STATUS or DECISIONS; list anything you had to choose under "Assumed".

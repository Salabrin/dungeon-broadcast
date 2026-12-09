# P1.0 fix round 1: play notes on actions, timers and knock-outs

For the builder of P1.0, on the same branch (`stage/p1.0-viewers`). Source: Gilad's notes after playing `b5a470c` on 2026-12-09, quoted in each item; the planner's reading follows each quote and its choices are under "Assumed" in [DECISIONS](../../DECISIONS.md). Most of these touch the action markers of P0.8, which this branch carries. Three other notes (loot that pops, showing exhaustion, the viewer popout) are being mocked first and are not in this round; enemies that chase are a stage of their own.

## 1. Markers stay put, behind the figures

"The UI buttons move to make room for the character, that shouldn't happen; buttons need to be fixed and behind the character." "Some of the indicators/buttons for actions don't sit in the right spots, let's do a pass."

- A marker has one fixed place for its thing and never moves at run time. This replaces the rule of P0.8 fix round 2 that markers give way. Mara and enemies are drawn in front of markers.
- The pass: search sits on the room's container cluster (or its marked patch in a bare room); camp on the middle of the floor; a door or ladder marker on the centre of its opening; a wall or rubble marker on that side of the room, inside the room's outline, never out in the dark. Add each to the measured check that doors and ladders already have.

## 2. One job on screen at a time

"Performing an action should make all other indicators disappear until the end of the active action."

- While any job runs (a walk included), every other marker is hidden, not dimmed. The running job's marker with its × stays. They return when Mara is idle again.

## 3. Fewer timers

"Don't need the movement timers." "We have a duplication of timers; we don't need the one on the player now that we have individual ones."

- Walking shows no time anywhere: no seconds under a go or go-through marker, popped up or not, and no countdown while she walks. During a walk the destination shows only the stop ×. The card keeps stamina and the trip, without the seconds.
- Remove the job progress bar drawn over Mara. Her health and stamina bars stay.

## 4. Searching

"When performing a search, instead of moving the search timer over each searched item keep it in a single spot and do a bit of a shake animation on the item currently being searched."

- The search marker and its countdown stay where the search was started for the whole search. The container being opened shakes until it opens.

## 5. Picking up

"When collecting gear, let's animate it a->b flying into the pack."

- A collected item flies in an arc from where it lay to the Pack button, in about 400 ms, and the button answers with a small pulse. View only: the item is in the pack the moment the rules say so. With reduced motion set, it fades instead.

## 6. The dead stay dead

"An enemy that was killed shouldn't respawn when the player dies (this usually happens when there's a group of 2 and 1 dies)."

- Today a knock-out restores every enemy in the room, the dead included; a retreat already restores only the living. Change the knock-out to match: the living recover fully, the dead stay dead. Experience and loot for a kill are paid once, at the kill, as now. This is the only change in `src/sim`.

## Checks

- Tests: knock-out with one of two enemies dead leaves one enemy at full health and pays nothing twice; a later win there clears the room and pays the viewers' win once. The action-points function gives no time for go and go-through and hides every other point while a job runs.
- `npm run bot 30`: report every line before and after. Item 6 may move the figures (knock-outs, minutes, viewers); say which and by how much, and do not adjust anything to hide it.
- `npm run shot`, all suites, PNGs read. New or updated: a room with every marker kind in its fixed place with Mara standing over one; a walk in progress with nothing but the ×; a search mid-way with its marker unmoved and a container shaking; Mara with two bars only; a pickup caught mid-flight; phone width. Measured positions for every marker kind. Zero console errors, clock 1.00×.

## Deliver

Push to `stage/p1.0-viewers`, add a "Fix round 1" part to the Built section of the branch's NOTE.md, and report. Do not merge, and do not edit STATUS or DECISIONS; list anything you had to choose under "Assumed".

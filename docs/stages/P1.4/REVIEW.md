# P1.4 review (planner)

Reviewed 2026-12-09 at `a332081` (branch `stage/p1.4-on-the-floor`, cut from main `27acdbd`). Footer stamp of the published build: `a332081 (2026-12-09 20:44 UTC)`.

## What was checked, and how

- Fresh worktree, `npm run build` clean.
- `npm test`: 183 of 183.
- `npm run bot 30`: every line identical to the accepted run. `git diff 27acdbd..a332081 -- src/sim` is empty, so no rule or number moved.
- `npm run shot` in this container (software rendering): all six suites pass with no browser errors, 189 pictures. The 13 new ones were read one by one.
- Code read: new `src/ui/floorArt.ts`, `exhaustion.ts`, changes in `viewers.ts`, `FloorScene.ts`, `strings.ts`. Display only; nothing awards or decides.

## Against the brief

1. Loot bursts and lands: yes. A pouch caught mid-arc, then at rest; a real click collected it in flight. Reduced motion fades instead.
2. Loot at rest reads: yes. Filled pictures in their own colours; the brown belt on the wooden bench keeps a dark edge and a brass buckle (his play note).
3. Beam for Rare and up: yes, blue and gold columns to the ceiling; Common has a halo only.
4. Crate one and a half times loot: yes, measured 1.50.
5. Exhausted: the badge over her head and beside her name, with the line that says what it costs and how to end it. The stoop and the sweat are there but slight.
6. Viewer card: opens on a tap, floats over the map, the map's measured position changes by 0 px on desktop and phone (his play note). Dots on the graph give their reason. Outside tap and Escape close it.

## Findings (none blocks play)

1. **With the card open, the gift bar and the surge slide down onto the room.** This is what the brief asked for ("move with it when it opens"), and on a desktop it costs a corner of the map. On a phone the card plus an active surge cover most of the room until it is closed. Cheapest change if it bothers him: hide the two bars while the card is open.
2. **The stoop reads less than the badge.** At the normal zoom the pose and the sweat drops are easy to miss; the badge carries it. Fine for stand-in art.
3. **Loot at her feet is drawn over Mara.** A helmet lying where she stands covers her legs.
4. **The loot hover card covers the beams and the neighbours.** Unchanged from before; P1.5 cuts the hover to a name.
5. At the far zoom the buckle is a few pixels (builder's note). The beam and the shadow still mark the spot.

## Verdict

Accepted by Gilad on 2026-12-10 ("Approved"), as built at `a332081`. Carried, none blocking: findings 1 to 3.

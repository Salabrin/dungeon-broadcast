# P1.20: What she sees (sight on the proving floor)

For a NEW builder conversation. Branch `stage/p1.20-sight`, cut from `main`. P0 to P1.19, UI.1 and UI.2 are on main.

## Fun question

When Mara sees by a cone and only what she has seen is on the map, does exploring the proving floor feel like finding out, one door at a time, and does the way she faces matter?

## His words

- 2026-12-28, after the old floor ([PLAY-1](../P1.18/PLAY-1.md)): "Line of sight is binary instead of following a physical cone (how it'd typically be done in this kind of game, right?). That is, you can't see a part of the room, once you see it you see the entire thing."
- His pick on the sight card: "Cone plus a short reach". She sees the way she faces and a few steps all round, stopped by walls, floors and shut doors; things can come up behind her ([DECISIONS](../../DECISIONS.md), [in full](../../history/DECISIONS-2026-12-28-r.md)).
- 2026-12-28, during P1.19 ([PLAY-1](../P1.19/PLAY-1.md)): "Opening a door still reveals an entire room instead of only what's in the cone of vision, opening a door shouldn't immediatly reveal the entire room (even if it's in the fog of war), only things that the player has seen should be added to the map." And: "everything is vision dependent, if you can't see it you can't roll for it."
- On P1.19 after playing: "Seems OK for now, we can keep going".

## Today, checked against the code on main at `5234ac4`

- The proving floor has no sight at all. `painter` in `src/view/proving.ts` draws every space, wall, way, thing and enemy on every frame.
- A body has `face`, +1 or -1, set in `move()` when its x changes (`src/sim/proving.ts`). Nothing records looking up or down.
- A press goes through `nearest()` (`src/sim/provingPaths.ts`), which snaps to any line of the floor, then `issue()`, which routes over every line. `issue()` goes round every enemy standing or walking (`route(s.hero,order.to,s.enemies)`), and falls back to the straight way if no clear one exists. With a file walking in her way that sends her 100 steps round instead of 34 ([review](../P1.19/REVIEW.md), finding 1).
- Walls and floors are `solids` in `src/sim/provingFloor.ts`, cut by doorways 2.2 high and hatches 1.1 wide. Platforms, bridges and ledges are lines with no thickness and no solid. All 18 doorways are open, and a doorway is a `door` line 0.6 long. The eight things on the floor are a fixed list, not state.
- `RULES.doorTime` (0.75 s) is the old floor's time to open a door. The proving window (`src/dev/proving.ts`) names the area under the pointer and labels areas when the whole floor is shown. Its button is in the test strip that backquote opens.
- Planner's probe of this stage's rules on this floor (not in the repository): with the numbers below, every door shut (and the same with the four doors on rounds open), and a player who always presses the farthest place she knows on the way, the P1.19 walker's tour, with the enemies taken off the floor, takes 36 presses and 158 s (9 orders and 157 s today) and ends knowing 59% of the walkable floor. One trap: standing on the gallery she could not see down the ladder to the far ledge, because the plank she stands on blocks the view. Scope 2 has the rule that removes it.

## Scope

1. **Where she looks.** She looks the way she last moved: left, right, up or down (stairs count as left or right). Standing still keeps it. Her eye is at four fifths of her height.
2. **What she sees**, worked out in `src/sim` on every tick, by straight lines from her eye:
   - everything within `reach` (3 steps) all round, and everything within `range` (14 steps) inside a cone of `half` (60 degrees) each side of where she looks;
   - stopped by walls, floors, shut doors, and by platforms, bridges and ledges as if they were thin floors. Stairs, ladders, open doorways and hatch holes do not stop it. Where a ladder meets a platform, bridge or ledge, sight passes through a gap one hatch wide. Which kinds of line stop sight is one table beside the three numbers, so a kind can be reversed without touching the sight code.
   - The three numbers live in `src/sim/rules.ts` and are part of the run's state, so three fields in the proving window can change them while he plays. Desk tool only.
3. **What she knows.** The run remembers every patch she has seen, in patches no coarser than half a step. It is state: it replays from the seed and the orders.
4. **Doors.** Every doorway gets a door. A door that a walking group's round passes through starts open (his earlier pick for patrols: "Their own route starts open"; 4 of the 18 on this floor); the other 14 start shut. A shut door stops sight and bodies. Pressing a door she knows walks her to it and opens it in `RULES.doorTime`; it stays open. Only Mara opens doors in this stage. Hatches stay open holes.
5. **Orders keep to what she knows.** A press on a place she knows sends her there by ways she knows. A press anywhere else sends her to the place she knows nearest the pointer, and she stops there. She never walks a way she has not seen, and `nearest()` no longer tells the player where unseen floors are.
6. **Bodies in her way.** When a route is chosen, only enemies she sees and that stand (not groups on a round, not fliers) are gone round. She walks toward a walking one and stops at it as today.
7. **The picture** has three states. In sight now: drawn as today. Seen before and not in sight: its walls, surfaces, ways, doors as last seen and things lying there, dimmed. Never seen: dark, nothing drawn, no area name, no hover name. An enemy is drawn only while any corner or the middle of its box is in sight; no mark is left where one was last seen. No outline of the cone. Draw fog last in the frame.
8. **Desk switch.** F and a Fog button in the proving window lift the fog for the eye only, as on the old floor: orders still keep to what she knows.

## Out of scope

Enemies that see, notice or chase, and the rule that keeps two enemies off one spot: the next stage. Fights. The perception roll: there are no containers here yet, and when they come the roll counts only what she has seen. Light and dark, lamps. Enemies that open or break doors, by kind (his earlier rule; it returns with the chase). Doors that shut again, locks, peeking. A mark or a sound for an enemy out of sight. An order to look somewhere, or to explore by herself. The old floor's rules. New art.

## Working beside another stage

An art stage (ART.1) may change `src/view/proving.ts` at the same time: how a figure, a surface and a dressed area are drawn, plus one light layer called at the end of the frame. Keep this stage's drawing to fog, dimming and what is hidden, draw fog after that layer if it is there, and merge `main` before reporting.

## Checks

- Tests on the model: a point behind a wall, above a floor, behind a shut door and behind her beyond `reach` is not seen; the same point is seen once the door is open or she turns; a place under a plank is not seen from on top except down a ladder's gap; the doors on a round start open and the rest shut; the same seed and orders give the same knowledge; a press on an unseen place ends at a known one; no route uses an unseen way.
- The scripted ten-minute walk of P1.19 still holds on every tick, and adds: no order ever reached a place she had not seen.
- `tools/proving.ts` learns to walk in the dark: from a fresh start, pressing only what she knows, it reaches every area and the way out. Print the number of presses and seconds.
- The capture suite keeps P1.19's frame checks at 1× and 4×, and adds on the drawn frames: nothing unseen is drawn with the fog on; an enemy out of sight is not drawn; with the fog lifted everything is. Pictures for the planner: the start; at a shut door and just after opening it; inside the clan hall from its door; on the gallery looking down the ladder; the whole floor after the walk; the same with the fog lifted.
- Time: the ten-minute walk test stays inside the existing test timeout, and the 4× frame check still finds no still frame.
- The old game is untouched: `npm test`; `npm run bot 30` and `npm run floors` identical to runs made at the start of the branch; a build with `VITE_WORKBENCH=0` holds none of this; `npm run shot` with the same suites passing as at the start of the branch; no console error or warning.

## Assumed by the planner (say if any is wrong)

References and quotes for each are in the [sight research](../../reference/RESEARCH-2026-12-28-sight.md), written at his ask after this brief. Backed means a named game does it this way.

1. The numbers: a cone 120 degrees wide, 3 steps all round, 14 steps ahead. The shape is backed; the numbers are a guess at the narrow end of what other games use, and the three fields are there so he can find his own.
2. She looks where she last moved, with no order to look. Backed for left and right; up and down on a ladder is the planner's own. So going down a ladder she has never seen takes two presses: onto it, then on.
3. Planks stop sight like floors, so what is on a bridge is hidden from below until she is level with it. A guess: no reference found either way. One table entry reverses it.
4. A press in the dark stops at the nearest known place and does not carry on by itself. Backed (NetHack's travel command), and by the probe: carrying on, she wandered and took over half as long again.
5. No mark where an enemy was last seen; places and things stay as last seen. Backed (Mark of the Ninja, NetHack, StarCraft II); Crawl's grey ghost is the alternative.
6. Changed by the research: doors on a round start open and the rest shut, one press opens a door and it stays open, and only Mara opens doors here. Opening by walking in is backed; "all shut" and "every walking group opens doors" went against his earlier picks.
7. Walking bodies are not gone round; standing ones she sees are. Backed (0 A.D., Age of Empires).
8. The perception roll and enemy sight are not in this stage. An order of work, not a research question.

## Results

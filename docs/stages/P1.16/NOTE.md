# P1.16: Holes, and a pickaxe she aims herself

For the builder's EXISTING conversation. Branch `stage/p1.16-holes`, cut from `stage/p1.15-room-layouts` at `25fd39c`. P1.6 to P1.15 are built and reviewed, none accepted: do not merge anything.

## Fun question

Does breaking through where she chooses, and the choice between a risky drop and a paid way down, make the pickaxe a tool she plans with and not a key for marked doors? And is a hole she leaves behind a danger she has to think about?

## His words

- "For breaking through floors/ceiling, we should have a break through action and build action (if you want you can just drop through a hole but depending on distance it can do damage/daze)" (2026-12-09).
- "Allow me to break through the ceiling/floor at any spot, not a set spot" (2026-12-10).
- "rather than have highlighted spots we should have a hotkey/button for pickaxe that you can then select any spot with" (2026-12-10).
- On enemies and holes (2026-12-16): "height dependent. If a drop is too high and will do damage some enemies will avoid (and some enemies will always drop even if it kills them, like bloodthirsty monsters)". And for later, not this stage: "enemies that have some capacity to knock holes in walls floors and ceilings so lets also keep that in mind".
- His obstacle rules: always a viable path that needs no tool; specific gear for specific obstacles, or much slower without.

## Today, checked against the code at `25fd39c`

- Two rooms have at most one way between them (`Edge`); its place is fixed by the rooms (`edgeStep` in `src/sim/geometry.ts`).
- A wall with a room behind it and no way through (`solidWall` in `src/sim/obstacles.ts`) is knocked through with a pickaxe: one use of three, 20 seconds, 30 stamina (`RULES.pickWall`), loud (`hearExcavation`). `finishEdge` makes it a doorway, stairs or a ladder at once, by how the rooms sit. Never into the gate hall. A sealed room only through its cracked wall, once found.
- The map marks every such wall of a room she knows, also toward a room she has never seen (`FloorScene.ts`, the loop over `way(a,b)`).
- Counted on seeds 1 to 200, a floor has 14.0 breakable pairs of rooms: 9.2 side by side, 4.8 one above the other. Those 4.8 overlap by 8 to 24 steps. The room below is half a storey high on 0.8 of them, one storey on 2.3, a storey and a half on 1.0, two storeys on 0.8.
- On the 30 test floors the tool player breaks 36 floors or ceilings (23 downward, 13 upward), 33 of them with more than two crates in hand; the builder player 39 (17 downward, 22 upward), never with a crate to spare.

## Part one: the rules (`src/sim`, tests, the automated players), to a gate

1. **A way remembers its step.** A way made by breaking a floor or ceiling carries the step it was broken at, in each room. Ways that exist today keep their place. The save version moves.
2. **Any spot.** Where one room lies over another with no way between them, she may break the floor at any step of the overlap that is free in both rooms (no container, camp, lying thing or foot of another way). The order names the step. Still one way between two rooms.
3. **A bare hole.** Breaking a floor leaves a hole, not a ladder. Cost and noise as a wall today.
4. **From below.** A ceiling can be broken only from a room one storey high or less. It leaves the same bare hole, overhead.
5. **Dropping.** A drop is an order on the hole, from above only. She lands on the step below. By the height of the room below: half a storey, no harm; one storey, 5 health; a storey and a half, 10 health and dazed 2 seconds; two storeys or more, 15 health and dazed 4 seconds. Dazed, she cannot act or strike, and can be struck. A fall alone never knocks her out: it leaves 1 health. Landing is entering: sight, noticing and a blind entry work as for a doorway. A walk never routes through a bare hole by itself.
6. **Building a way.** An order on a bare hole, from above or below: one supply crate and 8 seconds (`barricadeCost`, `barricadeTime`). It becomes a ladder for good, with no hatch, a way like any other for her and for enemies.
7. **Enemies and a bare hole.** A group that is coming for Mara (it has noticed her, is chasing, or hunts a noise) may drop through a bare hole when that is its shortest way to her. Falls hurt enemies by the table of rule 5, and daze them the same. Each enemy has two new values on its sheet:
   - **At a drop that would hurt it**: "Avoids it" or "Drops anyway". An enemy that avoids it still takes a drop that does no harm.
   - **Falls do not hurt it**: off or on.
   First values: hound and rat drop anyway; the bat is not hurt by falls; all others avoid. An enemy that a fall brings to 0 health is dead: experience, its carried find and the room's clearing as if she had beaten it, and the find lies where it landed. A group goes down together or not at all: if any member would avoid it, the group does not drop. Patrols on their rounds and groups going home never use a bare hole. Nothing climbs a bare hole.
8. **Side walls, sealed rooms and the gate hall as today.** A wall between rooms side by side still becomes the doorway, stairs or wall ladder that fits, at once.
9. **Who breaks is a value, not an assumption.** Write the breaking of a wall or floor so that it takes who does it; nothing but Mara breaks in this stage. (He wants enemies that break later.)
10. **The automated players.** The tool player breaks a floor or ceiling only with more than two crates in hand, and builds the way at once. The builder player breaks whatever it can as today, builds the way when it has a crate, and otherwise leaves the hole. No automated player drops. Nothing else in them changes.

### The planner's trial (a stand-in on `25fd39c`)

The stand-in charges a crate for a broken floor or leaves a hole nobody uses, refuses high ceilings, and gives the tool player rule 10. It has no drops and no enemies in holes.

| | Today | Stand-in |
|---|---|---|
| Careful, hands, bold | 30 of 30 | unchanged, line for line |
| Tool | 30 of 30, 13.6 min, 1 knock-out | 30 of 30, 14.0 min, 1 |
| Builder | 30 of 30, 26.9 min, 10 knock-outs | 30 of 30, 27.7 min, 6 |
| `npm test` | 525 of 525 | 525 of 525 |

33 of 180 floor lines change, all the tool player's and the builder's. What the stand-in cannot show is rule 7: the builder player breaks 1.3 floors or ceilings a floor, most of them with no crate in hand, so it leaves bare holes on most floors, and hounds and rats may come down them.

### Gate for part one

`npm test` whole with no failure; careful, hands, tool, builder and bold 30 of 30 inside today's limits. If a floor is lost, stop and report with the seed, a trace of the rooms and what knocked her out, and whether an enemy came through a hole. Never change a limit or skip a seed. If it holds, go on.

## Part two: the game

11. **Pickaxe mode.** A button "Pickaxe [P]" in the top bar beside Pack and Camp, and the key P, present only while she carries a pickaxe with uses left. In the mode every stretch she could break, in rooms she knows, shows faintly: walls as a band, floors and ceilings along the whole overlap. The stretch under the pointer brightens and is named; on a floor or ceiling a mark follows the pointer step by step and skips steps that are not free. A press sends her there to break it. Escape, the button again, or any order leaves the mode. Outside the mode no breakable wall is marked. A found cracked wall keeps its crack.
12. **The hole.** Drawn in the floor above and the ceiling below, at its step. Pressing it from above offers "Drop" and "Build a way down"; from below, "Build a way up"; the same way a door offers its choices. A reason she cannot (no crate) shows as for other things. No costs on the map.
13. **The fall.** She drops in a short fall; a daze shows over her head until it ends. Enemies the same. The log says what the fall cost.
14. **The blows** on a floor or ceiling are shown as on a wall today, ending in one burst.
15. **Words** in `src/ui/strings.ts`, quiet and plain.

## Part three: the workbench

16. The enemy sheet gets the two values of rule 7, as a choice and a tick. The fall table and the daze times live in `src/sim/rules.ts`. Old stores load with the first values.

## Out of scope

Enemies that break walls. Rope or any new item. Holes in outer walls. More than one way between two rooms. Climbing a bare hole. Breaking by hand. The three small findings of the [P1.15 review](../P1.15/REVIEW.md) (a later round).

## Checks

- Tests for each rule: a step that is not free is refused; the fall table at each height, the daze, never a knock-out; a blind entry by drop; building from above and from below; a high ceiling refused; a hound drops a storey and a half after her and is hurt; a level-1 rat dies of a two-storey drop and she gets its experience and its find; a squatter goes round; a bat drops unhurt; a patrol passes a hole; a save and reload with a hole and with a built way.
- `npm run bot 30` before and after part one, against the trial table. `npm run floors`: what is generated does not change.
- A capture suite `p116-holes`: the mode on and off, aiming a floor at three steps, the hole, a drop with a daze, a built way, an enemy landing, at 1440 by 900 and on a phone width.
- A build with `VITE_WORKBENCH=0`; the whole `npm run shot`.

## Assumed by the planner (say if any is wrong)

1. Enemies use a bare hole only when they are coming for her; patrols never.
2. Which enemies drop anyway (hound, rat) and that the bat is not hurt.
3. A group drops together or not at all.
4. An enemy killed by a fall counts as beaten by her.
5. The fall numbers, and that a fall never knocks her out.
6. A way costs one crate and 8 seconds, from either side.
7. A ceiling only from a room one storey high or less.
8. A drop is always an order; she never walks into a hole.
9. Side walls and sealed rooms as today; one way between two rooms.
10. The breakable stretches show only in the mode, also toward rooms she has not seen, as the marks do today.
11. The key P.
12. No automated player drops.

## Results

(The builder writes here.)

## Deliver

One report: what changed, what was checked and how, the numbers against the trial table, what is not done, what is known to be wrong, the assumptions made. Push the branch. No merge, no pull request.

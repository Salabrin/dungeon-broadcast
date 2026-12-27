# P1.16: Holes, and a pickaxe she aims herself

For the builder's EXISTING conversation. Branch `stage/p1.16-holes`, cut from `stage/p1.15-room-layouts` at `25fd39c`. P1.6 to P1.15 are built and reviewed, none accepted: do not merge anything.

## Corrected 2026-12-16, 11:49 AM: his three notes

They replace what the first brief said. If you started from the first brief, these are the only things that moved:

1. **Falls are harder** (rule 5, items 12 and 13). A fall costs a share of full health, stuns from a storey and a half, and can knock her out. "Dazed" is now "stunned" everywhere.
2. **The bat flies** (rule 7, item 16). The sheet value "Falls do not hurt it" is gone; "Flies" takes its place and means more: holes both ways, no harm from falls, and no helplessness on a ladder.
3. **Enemies use a bare hole at all times** (rule 7), on a patrol's round, roaming and going home too, not only when coming for her.

The trial, the gate note, the checks, the out-of-scope list and the assumptions follow these three.

## Fun question

Does breaking through where she chooses, and the choice between a risky drop and a paid way down, make the pickaxe a tool she plans with and not a key for marked doors? And is a hole she leaves behind a danger she has to think about?

## His words

- "For breaking through floors/ceiling, we should have a break through action and build action (if you want you can just drop through a hole but depending on distance it can do damage/daze)" (2026-12-09).
- "Allow me to break through the ceiling/floor at any spot, not a set spot" (2026-12-10).
- "rather than have highlighted spots we should have a hotkey/button for pickaxe that you can then select any spot with" (2026-12-10).
- On enemies and holes (2026-12-16): "height dependent. If a drop is too high and will do damage some enemies will avoid (and some enemies will always drop even if it kills them, like bloodthirsty monsters)". And for later, not this stage: "enemies that have some capacity to knock holes in walls floors and ceilings so lets also keep that in mind".
- On the first brief (2026-12-16, 11:49 AM): "A very high fall should cost more damage than that, I think we should also introduce a stun over a certain height, and a high fall should definetly be capable of killing the character". "Bats should be considered "flying" and as such be able to fully utilize verticality, we'll probably also have unique items that will allow the player character to fly at some point". "Enemies can use holes during patrols as well, I don't see a reason they shouldn't".
- His obstacle rules: always a viable path that needs no tool; specific gear for specific obstacles, or much slower without.

## Today, checked against the code at `25fd39c`

- Two rooms have at most one way between them (`Edge`); its place is fixed by the rooms (`edgeStep` in `src/sim/geometry.ts`).
- A wall with a room behind it and no way through (`solidWall` in `src/sim/obstacles.ts`) is knocked through with a pickaxe: one use of three, 20 seconds, 30 stamina (`RULES.pickWall`), loud (`hearExcavation`). `finishEdge` makes it a doorway, stairs or a ladder at once, by how the rooms sit. Never into the gate hall. A sealed room only through its cracked wall, once found.
- The map marks every such wall of a room she knows, also toward a room she has never seen (`FloorScene.ts`, the loop over `way(a,b)`).
- Counted on seeds 1 to 200, a floor has 14.0 breakable pairs of rooms: 9.2 side by side, 4.8 one above the other. Those 4.8 overlap by 8 to 24 steps. The room below is half a storey high on 0.8 of them, one storey on 2.3, a storey and a half on 1.0, two storeys on 0.8.
- Counted on the same 200 floors, the room below a breakable floor is never higher than two storeys (half a storey on 164 pairs, one on 453, a storey and a half on 196, two on 152). Higher rooms exist (shafts), but no breakable floor lies over one today.
- Her full health is 30 + 8 for each level: 38 at level 1, 70 at level 5.
- How enemies pick a way today (`src/sim/living.ts`, `src/sim/fill.ts`): a patrol walks a round of two to four rooms drawn when the floor is made (`run`), back and forth; a hunting kind at peace picks a neighbouring room at random (`depart`); a group chasing, hunting a noise, searching or going home takes the shortest way (`pathTo`). A group on a ladder cannot strike (`onLadder` in `src/sim/game.ts`).
- The bat is the commonest enemy: on 92.5% of floors, 3.35 a floor, always on patrol.
- On the 30 test floors the tool player breaks 36 floors or ceilings (23 downward, 13 upward), 33 of them with more than two crates in hand; the builder player 39 (17 downward, 22 upward), never with a crate to spare.

## Part one: the rules (`src/sim`, tests, the automated players), to a gate

1. **A way remembers its step.** A way made by breaking a floor or ceiling carries the step it was broken at, in each room. Ways that exist today keep their place. The save version moves.
2. **Any spot.** Where one room lies over another with no way between them, she may break the floor at any step of the overlap that is free in both rooms (no container, camp, lying thing or foot of another way). The order names the step. Still one way between two rooms.
3. **A bare hole.** Breaking a floor leaves a hole, not a ladder. Cost and noise as a wall today.
4. **From below.** A ceiling can be broken only from a room one storey high or less. It leaves the same bare hole, overhead.
5. **Dropping and falling.** A drop is an order on the hole, from above only. She lands on the step below. A fall costs a share of the faller's full health, by the height of the room below. One table in `src/sim/rules.ts`, for her and for enemies:

   | The room below is | Health lost | Stunned |
   |---|---|---|
   | half a storey high | none | no |
   | one storey | a tenth | no |
   | a storey and a half | three tenths | 2 seconds |
   | two storeys | six tenths | 4 seconds |
   | two and a half storeys or more | all of it | |

   Rounded to a whole number, at least 1 where the table takes anything: at level 1 she loses 4, 11 or 23 of 38. Stunned, she cannot act or strike, and can be struck. A fall that takes her to 0 knocks her out exactly as a lost fight does: the same waking, the same counts. Landing is entering: sight, noticing and a blind entry work as for a doorway. A walk never routes through a bare hole by itself. The last row cannot happen on today's floors; it is there for higher rooms and is tested on the table itself.
6. **Building a way.** An order on a bare hole, from above or below: one supply crate and 8 seconds (`barricadeCost`, `barricadeTime`). It becomes a ladder for good, with no hatch, a way like any other for her and for enemies.
7. **Enemies and a bare hole.** A bare hole is a way for enemies at all times: on a patrol's round, roaming, going home, searching, chasing and hunting a noise. Falls hurt and stun them by the table of rule 5. Two values on each enemy's sheet say how it takes a hole:
   - **Flies**: off or on. A flyer passes a bare hole downward and upward, is never hurt or stunned by a fall, and is not climbing when it is on a ladder or in a shaft: it strikes from there, where a group on a ladder cannot strike today. Write falling, passing a hole and climbing so that each asks whether the one moving flies; he expects items that let Mara fly later. Only enemies fly in this stage.
   - **At a drop that would hurt it**: "Avoids it" or "Drops anyway". This value speaks only while the group is coming for Mara (it has noticed her, is chasing, or hunts a noise). At peace no enemy takes a drop that would hurt it.

   First values: the bat flies; hound and rat drop anyway; all others avoid.

   So an enemy that does not fly goes down a hole whenever the drop does it no harm, and down a harmful one only when it is coming for her and its sheet says "Drops anyway". Nothing but a flyer goes up a bare hole. A group moves together: it takes a hole only if every member would, and goes up only if every member flies. In the three places enemies pick a way:
   - **Shortest way** (chasing, hunting a noise, searching, going home): a hole the group takes counts as a way, in the direction it can take it.
   - **Roaming** (a hunting kind at peace): the room beyond a hole it takes is one of the neighbours it picks from.
   - **A patrol's round**: the round drawn when the floor was made does not change. Each time a patrol comes to a room of its round that has a bare hole it takes, into a room not on its round, it goes through first and then comes back to its round, a flyer through the hole, another kind by the ordinary ways to the nearest room of its round, and goes on. It does not go through into a room that holds another group or her camp, a sealed room, the gate hall or the room she started in.

   An enemy that a fall brings to 0 health is dead: experience, its carried find and the room's clearing as if she had beaten it, and the find lies where it landed. By the rule above that can only happen to a group coming for her.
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

33 of 180 floor lines change, all the tool player's and the builder's.

A second trial, alone on `25fd39c`, for the one part of flying that touches floors as they are today: a group of bats strikes from a ladder.

| | Today | Bats strike from a ladder |
|---|---|---|
| Careful | 30 of 30, 12.7 min, 1 knock-out | 30 of 30, 12.7 min, 1 |
| Hands | 30 of 30, 11.8 min, 3 | 30 of 30, 11.8 min, 3 |
| Tool | 30 of 30, 13.6 min, 1 | 30 of 30, 13.5 min, 1 |
| Builder | 30 of 30, 26.9 min, 10 | 30 of 30, 27.3 min, 7 |
| Bold | 30 of 30, 9.1 min, 7 | 30 of 30, 9.3 min, 11 |
| `npm test` | 525 of 525 | 525 of 525 (no test has a bat on a ladder) |

68 of 180 floor lines change, across every player.

What neither trial can show is enemies in holes. The builder player breaks 1.3 floors or ceilings a floor, most of them with no crate in hand, so it leaves bare holes on most floors. Bats will pass them both ways on their rounds, and hounds and rats may come down them after her.

### Gate for part one

`npm test` whole with no failure; careful, hands, tool, builder and bold 30 of 30 inside today's limits. If a floor is lost, stop and report with the seed, a trace of the rooms and what knocked her out, and whether an enemy came through a hole or struck from a ladder. Never change a limit or skip a seed. If it holds, go on.

## Part two: the game

11. **Pickaxe mode.** A button "Pickaxe [P]" in the top bar beside Pack and Camp, and the key P, present only while she carries a pickaxe with uses left. In the mode every stretch she could break, in rooms she knows, shows faintly: walls as a band, floors and ceilings along the whole overlap. The stretch under the pointer brightens and is named; on a floor or ceiling a mark follows the pointer step by step and skips steps that are not free. A press sends her there to break it. Escape, the button again, or any order leaves the mode. Outside the mode no breakable wall is marked. A found cracked wall keeps its crack.
12. **The hole.** Drawn in the floor above and the ceiling below, at its step. Pressing it from above offers "Drop" and "Build a way down"; from below, "Build a way up"; the same way a door offers its choices. The Drop choice names the fall in a word or two: a short drop, a hard fall, or a fall that would knock her out as she stands now. A reason she cannot (no crate) shows as for other things. No costs on the map.
13. **The fall.** She drops in a short fall; a stun shows over her head until it ends. Enemies the same. A flyer rises or sinks through a hole with no fall and no stun. The log says what the fall cost, and a knock-out by a fall says so.
14. **The blows** on a floor or ceiling are shown as on a wall today, ending in one burst.
15. **Words** in `src/ui/strings.ts`, quiet and plain.

## Part three: the workbench

16. The enemy sheet gets the two values of rule 7, a tick "Flies" and the choice "At a drop that would hurt it" (the choice is greyed for a flyer). The fall table and the stun times live in `src/sim/rules.ts`. Old stores load with the first values.

## Out of scope

Enemies that break walls. Flight for Mara. A flyer out of reach over her head inside a room (that belongs to fights by reach). Redrawing a patrol's round. Rope or any new item. Holes in outer walls. More than one way between two rooms. Climbing a bare hole. Breaking by hand. The three small findings of the [P1.15 review](../P1.15/REVIEW.md) (a later round).

## Checks

- Tests for each rule: a step that is not free is refused; the fall table at each height at level 1 and level 5, and its last row on the table itself; the stun; a two-storey fall at half health knocks her out as a lost fight does; a blind entry by drop; building from above and from below; a high ceiling refused; a hound drops a storey and a half after her and is hurt and stunned; a hurt rat coming for her dies of a two-storey drop and she gets its experience and its find; the same rat at peace does not take that drop; a squatter goes round; a bat passes a hole downward and upward, unhurt, while chasing; a bat patrol makes the side trip through a hole on its round and comes back; a rat patrol takes a drop that does no harm and walks back to its round; a roaming imp takes a drop that does no harm; a group of a bat and a rat does not go up; bats on a ladder strike and rats on a ladder do not; a save and reload with a hole and with a built way.
- `npm run bot 30` before and after part one, against the trial table. `npm run floors`: what is generated does not change.
- A capture suite `p116-holes`: the mode on and off, aiming a floor at three steps, the hole with its choices, a drop with a stun, a built way, an enemy landing, a bat coming up through a hole, at 1440 by 900 and on a phone width.
- A build with `VITE_WORKBENCH=0`; the whole `npm run shot`.

## Assumed by the planner (say if any is wrong)

1. "Killing the character" is read as the knock-out the game has: a fall to 0 health knocks her out as a lost fight does.
2. A fall costs a share of full health, not a fixed number, so that it stays dangerous as she grows: a tenth, three tenths, six tenths, all of it, by height. The same table for enemies.
3. The stun starts at a storey and a half (2 seconds) and is 4 seconds at two storeys.
4. On today's floors the highest drop is two storeys, so a fall knocks her out only at six tenths of her health or less. The row that takes everything waits for higher rooms.
5. The Drop choice names the fall, and says when it would knock her out.
6. Flying, in this stage, is three things: bare holes both ways, no harm from falls, striking from a ladder or shaft. The third departs from his earlier "nobody strikes from a ladder" (2026-12-12), for flyers only. A flyer out of reach over her head waits for fights by reach.
7. "Drops anyway" speaks only when the enemy is coming for her. At peace no enemy takes a drop that would hurt it; otherwise patrolling rats would fall to their deaths and hand her experience for nothing.
8. A patrol's round is not redrawn: a hole is a side trip from the round, each time the patrol passes.
9. Only the bat flies; hound and rat drop anyway.
10. A group moves together or not at all.
11. An enemy killed by a fall counts as beaten by her.
12. A way costs one crate and 8 seconds, from either side.
13. A ceiling only from a room one storey high or less.
14. A drop is always an order; she never walks into a hole.
15. Side walls and sealed rooms as today; one way between two rooms.
16. The breakable stretches show only in the mode, also toward rooms she has not seen, as the marks do today.
17. The key P.
18. No automated player drops.

## Results

### Part one

Started from 25fd39c with the corrected brief from d80a97d. Save version 19 stores the two local landings, bare opening, work, flight, patrol detour and stun. Side ways and generated ladders keep their original geometry. The two old wall test setups now give a free step for a vertical order. All their assertions and the movement limits stand.

Each cell gives finishes, mean minutes and total knockouts on seeds 1–30. The last column compares complete floor lines with the starting commit. Rush includes the full 240 minutes on unfinished floors.

| Player | 25fd39c | Stand-in | Bat trial | Combined | Lines changed |
|---|---|---|---|---|---:|
| careful | 30/30 · 12.7 · 1 | same | 30/30 · 12.7 · 1 | 30/30 · 12.7 · 1 | 11 |
| hands | 30/30 · 11.8 · 3 | same | 30/30 · 11.8 · 3 | 30/30 · 11.8 · 3 | 15 |
| tool | 30/30 · 13.6 · 1 | 30/30 · 14.0 · 1 | 30/30 · 13.5 · 1 | 30/30 · 13.6 · 4 | 22 |
| builder | 30/30 · 26.9 · 10 | 30/30 · 27.7 · 6 | 30/30 · 27.3 · 7 | 30/30 · 27.2 · 5 | 25 |
| bold | 30/30 · 9.1 · 7 | same | 30/30 · 9.3 · 11 | 30/30 · 9.3 · 11 | 11 |
| rush | 8/30 · 178.0 · 4942 | — | — | 8/30 · 178.0 · 5087 | 8 |

Combined changed 92/180 lines. The separate trials changed 33 and 68. The generated census (npm run floors) was byte-identical, SHA-256 a15a93c7bfac20dc10e335c0b8834455a636b1847f4d99c4fb5b8107241c15e4.

The first whole run caught a 16-step crossing in one tick on seed 10 at 403 seconds, from room 10 to room 9. Enemies now travel one vertical step per tick until landing. It also caught a copied rat rejected by the text exchange. The two movement fields now round-trip in catalog text.

npm test passed 548/548 in 40 files, including 23 new hole tests. All five gate policies passed the original limits. A second pass through play with event and edge counts on all tool and builder seeds found 21 tool holes and 20 completed ladders. On seed 14 the tool player began its ladder from room 10 to 11 at 326 seconds. A fight interrupted it at 333. Builder made 34 holes and finished 13 ladders. Bats used holes 13 times on builder floors. Neither policy dropped. There were no grounded enemy falls on those runs, so the dedicated encounters matter.

### Game and editor

- d1db3bd passed the part-one gate. 1295c4b adds the button and P key, snap-to-free aiming, work and burst at the chosen step, visible holes, the two-sided menu, short fall, stun and log. The no-tool browser check now verifies that the button and unbroken stone targets stay hidden and the actual order is refused. Found cracks keep their own targets.
- bad0074 adds Flies and At a drop that would hurt it. The latter stays visible and disabled for flyers. Old sheets and their copies pick up the initial values. Editing, recovery, saved exchange and tuned play retain explicit overrides.
- A separate check on seeds 1–200 counted 2,795 breakable pairs, 965 vertical. Heights from half to two storeys gave 164, 453, 196 and 152, matching the brief. Checking every local step above gave 5,060 valid choices and 7,229 refusals, including ends and positions outside the overlap. All 348 high ceilings refused the reverse cut. With groups removed and a pickaxe supplied, the last free step on each of the 965 pairs completed and both landing coordinates agreed.
- An extra regression after the gate found that when another group knocked Mara out, a peaceful rat below a hole could forget its detour and never get back to its round. 4dbdd0c keeps the route for uninvolved patrols. Added coverage for that return, excluded side rooms, safe versus harmful routes home, reloading in midair, and lethal and unaffordable choices in the browser.
- a7555ab and c172913 fix and exercise a false pending change when returning Flies to off on an older record. 87bae73 keeps a hunch clear of the enemy stun on the same landing. Review build stamp `87bae73 (2026-12-16 11:06 UTC)`.

### Checks after the gate

- npm test passed 558/558 in 40 files, including 32 hole checks and 14 content-editor checks. The whole bot log after the patrol correction matched the passing gate byte for byte (all 180 floor lines). The census still matched 25fd39c. No limit or seed changed.
- Both production builds passed. With VITE_WORKBENCH=0 the built files contained none of the checked editor strings or styles.
- The complete npm run shot on bad0074 passed 26 suites, 947 PNGs. In isolated software Chrome, rechecked the content and hole suites on c172913 (69 and 32 PNGs) and the hole suite again after the last view fix on 87bae73 (32 PNGs). No application warnings or errors. The harness separately counted 104 SwiftShader ReadPixels driver messages on the full run, eight and four on the repeat runs.
- Inspected the map, wall and enemy-sheet captures and both sizes of the new sequence. On seed 6 with the pair 12–13 isolated, aimed at 5, 10 and 7. Cut at 7, checked the choices, dropped, lost 11 of 38, saw the stun and built from below. Also checked a lethal drop, no crate, the hound landing and bat rising. The new sizes are 1440×900 and 390×844.

### Assumed by the builder

- A cut uses an interior overlap step. The endpoints belong to the walls. Loose things occupy their actual steps once placed. A press between free steps snaps to the nearer one. When both sides are known the map prefers Mara’s room, then the nearer side by route.
- A free drop is short. Any damage is a hard fall unless it would knock her out at current health. Mara takes 0.4 seconds to drop. Enemies travel one vertical step per tick. A group finishes a crossing it already started, even if a ladder is finished underneath it.
- The players aim at the nearest free step. Building at once means issuing the order at the first opportunity. As with other work a fight can interrupt it, with no automatic second payment.
- Copies in old stores inherit the original kind’s movement from their source drawing. The editor keeps the harmful-drop setting when flight is switched on so turning it off restores the choice.

### Known wrong and remaining

No unresolved failing check. Rush still finishes 8/30 and times out on 22 floors. The tool player took four knockouts where both trials had one. No tuning. Chrome used software rendering at desktop and phone widths. Physical-phone and hardware play remain unverified. When both land on exactly the same step, Mara can partly hide the enemy sprite. The stun label and log stay visible. Director acceptance remains open. The hosted artifact was left unchanged. No enemy excavation, player flight, changes to reach, extra ways or P1.15 follow-ups.

## Deliver

One report: what changed, what was checked and how, the numbers against the trial table, what is not done, what is known to be wrong, the assumptions made. Push the branch. No merge, no pull request.

**Verdict (2026-12-28)**: accepted by Gilad with P1.6 to P1.18 together ("Accept and merge to main"), after playing the build at `ce090bb`; his six notes for what comes next are in [PLAY-1](../P1.18/PLAY-1.md).

# P0.5: Walls and rubble

Fun question: when the short way is under rubble, the pickaxe has three swings left and any wall might be a door, is "dig through or fight around" a choice Gilad stops to think about, and does putting up a barricade feel like shaping the floor?

Builder: Codex. Branch: `stage/p0.5-walls`, cut from `main`, which holds the accepted P0.4. Source: Gilad's note of 2026-12-08 (*"in some direction you have to dig or excavate to move through (similar to what we do now with the pickaxe) and I also want bigger rooms (maybe ... just knocking down walls or ceiling, and building walls or ceiling, instead of full room excavation)"*) and his pick of "walls and rubble first", both in [DECISIONS](../../DECISIONS.md). Every number and small rule below is the planner's, listed there under "Assumed", and lives in `rules.ts`.

Why this stage: four reviews in a row found that nothing makes a player skip a route (the careful automated player clears 30 of 31 rooms every time). This stage makes a route cost something to open.

## Three rules from Gilad (2026-12-08) that every item below must keep

1. **There is always a way forward that does not need a tool the player might not have.** From any state the gate can be reached without any tool. That way may be slower, and it may mean going back to rest first; both are fine. Nothing Mara builds or breaks can close it off.
2. **Each kind of obstacle asks for its own gear; for some, bare hands work but take much longer.** Obstacles are rows in a table in `content.ts`: the tool that opens it, whether hands work, and the time and stamina for each. This stage has two rows (rubble: hands or pickaxe; wall: pickaxe only) and one tool. A new obstacle or tool later must be a new row, not new code.
3. **A barricade under attack is shown clearly.** See item 3.

## Scope

**1. Rubble on the way.**
- About 3 doors or ladders a floor start under rubble. One closes the only way into a side pocket of at least 2 rooms. The others sit on the short side of a loop, so the way round is at least 3 rooms longer. Never on an edge of the entrance. Rubble may sit on the only way to the gate, at most once a floor, because hands always clear it; a wall, which needs a pickaxe, is never the only way anywhere the gate depends on.
- A rubbled edge is closed to routes, sight, hearing and enemies until cleared. It is drawn as rubble as soon as either room is seen, so the player knows there is a way.
- Mara clears it from either side. By hand: 40 seconds, 40 stamina. With a pickaxe: one use, 10 seconds, 20 stamina. The order names the edge and the method; with a pickaxe in the pack the player still chooses.
- Clearing is an activity like digging today: it can be interrupted by an arriving group, and an interrupted clear keeps no progress.
- Clearing by hand needs stamina like any other work. Too tired means resting first and coming back.
- The hover line on rubble shows both ways with their time, so the player sees what the tool saves. On a wall with no pickaxe it says a pickaxe is needed.

**2. Knocking through.**
- Every place where two rooms touch on the grid with no door or ladder between them is a wall. Mara can knock through a wall of the room she stands in: one pickaxe use, 20 seconds, 30 stamina. Side by side makes a doorway; above or below makes a hole with a ladder. From then on it is an ordinary door or ladder for everything, enemies included.
- She may knock through to a room she has never seen. That is exploring by digging and it is allowed; the room beyond is revealed like any room she can now see into.
- Not knockable: any wall of the gate, and any wall of a sealed room other than its cracked wall (which works as today). A wall hiding a secret passage is knockable like any other and the passage then counts as found.
- With a pickaxe in the pack, the walls she can knock through in her current room show a mark; hovering one gives cost and time, clicking it sends the order. The room panel offers the same orders as buttons.

**3. Barricades.**
- Mara can barricade a door or ladder of the room she stands in: 1 supply crate, 8 seconds. Not during a fight.
- A barricaded edge is closed to routes, sight and hearing. A patrol turns back at it. A hunter stops, breaks it in 20 seconds and comes through; the barricade is then gone and the log says so.
- Mara takes her own barricade down in 4 seconds and gets nothing back, from either side, always. Barricades are saved with the floor and drawn on the map.
- **Under attack.** While a hunter is breaking a barricade the rules say so (an event when it starts, the time left in the state). The barricade on the map shakes and shows a bar that empties over the 20 seconds. A warning line with the room's name stays at the top of the screen until the barricade breaks or the hunter leaves, wherever the camera is, and clicking it centres the map there. The log records the start and the break. Mara knows about it at any distance. It must be impossible to miss with the sound off, because there is no sound yet.

**4. The tool.** A basic pickaxe has 3 uses, up from 2. A pickaxe that spends its last use leaves the pack, and the log says it broke (from the P0.4 review).

**Below the cut line: build only if everything above is done and checked.**
- Noise. Starting to clear rubble or knock through is loud: any hunting group within 3 rooms heads for the room, as if it had seen her.
- The search button in a room with a draught says that Mara needs sharper senses, instead of offering the same search (from the P0.4 review).

## Out of scope

Removing a wall completely so two rooms become one bigger room, and generated halls and shafts: that is the next stage. Thick rock and better tools. Building walls where there is no doorway. Enemies that dig. Sound. The settlement and the audience.

## Checks

- Rules tests: a rubbled edge is unused by routes, sight, hearing and movers until cleared; both clearing methods cost what they say and only the pickaxe one spends a use; an interrupted clear keeps nothing; a knock-through makes the right kind of edge, spends one use, reveals the far room, and is refused for the gate, for sealed rooms, without a pickaxe and when too tired; knocking a wall that hides a passage finds the passage; a barricade spends one crate, turns a patrol, holds a hunter for the set time and then breaks; a used-up pickaxe leaves the pack; a barricade under attack reports its start and its time left, and stops reporting when it breaks or the hunter leaves; Mara can always remove a barricade; over 30 seeds every floor has its rubble where the rules say and is finishable by a player who never holds a pickaxe; over the same seeds an automated player that barricades every doorway it can afford and spends every pickaxe use on the first wall it meets still reaches the gate; replay is exact.
- `npm run bot 30` before and after, with two careful players: one that never uses a pickaxe (it clears by hand only the rubble it must), and one that clears rubble or knocks through when it saves at least 3 rooms or opens a pocket. Report for each: minutes, knock-outs, rooms cleared, rubble cleared by hand and by pickaxe, knock-throughs, barricades. The stage has done its job if the two lines differ in minutes or in rooms cleared; if they do not, say so plainly instead of tuning until they do.
- `npm run shot` with real hovers and clicks: rubble on a door and on a ladder; a clear in progress; knockable walls marked with the hover line; a new doorway and a new ladder hole; a knock-through into an unseen room; a barricade with a patrol turned back; a barricade under attack with its bar and the warning line, once with the camera on it and once with the camera elsewhere; the hover line on rubble with and without a pickaxe; the refusal at a wall without a pickaxe. Read the PNGs. Zero console errors, clock 1.00×.
- A P0.4 save is refused cleanly.

## Deliver

Push the branch, fill in the section below, report. Do not merge. The planner reviews, republishes and tells Gilad what to try.

---

## Built

Built 2026-12-08 from main `aa5c981`. Tested commit `0c07ec1` on `stage/p0.5-walls`. Footer `Prototype build 0c07ec1 (2026-12-08 19:11 UTC)`.

**Rules.** Production build and type-check passed. All 63 tests passed across six files. Seeds 1–30 each had three rubble edges, one multi-room pocket and two loop detours. Both the player who never holds a pickaxe and the player who barricades at every opportunity and spends pickaxe uses on walls reached the gate on all 30 floors. Checks include costs, interruption, closed routes and senses, both axes, secret and protected walls, tool breakage, patrol turns, hunter timing and departure, dismantling under exhaustion or attack, excavation noise and exact replay across reloads. Both below-cut items shipped.

**Bot comparison.** `npm run bot 30`, same seeds, means per floor. “Hand” and “pick” count completed rubble clears. Before P0.5 both policies ran against the accepted P0.4 simulation. The tool player could spend uses on cracked-wall pockets; the four new actions did not exist.

```text
Before
hands: 30/30 finished | minutes 10.7 | knockouts 0.4 | cleared 28.0/31.0 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
tool:  30/30 finished | minutes 13.1 | knockouts 0.3 | cleared 30.0/31.0 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0

After
hands: 30/30 finished | minutes 10.8 | knockouts 0.3 | cleared 25.9/31.0 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
tool:  30/30 finished | minutes 13.5 | knockouts 0.2 | cleared 28.3/31.0 | hand 0.0 | pick 0.7 | knock-throughs 0.8 | barricades 0.0
```

**Browser.** Read all 32 PNGs in `artifacts/shots/p05-2026-12-08T19-12-00-141Z/` locally. Shots 16–20 show real map hovers and clicks, both rubble methods in progress, a missing-tool refusal, and before/after pairs for the new door, ladder and unseen room. Shots 21–25 use staged enemy positions for repeatable patrol and hunter timing. The warning remained legible off camera, accepted a click from the open pack and a tap at 420 px, and disappeared on breach. The run also played the opening minute, reloaded an attack in progress, and replaced a progressed P0.4 save with a fresh 32-room floor at time zero. Clock 1.00×, zero page or console errors.

**Known limits.** The tool player averaged 2.7 more minutes and 2.4 more rooms than the hands player. The policies already differed on P0.4. The hands player could always take the detour on these seeds. Whether spending a swing feels worthwhile, and whether the warning commands attention during ordinary play, await Gilad. The public link still shows P0.4 until the planner republishes.

Verdict: accepted by Gilad on 2026-12-08 ("P0.5 and 0.6 approved"). Merged to main.

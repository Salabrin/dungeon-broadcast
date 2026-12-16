# P1.18: Watch the floor (a tool for the director)

For a NEW builder conversation. Branch `stage/p1.18-watch`, cut from `stage/p1.17-patrols` at `dced4aa`, with `origin/main` merged in for this note. P1.6 to P1.17 are built and reviewed, none accepted: do not merge anything into main.

## Fun question

None for the player: this is a tool. With it the director can sit over a whole floor and watch it live (patrols on their rounds, hunters roaming, groups meeting) and judge whether the floor moves the way he meant, without playing Mara into every room first.

## His words (2026-12-16, 9:09 PM)

"Give me a dev tool that allows me to toggle the fog of war and move independetly of the character, I want to see the level move"

Read by the planner as: (a) a switch that shows the whole floor as it really is, at any moment of any run, and back; (b) a camera that goes where he sends it and stays there, whatever Mara does.

## Today, checked against the code at `dced4aa`

- A reveal exists, but only through the workbench: Dev, tick "Reveal floor" (`#reveal`, `src/dev/frame.ts`), "Play this floor". That starts a separate tuned run on the workbench's seed with `Run.reveal` set (`src/dev/run.ts`). It cannot be switched on or off in the game he is playing.
- `src/main.ts` hands the scene `display:()=>run?.reveal?bench!.display(state):state` and `fitAll:()=>!!run?.reveal`. `display(state)` in `src/dev/run.ts` returns a copy for one frame: every unknown room as scouted, `memory` filled from the living enemies in the room, `scouted`, `inSight`, `wallKnown`, `visible` true. The real state is not touched. The planner ran it on the built game: on a revealed floor the groups are drawn moving from room to room, and Mara's own knowledge stays at one room.
- `display()` was not brought up to P1.17: it gives no `memory.groups`, so two groups in one room are drawn as one crowd with no plate each (`readOccupants` in `src/sim/living.ts` shows the shape the scene expects), and it takes the level range from the first enemy alone.
- The camera (`src/view/FloorScene.ts`): a `follow` flag. A drag (`pan`) or the wheel sets it false; `followHero()` sets it true, and `src/main.ts` calls that after every accepted map order (`if(!why) scene.followHero()`) and from the "Find Mara" button. So a camera he has moved snaps back to Mara the moment she is given an order. `fitCamera(true)` fits the whole floor only at the start of a revealed run. No key moves the camera.
- Orders from the map are judged against the real state (`floor:` in the scene reads `host.state()`), and the panels, hover names and the status panel read the real state too.
- Keys in use on the map: I, P, C, backquote, Escape, space, plus, equals, minus.

## Scope

All of it is present only when the workbench is built in (`__WORKBENCH__`), like the Dev button. Its words go where the workbench's words live.

1. **Three controls in the game's top bar, beside Dev**, usable at any time in a normal run and in a tuned run:
   - **Fog** (a switch, on at the start). Key F.
   - **Free camera** (a switch, off at the start). Key V.
   - **Whole floor** (a button). Key Home.
   Each shows its key in its hover title, and a switch shows plainly whether it is on.
2. **Fog off draws the floor as it is**, every frame: every room, wall, way, door and rubble as if she had seen it, and every living group where it is right now and as it moves, the way the revealed run draws them today. Bring `display()` up to P1.17: `memory.groups` with one entry for each group in the room (so each is drawn apart with its own plate, as in the game), and the level range over all of them.
3. **Fog is a way of drawing and nothing else.** The state the rules run on is never changed by it: nothing she knows, nothing in the save, no replay. Switching Fog back on shows exactly what she knows at that moment. Orders are judged by what she really knows, as today. The panels, hover names and the status panel keep reading the real state. Hidden things stay hidden: the switch shows rooms, ways and enemies, which is what the reveal shows today.
4. **Free camera on: the camera moves only by his hand** (drag, wheel, the keys below, Whole floor, Find Mara). An accepted order no longer brings it back, and nothing else does. "Find Mara" brings her to the middle once and leaves the switch on. Free camera off is today's behaviour, unchanged.
5. **Keys for the camera**, at any time: the arrow keys and W A S D pan while held, at a steady speed on the screen whatever the zoom (about one screen width in a second and a half); Home fits the whole floor. With Free camera off these act like a drag does today (the next order brings the camera back). The wheel zooms as today. The keys are dead while a dialog, the pack, the opening or the workbench is open, like the other map keys.
6. **One mechanism.** The workbench's "Reveal floor" box becomes the starting state of the same two switches: a tuned run begun with it ticked starts with Fog off and Free camera on, fitted to the whole floor, as today, and the switches then work inside that run. Leaving the tuned run puts the switches back as they were in his own game. The switches are not saved: a fresh page starts with Fog on and Free camera off.
7. **Nothing of it in a build with `VITE_WORKBENCH=0`**: no control, no key, no word.

No file under `src/sim` should need to change. If one does, stop and say why before changing it.

## Out of scope

Drawing a patrol's round as a line. A switch that makes enemies ignore Mara. Speeds above 4×. Showing hidden containers or what they hold. Truth in the side panels. Pinch zoom. The small findings of the [P1.15](../P1.15/REVIEW.md), [P1.16](../P1.16/REVIEW.md) and [P1.17](../P1.17/REVIEW.md) reviews.

## Checks

- Tests: `display()` on a state with two groups in one room gives two entries in `memory.groups` with the right counts and a level range that spans both; the state passed in is identical before and after the call.
- `npm test`. `npm run bot 30` and `npm run floors` must be identical, line for line, to the P1.17 results at `dced4aa` (run them there first and keep the logs): this stage changes no rule.
- A capture suite `p118-watch`, at 1440 by 900, with assertions and not pictures alone:
  - the three controls in the top bar of a normal run; at 390 wide every game button is still reachable (the three may wrap);
  - Fog off, Whole floor: the whole floor with its groups;
  - forty seconds later at 4×: at least one group is in another room, and it is drawn there;
  - a room holding two groups, drawn apart with a plate each (seed 13 has two patrols in the room beside the start at about 140 seconds);
  - Free camera on: give Mara an order to walk, wait two seconds, the camera has not moved; Find Mara centres her and the switch is still on;
  - Free camera off: the same order brings the camera to her, as today;
  - Fog back on: the picture and her known rooms are what they were before the switch;
  - a held arrow key moves the camera and stops on release;
  - a tuned run begun with "Reveal floor" ticked starts with both switches set and the floor fitted; leaving it restores his own game's switches.
- No console error or warning in any of it.
- A build with `VITE_WORKBENCH=0` holds none of it. The whole `npm run shot`.

## Assumed by the planner (say if any is wrong)

1. "Move independently of the character" means the camera, not a second figure walking the floor.
2. Two switches, not one mode: he can lift the fog and still have the camera follow Mara, or free the camera with the fog on.
3. Orders still work with the fog off and are judged by what she really knows; the tool never plays for her.
4. Enemies still notice Mara and come for her while he watches. A switch that hides her from them is left out.
5. The side panels and hover names keep saying what she knows, even over a room the lifted fog shows.
6. Hidden containers and their contents are not shown.
7. Keys F, V, Home, arrows and W A S D. If one is taken, pick another and say so.
8. A desk tool: no touch gestures added.

## Results

(The builder writes here.)

## Deliver

One report: what changed, what was checked and how, what is not done, what is known to be wrong, the assumptions made. Push the branch. No merge, no pull request.

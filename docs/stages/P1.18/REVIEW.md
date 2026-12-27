# P1.18 review (planner, 2026-12-28)

Branch `stage/p1.18-watch` at `ce090bb` (the copy the scene draws `211b03b`, the controls `fef439d`, the fit and the capture suite `a3144f9`, results `ce090bb`), cut from P1.17 `dced4aa`. Reviewed as built by the planner. The director played it the same night and accepted P1.6 to P1.18 together; it is merged into main (`006656c`). His notes are in [PLAY-1](PLAY-1.md).

## Verdict

Built to the [brief](NOTE.md). Beside Dev in the top bar sit a Fog switch (F), a Free camera switch (V) and a Whole floor button (Home); arrows and W A S D pan while held. With the fog lifted the whole floor is drawn as it is, every group where it stands and as it walks, two groups in a room apart with a plate each. It is drawing only: no file under `src/sim` changed, the state the rules run on is the same with the switch on or off, and orders, hover names, the side panel and hidden containers keep to what Mara knows. The workbench's "Reveal floor" box now only sets the two switches at the start of a tuned run. None of it is in a build without the workbench.

## What was checked, and how

- `npm run build` clean. `npm test` 570 of 570 in 41 files (569 before; the new one is the copy with two groups and the full level range, and it checks the state passed in is untouched).
- `npm run bot 30` and `npm run floors`, my own runs: both identical, line for line, to the P1.17 results kept at `dced4aa` (211 and 194 lines). No rule moved.
- A build with `VITE_WORKBENCH=0` holds none of the tool's words or styles.
- Full `npm run shot`: 27 of 28 suites pass here. The new suite `p118-watch` fails on this machine at two of its own assertions and passed on the builder's (finding 1). Neither is a fault of the game.
- Code read against the brief: the copy in `src/dev/run.ts`; the scene draws from the copy and takes orders, edges, aiming, crates, lying things and containers from the real state; an enemy the lifted fog shows outside her sight gets no hover name and no order; the camera's follow, the wider bounds while free, the fit; the key guards.
- **By real clicks and keys on the built game**, seed 13, 1440 by 900 and 390 by 844, no console error or warning in any of it:
  - the three controls with their keys in the hover titles; F lifts the fog and she still knows 2 rooms of 22; Home fits the floor; in 46 seconds at 4× four groups changed rooms and are drawn there;
  - a press on a far room she does not know gives no order and no hover name; an order to a room she does not know is refused as before;
  - Free camera on: an order to walk leaves the camera where it is; "Find Mara" centres her once and the switch stays on; each of the eight pan keys moves the view about 380 pixels in half a second and stops on release; Free camera off: an order brings the camera back to her;
  - fog back on: her known rooms are what they were;
  - with the pack open the keys do nothing; in the workbench the same letters type into a field;
  - a tuned run begun with "Reveal floor" ticked starts with Fog off, Free camera on and the floor fitted; after a reload it starts with both at rest; leaving returns to her own game;
  - two fights with the fog lifted (a room cleared, a find, experience) draw as they should;
  - two pages advanced 160 game seconds in step, one with the fog lifted and the camera free: the two states are the same text;
  - on a phone the three controls share the row Dev was already on, and nothing is pushed off.

Not checked by the planner: touch gestures (none were added), and the picture of two patrols drawn apart in this build (the builder's capture has it; the test covers the copy, and P1.17's review saw the drawing itself).

## Findings

1. **The capture suite `p118-watch` is tied to the machine.** Here it stops at "same paused picture": 36 pixels at the rounded corners of the Fog button differ by one or two colour levels after the switch has gone off and on again; the map is the same to the pixel. Past that, it expects the saved game's text not to change across a tuned run, but the game's own save every five seconds lands in between on a slower machine (the saved state is her own game, two and a half seconds on, as it should be). The suite should compare the map and not the whole window, and read the save after it has settled. Goes with the capture races of P1.15, P1.16 and P1.17.
2. **Space after a mouse press on Fog or Free camera switches it again** and does not pause: the button keeps the keyboard. Every button in the top bar does this today; it shows here because watching means pressing Fog and then space.
3. **A new floor with Free camera on keeps the old view.** The new floor can start partly off the screen until Home or "Find Mara" is pressed.
4. After a reload inside a tuned run, the switches there are the same ones as in her own game, so leaving does not put them back. Small.

## For his eye

- With the fog lifted nothing marks which rooms Mara knows; switch the fog back to compare.
- Level plates still show what Mara could read (a "?" or a range), not the true level.
- At the whole floor the plates are small; zoom in to read them.
- Enemies still notice her while he watches, as assumed in the brief.
- The builder widened the camera's bounds while it is free, so that "Find Mara" can centre her at the edge of the floor.

## Known wrong

Findings 1 to 4. Carried: see the [P1.17 review](../P1.17/REVIEW.md).

## Next

Accepted with P1.6 to P1.18. What follows comes from his [play notes](PLAY-1.md); the small findings here join the one round owed for P1.15 to P1.17.

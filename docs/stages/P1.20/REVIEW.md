# P1.20 review: what she sees

Planner's review of `stage/p1.20-sight` at `005fb79`, 2026-12-29. **Built to the brief.** Not yet played by Gilad, not accepted, not merged. On the play link with footer `005fb79 (2026-12-29 08:55 UTC)`.

## Checked, and how

- **Build, tests:** clean build; `npm test` 598 of 598 in 43 files.
- **The old game:** `npm run bot 30` and `npm run floors` are byte for byte the P1.18 baselines. A build with `VITE_WORKBENCH=0` holds none of the proving floor.
- **The builder's walker** (`npx tsx tools/proving.ts`): 33 presses, 164.7 s, all six areas and the way out, as reported.
- **Captures:** the `p119-proving` and `ui1-frame` suites passed here once (see finding 7). I did not rerun the other 29; the stage changes no file the old floor uses, and the builder reports 31 of 31.
- **My own press-through** of the built game with real mouse presses, at 1440 by 900 (scripts and logs in the project files under `review/p1.20/`). The stage's own sight functions were loaded into the page so the probe could compare what the rules say she sees with what is painted:
  - At the start 4 of 18 doors are open, sight is 3, 14 and 60, and 768 patches are known, all in the way in.
  - **Nothing unseen is painted.** At close zoom, on every check, every patch the run does not know is the fog colour exactly (about 20,000 patches a check, none wrong).
  - **Enemies:** lifting each of the 37 enemies out of a paused picture and comparing pixels, on eleven stops: every enemy the rules say she sees is painted (up to 6 at once), and none is painted that she does not see. With the fog lifted all 37 are painted.
  - **Orders keep to what she knows.** A press on the far way out from the start walks her 6.9 steps to the first shut door and stops. No order in the whole tour crossed an unknown patch. With the fog lifted, a press on a floor she never saw still sends her only to the nearest place she knows.
  - **A door:** pressing a shut door she knows walks her to it, shows "Opening", and opens it 8 to 9 ticks later (the rule is 0.75 s).
  - **The tour in the dark by mouse:** 32 presses, every area reached.
  - **Where she looks:** walking right along the hall floor, the place 8 steps behind her is remembered and 8 ahead is in sight; one step back to the left swaps them. Two steps behind stays in sight either way.
  - **Smoothness with the fog on:** 1,153 frame intervals at 1× and 811 at 4×, no still frame, 0.50 to 1.43 frames of travel a frame, her pixels within 0.7 px of the rules.
  - **The three fields:** range 6 cuts the patches in sight from 2,930 to 1,132; a half-angle of 180 sees all round; -1 and 200 are refused and the field goes back; typing in a field changes neither speed nor fog.
  - Leaving: the save and the paused old game are unchanged. No console error or warning.

## Findings

1. **A press past a walking file never gets there. This is the planner's rule, not the builder's.** The brief said walking bodies are not gone round. From the hall door, a press on the hatch 34 steps along the floor gives a 34-step route, she meets the file that walks that floor, stops, and the order ends with "Blocked". Pressing again does the same: in the rules alone, with everything known, 2,904 presses in five minutes never arrive, and the file stays pinned against her. A way round exists (134 steps), and P1.19 took it. The research said to wait for a mover and then repath; the brief kept the first half only. **For the fix round:** when a body stops her, look for a way round every body she sees, walking ones too, and take it if she knows one; otherwise wait and try again. Fights by contact will replace "Blocked" later.
2. **A small room is still seen whole the moment its door opens.** Each barracks room is 11 steps by 2.7 and the cone reaches 14, so 99.6% of the room is in sight from its doorway. The big places behave as he asked: 4.9% of the clan hall at its door, 2.5% of the boss chamber, 4% and 19% of the two warrens. This is the cone's geometry, not a fault, but it bears on his note that a door should not reveal a room. The Range field shows the other answer while he plays: at 10 the same door opens 83% of its room, at 8 65%, at 6 47%.
3. **A remembered place is hard to tell from one never seen.** A remembered wall is painted about 15 levels of 255 lighter than the fog. It reads on the whole-floor view, less so close up. A look question for him.
4. **The fog's edge is stepped** at close zoom: a patch is a fifth of a step, 7 px at the close view. The builder says so too.
5. **On a phone** the header takes 204 px of 844 and the three fields are 27 px high. The builder says so too.
6. An area's name shows on the whole-floor view as soon as one patch of it is known. Fine for a desk view.
7. **The proving capture can fail by timing.** `tools/shot-proving.mjs` reads the "Blocked" label and then, in a second call with the game still running, Mara's gap to the brute. On a slow run the brute has stepped back by then and the gap reads 2.0 to 2.4 steps instead of 0. It passed here once and failed twice for the screen conversation on this same commit. For the fix round: pause before reading, or read both in one call.

## The builder's choices

All eight are small and reversible, and I would keep them: patches a fifth of a step; she keeps her left or right facing while looking up or down; feet are sampled just inside a body so planks hide them; a door sits in the middle of its opening and she stops half a body short; a blind press takes the nearest known place she can walk to; the fallback of walking up to a block when no clear route exists; the limits on the three fields; the walker's tour.

## Next

His play. Then one fix round for finding 1 and his notes, in the EXISTING builder conversation.

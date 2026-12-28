# ART.1 planner review, 2026-12-28

Reviewed `stage/art.1-first-assets` at `f5236cc`, cut from main `b2f62c4`. Not accepted; Gilad has not played it yet.

Play link for this stage only: https://claude.ai/artifact/6Ap5T4wc7FsaVnDgpTVUk7 (footer `f5236cc (2026-12-28 20:20 UTC)`). The main play link was left alone.

## Checked by the planner

- Scope: changes are in `src/view/proving.ts`, `src/dev/proving.ts`, `tools/`, `art/proving/` and the stage note. Nothing under `src/sim`.
- `npm run build` passed. `npm test`: 588 of 588 passed here (the builder saw one workbench test time out in both its baseline and its stage run; it did not here).
- Read by eye: the builder's eight review pictures, and my own captures of the built game (whole barracks, and Mara walking in from the way in).
- Not re-run here: `npm run shot` and the frame-time measurement. The numbers in the note are the builder's, from a desktop graphics card at phone size. A real phone is still unmeasured.

## What holds

- Close up, Mara and the guards read as drawn characters in one style, with one outline round each figure and no lines across joints. The frame made both from one attempt each with no per-character numbers, and the new mannequin check passed (86% and 77% against a 65% bar).
- The dressed barracks, lamps and ladders sit together in the muted palette. The light layer is one function at the end of the frame, as agreed with P1.20.

## Findings

1. Where there is no lamp the layer leaves the world near black, so Mara is hard to see in the way in and guards fade between lamps. The layer needs a floor of ambient light, or Mara needs her own light. A look question for Gilad.
2. One wall piece repeats: an arch every few steps on every level. The room needs two or three wall pieces and plain stretches.
3. Far out (a figure about 12 px) figures are pale marks told apart by colour and height only. Expected at that size; a stronger far-view mark is a later choice.
4. Climbing a ladder reuses the walk. Crossing boots merge. Both named by the builder.
5. Not yet seen with P1.20's fog, which was not on main.
6. The fit bar of 65% is loose: the goblin passed at 77%. Keep an eye on it as body types are added.

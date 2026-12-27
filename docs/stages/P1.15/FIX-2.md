# P1.15 fix round 2: the frozen test floor keeps its own records

For the builder's EXISTING conversation. Branch `stage/p1.15-room-layouts`, on top of `db86094`. Fix round 1 did what it was for. I rebuilt `db86094`: `npm test` 520 of 521; `npm run bot 30` gives the 180 floor lines of my trial exactly (careful, hands, tool, builder and bold 30 of 30, rush 8); what is seen is identical to `47faddf` on seeds 1 to 200; no name of the old search rule is left in `src/`. The stop on `tests/doors.test.ts` was right, and so is the remedy you name.

## What changes

1. **`tests/fixed-floor.ts` keeps the records it was frozen with.** `generateFloor` there returns its rooms as at `37228ac`, with the mark, the search roll, the pouch room, the hidden draught and the five candidate steps, on a record type of its own inside `tests/` (the game's `Room` does not get those names back). `fixedFloor` turns them into containers and contents at the one place it hands the floor to `startFloor`, by the conversion you already wrote. The fingerprints in `tests/fixtures/p16-main-floors.json`, the door draws and every assertion of `tests/doors.test.ts` stay untouched and pass.
2. **Then the gate**: `npm test` whole with no failure, the 180 bot lines identical to `db86094`. If it holds, go straight on to parts two and three of the brief without stopping.
3. **For part two, with item 18 (in the game)**, the three things you noted in the view: a container is drawn with its spot's drawing, not by its place in the list; the progress of a search runs on the time the search really takes at her Searching level; a room with no container shows no container marker and reads nothing past the end of the list.

## Not changed here

Nothing in `src/` for items 1 and 2. No fingerprint, limit or seed.

## Checks

- `tests/doors.test.ts` whole, unchanged.
- The historical tests that play on the frozen floor still pass with the conversion at the boundary.
- The whole of `npm test`.

---

Built in two steps. The gate commit changes only the test fixture and this record.

## Results

The frozen generator now owns its historical room type. Only the handoff to startFloor converts the records. All 30 historical fingerprints and door states matched the archived generator. No game source, expected hash, draw, limit, seed or door assertion changed.

The unchanged door suite passed 26/26. The whole gate passed 521/521 in 38 files, including the historical play checks. All 180 floor lines matched db86094. The complete bot logs also matched byte for byte (SHA-256 9f4bae16203dc096c27066c078b213a89d7020f0cb0a4b0f00d6321b63598b54).

The gate opened at `8b373db`. Workbench, review and view changes are in `81f6be8`. Containers use the spot drawing. The progress ring uses Mara's current search price and fractional tick. At Searching 5 both a locker search and bare-ground search showed 50% at half their interval. Empty layouts have no container target. The bare-ground action avoids camp and loose items where possible.

Final `npm test` passed 525/525 in 39 files. Normal and disabled-editor builds passed. The 200 visible floor projections still matched `47faddf`. The v4 CLI round trip matched direct generation. Tuned play reloaded a hand-placed guaranteed find and preserved the normal save byte for byte at all three sizes.

Full `npm run shot` ran 25 suites. Three needed reruns. A loose item covered the bare search target in p08-show. In p16-play-notes, the fixture removed boxes after observation, leaving two queued hunches for missing spots on seed 7. In p18-hunch, rebuilding the preview during a page load produced a 404, a storage exception and a timeout. Each affected suite passed in full on rerun. Across the final results 25/25 passed with 912 PNGs and zero application warnings or errors. The existing harness separately reported 100 SwiftShader ReadPixels stalls, four per suite. No change to the harness or its allowances.

See [the stage results](NOTE.md#results) for census, policy comparisons, assumptions and remaining limitations.

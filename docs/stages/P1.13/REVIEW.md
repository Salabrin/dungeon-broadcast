# P1.13 review (planner, 2026-12-14)

Branch `stage/p1.13-room-types` at `7a272ea` (part one `0563805`, part two `08a7971` to `6c6bbbc`), cut from P1.12 `5e9dd4c`. Reviewed as built by the planner; not played by the director, not accepted, not merged. The play link carries it: footer `Prototype build 7a272ea (2026-12-14 17:04 UTC)`.

## Verdict

Built to the [brief](NOTE.md), both parts, all eighteen items. Room types and their neighbour rules are part of the catalog and the game plays exactly as before; a room type has a sheet, a place in the Browser and a map of its own to look at, and can be made, renamed and deleted. The five findings of the P1.12 review are fixed. Six small things for the next brief; no fix round.

## What was checked, and how

- **Part one, at its own commit `0563805`:** `npm run build` clean; `npm run bot 30` identical line for line to the planner's baseline on the P1.8 tip; `npm run floors` identical to the census at `a388e4b`; the planner's own hash of rooms, ways, groups and passages for seeds 1 to 200 identical to P1.11 on all 200. `npm test` 474 of 475 in the first run: "a careful automated player finishes every floor" ran past its 5 seconds while the machine was busy, and passed with the rest of its file (12 of 12) when run alone.
- **Final commit:** after part one the rules changed in two places only, both so that a tuned floor whose room type fits no box is reported and not thrown (`checkFloorData.ts`, one call in `game.ts`). Build clean, no warnings; `npm test` 492 of 492 in 32 files; bot 30, census and the 200 floor hashes identical again; a build with `VITE_WORKBENCH=0` has none of the workbench's words.
- **Full `npm run shot` on the software renderer:** 23 suites, 812 pictures, no errors.
- A normal game keeps no catalog in its save; the save is byte for byte the same before the tool, during a tuned run and after leaving it.
- By real clicks and keys at 1440 by 900 on the built game, reading the pictures:
  - **The way in.** Pressing a kitchen once selects it: "This room", its row of the floor type's mix and "Open room type"; Editing stays on the floor type. Pressing twice opens the room's own map in the middle with the room type's sheet beside it: exits by name ("ladder · hatch → plain room #5"), containers by step, the enemy and its level, what lies in the room. Following an exit opens the next room; Back and "Floor" return with the room still selected.
  - **The sheet.** Name, drawing, the smallest and largest outline to scale, width and height ranges, dead end only, rooms from the start, neighbour rules, "On floor types" with weight and counts, and where it turns up (kitchen: 141 of 200 floors). Smallest width 3 gives Preview and 104 of 200; when the selected room is gone from the seed the tool says so and shows a sample. A smallest width above the largest is refused. A rule "beside closet, 2 times as likely" added on the kitchen shows on the closet's sheet too.
  - **Making.** Kitchen, Save as new, "Galley": "added only to Standard floor at weight 4"; a second floor type holds it at weight 0; its three neighbour rules are copied. At weight 40, seed 7 has six. Play this floor: the run holds the Galley by id with the kitchen's drawing, the same after a reload; leaving returns the normal game.
  - **Deleting.** Shaft, plain room and sealed room refuse with their reason. Kitchen lists both floor types, its three rules and the two rooms on this seed, asks for a replacement, and says afterwards what replaced it and where. The Browser stays open and undo redraws its table.
  - **Old stores.** A P1.12 store with one floor type's own kitchen width, a guard post rule and an open sealed room loads: that floor type gets its own "kitchen · Old tall", "guard post · Old tall" and "cells · Old tall" at the old weights with the originals at 0, and the sealed room's value is listed as "no longer applies".
  - **Text and limits.** Copy changes writes the room types and rules; pasted with no floor value it adds no floor type ("Shared content applied · floor types kept"), and the Galley on no floor type counts as a problem. Attack 414 is refused ("0–50 in steps of 1"). Enemies go by their game names.
- At 1280 by 720 and 820 by 700 nothing overflows sideways. No console errors in any pass.

Not checked by the planner: the builder's pictures one by one, the phone width by eye, a pass by keyboard alone, stores older than P1.12.

## Findings

All small.

1. **A copy takes its source's weight and not its limit.** The kitchen is "at most 2"; the Galley made from it has no limit. The brief said weight only: the planner's omission. A copy should take weight, at least and at most.
2. **"Any end" in the Browser's Place column** for a room type that may stand anywhere reads as if an end were needed. "Anywhere".
3. **On the room map, containers and the enemy float above the floor line.** It is a diagram for now; it becomes the place to edit a room in the next stage and should stand things on the floor there.
4. **One new neighbour rule counts as "2 things unsaved"**, and both room types show Draft. It is one record; the count should say one.
5. **"Never beside" shows a number box holding 0.** A switch or the word would say it better.
6. **A timing test fails under load.** The careful-player test has a 5 second limit and ran over once on a busy machine (see above); the gifts flight check did the same in P1.12. Neither was weakened. Worth a wider limit or a count of steps instead of a clock.

From the builder, confirmed: an old value on one of the six rooms the generator needs cannot always be carried over and is listed as no longer applying; a copy of a fixed or switched-off room starts at weight 1; the enemy's place on a room map is where the game first puts it; the sample's size affects only the picture.

## For the director to try

Dev at the top right, or the backquote key. Press a room once, then twice. On the room type's sheet drag its width, turn "only at a dead end" on and read "where it turns up". Add a neighbour rule and open the other room type. Save as new, raise the copy's weight on the floor type, Play this floor and walk into it. Browser (B), Room types: sort, open a sample, delete one that is in use.

The question for him, with the rest of the workbench at the end: does a room feel like a thing he owns, that he can open from the floor, change once for every floor and make a variant of?

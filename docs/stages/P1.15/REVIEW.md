# P1.15 review (planner, 2026-12-15)

Branch `stage/p1.15-room-layouts` at `25fd39c` (guard `8a7883b` and `8a28262`, rules `76f72f9`, one search rule `b0131be`, the frozen test floor `8b373db`, the workbench and the game view `81f6be8`), cut from P1.14 `47faddf`. Reviewed as built by the planner; not played by the director, not accepted, not merged. The play link shows this build: footer `25fd39c (2026-12-15 20:46 UTC)`, save version 18.

## Verdict

Built to the [brief](NOTE.md) and both fix notes ([1](FIX-1.md), [2](FIX-2.md)). A room type now has a layout: container spots with a drawing, a place, a least width, a chance, and optionally a loot table of their own or a find that is always there. What is hidden on a floor is dealt from its own budget lines when the floor is made, and a search opens containers and gives what they hold; nothing is rolled for the room. The room map edits the layout by dragging. This is the last build of the workbench plan.

Two stops on the way were right and were mine to fix: the guard I briefed for the automated players remembered the wrong room ([fix 1](FIX-1.md)), and a frozen test floor had to keep its own records ([fix 2](FIX-2.md)).

## What was checked, and how

- `npm run build` clean. `npm test` 525 of 525 in 39 files.
- `npm run bot 30`: careful, hands, tool, builder and bold 30 of 30; rush 8 of 30. All 180 floor lines identical to my trial of fix 1. Mean minutes: careful 12.7 (13.2 before the stage), hands 11.8, tool 13.6, builder 26.9, bold 9.1.
- What is seen on a floor (rooms, ways, doors, passages, groups, lying finds and supplies) is identical to `47faddf` on seeds 1 to 200, by my own comparison.
- `npm run floors`, 200 seeds: 81.05 containers a floor (45 to 123; 83.2 before); hidden finds 3.04 (2 to 4), hidden crates 6.92 (6 to 8), hidden draughts 3.00 (2 to 4), a spare pickaxe on 63 floors, one pouch on each. Groups, finds and supplies as in P1.14. No room holds more than 10 containers.
- The builder's count of careful play, from containers: 1.20 pieces, 2.67 crates, 1.03 draughts a floor (1.13, 2.90, 1.17 before); armour at the gate 8.0 (7.6); Searching 2.7 of 10 at the gate. Not recounted by me.
- A build with `VITE_WORKBENCH=0` has none of the workbench's words.
- Full `npm run shot` on the software renderer: 25 suites. One, `p08-senses`, failed once on a timing race in the capture script (an animation read before it exists) and passed twice when run alone. No error from the game.
- Code read: how hidden things are dealt, how a container opens and the skill grows, the view changes. No name of the old search rule is left in `src/`.
- By real clicks and keys at 1440 by 900 on the built game, no console errors in any pass:
  - **Budgets.** Four new lines, each with what 200 floors give. Hidden finds at 8 to 10: 9.04 placed. Spare pickaxe at 100%: 1 placed on every floor. Hidden crates at 120: 67.39 placed, short on all 200, cause "Free containers", and the draughts after them get none; the status button counts two problems. Untouched, it reads 0 problems and one note (three floors a group short).
  - **A room type's sheet** (kitchen): ten spots listed with their drawing, step and chance, the ones a narrow room cannot fit marked "needs 12 steps"; 4.97 containers a room over 200 floors. A chance of 0 on one spot gives 4.85. The sample at 8, 12 and 16 steps shows 5, 7 and 10. Adding until no step is free gives 15 in a 16-step room. Chance 150, least width 9 and place 250 are refused. Undo returns each.
  - **Can hold an enemy group** off for the kitchen: the enemy table choice goes, and the floor's groups fall short on 6 floors of 200, shown as a problem.
  - **A room of the seed** (double press): the kitchen shows three of its spots on this seed and what each holds by name: "barrel · step 2 · Supply crate". The outline marks hidden things with 🔍.
  - **Tables.** A copy of the loot table chosen for one kitchen spot marked "always holds a find" turns up on 24 of 200 floors; its sheet lists the kitchen under "Used by".
  - **Mara's sheet.** Five Searching values and a line that sums them: "At level 10 · 30% less time and stamina · 30% chance of a higher tier when available".
  - **In the game** (seed 2, from Play this floor): the start room shows a sack and a barrel; a search takes six seconds, gives a crate from the sack and a shield from the barrel, as the room map said; searching again is refused; a reload keeps both opened. The panel reads "Searching skill 0 / 10".
  - **The P1.14 findings.** Untouched, the status button reads 0 problems and lists the three short floors as one note; a short budget is one line; a refused budget value reads "Refused · Enter a whole number from 1 to 16". That "Refused" clears on a table's sheet after a good edit is asserted by the builder's capture script, not pressed by me.
- At 1280 by 720 and 820 by 700 nothing overflows sideways on the room sheet and the room map.

Not checked by the planner: an old P1.14 store loading (the builder's test does), deleting a table that a spot uses (the builder's test does), the builder's pictures one by one, a pass by keyboard alone, a tier step won at Searching level 5 by hand.

## Findings

All small.

1. **Code names and bare refusals.** The list of changes shows "kitchen · canGroup". A refused spot reads "Refused · kitchen · invalid container spot" and does not say which value or what is allowed. On Mara's sheet a saving of 99% and a level limit of 0 are refused with no message at all.
2. **One thing, two names.** Budgets says "Hidden crates"; the list of changes says "Hidden supplies".
3. **The capture script's race** in `p08-senses` (above). Not from this stage; it should wait for the animation.

From the builder, confirmed: a new container starts as a crate at 100% with the shown width as its least; dragging keeps clear of the steps other spots use; a budget short by one on fewer than one floor in ten is a note; a room with no container can still be searched on the ground, for a hidden passage only, and gives no practice.

## For the director's eye

- **The start room often hides something**: on 64 floors of 200, a piece of equipment on 14. On seed 2 a shield comes out of a barrel ten seconds in.
- **Nothing caps the containers in a room** but its width: 15 fit in a 16-step room.
- **A stronger hunting group can settle between Mara and the rest of the floor** (seen in a trial with a spare pickaxe near the start; the spare now hides in the far half).
- The twelve assumptions in the [brief](NOTE.md), among them: rooms of one type are furnished alike; hidden things have budget lines of their own; Searching has 10 levels and a better tier at every fifth.

## Known wrong

- Crossing the foot of a shaft costs Mara no steps (since P1.8).
- Three floors of 200 hold one enemy group fewer than the budget asked (shown as a note).
- On the room map, enemies and lying things float above the floor line; only containers can be moved.
- Rush still fails on 22 of 30 floors, as before.

## For the director to try

Dev, then Browser, Room types, kitchen: drag a container along the floor, add one, give it a chance, tick "Always holds a find", Save. Change the width above the room. Back on the floor, press a room twice and read what each container holds on this seed. Budgets: the four 🔍 lines. Mara's sheet: Searching. Then Play this floor and search the rooms.

## Next

The workbench plan is built. Next is the director's review of the whole, P1.6 to P1.15, as he asked. After it: his P1.6 issues, holes with a pickaxe mode, locks and keys, fights by reach.

# ART.C2: the first real scene

**For the builder, in a NEW conversation.** Branch `stage/art.c2-scene`, made from `origin/stage/art.c1-concept` (it carries the kit), then merge `origin/main` (the current game) and `origin/claude/project-thread-yin6js` (this brief and the rules). If a merge conflicts, stop and say so. Pictures and scripts only, in `art/scene1/`. Nothing under `src/`. No pull request.

## Why

Fourteen rounds of concept rooms ended with two rooms the director loves and a way of seeing them. His round 15 answers, 2026-12-30: AG2 **LOVE**; "Seen a little from above, as in AG2"; near shapes "Keep them, soft as they are"; movement "About right"; next "Go on: paint over a real game screen in this treatment, carrying my notes"; and: "This all looks fine, I think what I would like to see more of in the future is backgrounds that also give a sense of scale and depth but we'll have both types so let's move on to trying to create an actual scene now".

Those pictures each showed one room, cropped and arranged for the picture. A game screen shows many rooms at once, joined, at the game's zooms. This stage finds out whether the look survives that.

**Fun question:** when a real screen of the game is rebuilt in the approved look, on the game's own plan, does it still read as the chamber he loved, close up and from far away, with rooms joined to rooms?

## Which screen

**The proving floor** (`src/sim/provingFloor.ts`, opened from the test strip). It is the hand-built floor the space work is being proved on, and its sizes are the ones that last: 2.7 steps clear and 0.6 of floor, 3.3 from floor to floor, which is what the kit was drawn for. It has an entry, fifteen barracks cells in three rows, a hall 70 steps wide and four levels tall, warrens underneath and a boss room. The barracks and the hall he loved are pieces of this plan.

Not the normal floor. Its rooms are the ones he called cramped and they are being replaced. (An earlier copy of this brief pointed at it and misread its sizes; the space thread corrected that, and the planner checked the code.)

## Read first

- [ROOM-RULES](../ART.C1/ROOM-RULES.md): seventeen standing rules. Apply every one and report a table of rule against picture.
- `art/concept/round14/`: `kit.json`, `assemble.mjs`, `layout.mjs`, `chamber.mjs`, `air.mjs`, `checks.mjs`, `movie.mjs`, and `source/ag2.png`, **the reference for the look**. `art/concept/round12/source/ae2.png` is the barracks he loved.
- [REVIEW-ROUND-14](../ART.C1/REVIEW-ROUND-14.md): what the planner found wrong in AG2.
- The approved lead: the veteran's model sheet in `art/concept/round6/` (`pick-model.png` and its sources). The enemies and props he loved are in the same round.

## Scope, in this order

### Step 1. The plan comes from the game

- Run the game from `main`, open the proving floor, lift the fog. Record the commit.
- Take the plan from the game's own data (`provingFloor.ts` and what the running view reports), not by eye from a screenshot: every space, floor, platform, bridge, ledge, door, stair, ladder and hatch, and every figure and thing, in steps. Save it in `art/scene1/plan/`.
- Capture two real screens at 1440 × 900 and keep them. **Close:** the view the proving floor opens on (the entry, the west end of the barracks rows, the warrens below). **Far:** the entry, all the barracks, the hall and the warrens under them in one view. The boss room is not needed.

### Step 2. Many rooms, joined

- One lift for the whole floor, seen from above as in AG2, so rooms join side by side and above and below.
- Set out the architecture first (rule 16), per room, written in data. **Nothing is stretched** (rule 15).
- Fifteen barracks cells must not be fifteen copies (rule 6): dress them by rule from the kit's props so each is a place someone lives.
- Mend what the planner found in AG2: nothing on a wall sits so close under a floor that the floor covers part of it (the gate lost its crown), and a stair is shallower than a deck, so treads read as boards.
- **Doors between rooms and hatches through floors.** The plan has both. The kit has neither as a finished part. A ladder between two rooms passes through 0.6 of stone floor: draw a real framed opening it rises through, with the ladder's own sides coming up to the upper walking surface (rule 13 forbids a break in a timber deck; this is a stone floor between rooms, and the planner will put the question to the director). A door is a real door in a wall 0.6 thick, seen from the side.
- **Between and around rooms** the game shows a flat dark ground. Propose ONE treatment for the solid the rooms are cut from (the cut ends of walls and floors, and what lies beyond), quiet and darker than the rooms. This is new; say what you chose and why.
- Report every place the kit did not fit, in a table: part, what the plan needs, what you did.

### Step 3. S1, the close scene

- The close screen rebuilt in the look at **2880 × 1800** (twice the screen), and shown at 1440 × 900 too.
- The game's plan holds: every floor edge, wall, door, ladder and figure within 2 px of the capture at screen size. Overlay to prove it.
- The lead is the approved veteran, standing where the game has its lead, at the game's size. Enemies and things that have an approved picture use it; the rest keep the game's stand-in and are listed.
- The warrens and the entry have no approved look. Give them the kit's architecture, plainly, and say so.
- The proving floor's own bar and footer are left off. The frame of the player's screen is another conversation's work and is not in this stage.
- A seven second loop of S1 like round 14's: the same amount of movement, near shapes soft, nothing sliding off its carrier, people still.

### Step 4. S2, the far scene

- The far screen rebuilt the same way from the same kit and scripts, at twice the screen and at screen size.
- This is the test of joining and of size: the tall hall beside three rows of low rooms, with the warrens under both.
- Say plainly what survives at this size and what turns to noise. Can you tell which figure is the lead?

### Step 5. Look before he does

- One sheet, `pick-scene1.png`: each capture beside its scene, with enlargements of a door between two rooms, a ladder through a floor, the hall beside the barracks, the lead, and the edge where rooms meet the solid.
- The room-rules table for S1 and S2. Your own list of what looks wrong.

## Out of scope

`src/` and anything that ships; the fog and what the lead cannot see; the frame of the player's screen; animating figures; the boss room; the normal floor; deep backgrounds (he wants them later, as a second kind of place); changing the approved stone, arches, wood, ladders or richness. At most **eight** generations, for parts the kit lacks (a door, a floor opening, the solid between rooms, fittings for the entry and the warrens). Say what each was for. No key is written into the repository, a prompt, a log or the chat. Nothing specific to *Dungeon Crawler Carl* or *The Primal Hunter*.

## Checks

- `npm run docs:check` passes. Apart from the merges, nothing changes outside `art/scene1/` and your stage note (`docs/stages/ART.C2/NOTE.md`).
- The round 14 structural, placement and plan checks run on both scenes, with the plan taken from the game.
- The plan overlay for S1 and S2. The misfit table. The loop decodes and its fixed anchors do not move.
- Numbers describe; they do not decide. If a picture passes and looks wrong, say so.

## Report

One commit, pushed. Lead with a plain answer to the fun question. Then: the commit captured from, the pictures and the loop, the misfit table, the rule table, what you chose for doors, floor openings and the solid between rooms, generations used and for what, and what your own eye finds wrong. Do not call anything accepted; the director decides.

## Assumed by the planner (not the director's words)

- That "an actual scene" is one close screen and one far view of the proving floor.
- Fog lifted; no screen frame.
- The two mends to AG2. He marked nothing wrong in it.
- A framed opening where a ladder passes through a stone floor between rooms.
- The solid between rooms as quiet and dark.
- Twice screen size, eight generations, and every number.

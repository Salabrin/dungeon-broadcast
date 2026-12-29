# ART.C2: the first real scene

**For the builder, in a NEW conversation.** Branch `stage/art.c2-scene`, made from `origin/stage/art.c1-concept` (it carries the kit), then merge `origin/main` (the current game) and `origin/claude/project-thread-yin6js` (this brief and the rules). If a merge conflicts, stop and say so. Pictures and scripts only, in `art/scene1/`. Nothing under `src/`. No pull request.

## Why

Fourteen rounds of concept rooms ended with two rooms the director loves and a way of seeing them. His round 15 answers, 2026-12-30: AG2 **LOVE**; "Seen a little from above, as in AG2"; near shapes "Keep them, soft as they are"; movement "About right"; next "Go on: paint over a real game screen in this treatment, carrying my notes"; and: "This all looks fine, I think what I would like to see more of in the future is backgrounds that also give a sense of scale and depth but we'll have both types so let's move on to trying to create an actual scene now".

Those rooms were laid out for the picture. The game's rooms are laid out by the game. This stage finds out whether the look survives that.

**Fun question:** when a real screen of the game is rebuilt in the approved look, on the game's own plan, does it still read as the chamber he loved, close up and from far away, and does the kit fit rooms it was not drawn for?

## Read first

- [ROOM-RULES](../ART.C1/ROOM-RULES.md): seventeen standing rules. Apply every one and report a table of rule against picture.
- `art/concept/round14/`: `kit.json`, `assemble.mjs`, `chamber.mjs`, `air.mjs`, `checks.mjs`, `movie.mjs`, and `source/ag2.png`, **the reference for the look**. `art/concept/round12/source/ae2.png` is the barracks he loved.
- [REVIEW-ROUND-14](../ART.C1/REVIEW-ROUND-14.md): what the planner found wrong in AG2.
- The approved lead: the veteran's model sheet in `art/concept/round6/` (`pick-model.png` and its sources). The enemies and props he loved are in the same round.

## What the game shows today

Captured by the planner from `main` at `34cb628` (pictures in project files, not in the repository). The normal floor is about 26 rooms: start room with a camp, kitchens, plain rooms, a cistern, store rooms, a bunk room, cells, a guard post, a gate hall and one tall shaft. Rooms are 8, 12 or 16 steps wide and 2, 3 or 4 storeys tall, with one floor each. They join side by side through doors and above and below by ladders. One step is 30.75 px and one storey 83 px at zoom 1, so **a storey is 2.7 steps; the kit's storey is 3.3.** Around the rooms is plain brick. The play screen opens on the start room and its neighbour with the frame of the player's screen over it.

## Scope, in this order

### Step 1. The plan comes from the game

- Run the game from `main` and choose one seed. Save the seed, the commit and the floor's state as `art/scene1/plan/`.
- Read the plan from the game's own data (`window.__game.state()`, the room and step positions the view uses), not by eye from a screenshot: every room's rectangle, floor line, wall, door, ladder, fixture and figure, in steps.
- Capture two real screens at 1440 × 900 and keep them: **close**, the opening view as a player sees it; **far**, a block of at least six joined rooms that includes the start room, rooms of 2, 3 and 4 storeys, a door and a ladder between storeys. Lift the fog for both (the test strip has the switch).

### Step 2. Fit the kit to the game's rooms, and say what does not fit

- Storey 2.7 steps against 3.3; widths of 8, 12 and 16 steps; thin walls and floors between rooms. Set out the architecture first (rule 16): equal bays per room, written in data.
- **Nothing is stretched** (rule 15). Where a part does not fit, use fewer courses, a part drawn for that size, or leave it out. Report every misfit in a table: part, the size the game needs, what you did.
- Seen from above as in AG2, with one lift for the whole floor so rooms join. Mend what the planner found in AG2: nothing on a wall sits so close under a floor that the floor covers part of it (the gate lost its crown), and a stair or ladder landing is shallower than a deck, so treads read as boards.
- **Between and around rooms:** the game shows plain brick. Propose one treatment for the solid the rooms are cut from (the cut ends of walls and floors, and what lies beyond them), quiet and darker than the rooms. This is new; say what you chose and why.

### Step 3. S1, the close scene

- The close screen rebuilt in the look at **2880 × 1800** (twice the screen), and shown at 1440 × 900 too.
- The game's plan holds: every floor edge, wall, door, ladder and figure within 2 px of the capture at screen size. Overlay to prove it.
- The lead is the approved veteran, standing where the game has its lead, at the game's size. Enemies and things that have an approved picture use it; the rest keep the game's stand-in and are listed.
- Each room is dressed for what it is (rules 4 and 14): the start room has its camp, the kitchen is a kitchen. Use the kit's props first.
- The frame of the player's screen (top bar, audience, the lead's window) is the game's own, laid over untouched. It is another conversation's work. Say how you separated it.
- A seven second loop of S1 like round 14's: the same amount of movement, near shapes soft, nothing sliding off its carrier, people still.

### Step 4. S2, the far scene

- The far screen rebuilt the same way from the same kit and scripts, at twice the screen and at screen size.
- This is the test of joining: side by side through a door, above and below through a ladder, tall beside low.
- Rooms of a kind that has no painted fittings yet may show bare architecture. List them.
- Say plainly what survives at this size and what turns to noise. Can you tell which figure is the lead?

### Step 5. Look before he does

- One sheet, `pick-scene1.png`: each capture beside its scene, with enlargements of a door between two rooms, a ladder through a floor, a tall room beside a low one, the lead, and the edge where rooms meet the solid.
- The room-rules table for S1 and S2. Your own list of what looks wrong.

## Out of scope

`src/` and anything that ships; the fog and what the lead cannot see; the frame of the player's screen; animating figures; new rooms the game does not have; deep backgrounds (he wants them later, as a second kind of place); the barracks; changing the approved stone, arches, wood, ladders or richness. At most **eight** generations, for fittings the kit lacks (for example an oven, a tent, a cistern tank) and the solid between rooms. Say what each was for. No key is written into the repository, a prompt, a log or the chat. Nothing specific to *Dungeon Crawler Carl* or *The Primal Hunter*.

## Checks

- `npm run docs:check` passes. Nothing outside `art/scene1/` and your stage note changes, apart from the merges.
- The round 14 structural, placement and plan checks run on both scenes, with the plan taken from the game.
- The plan overlay for S1 and S2. The misfit table. The loop decodes and its fixed anchors do not move.
- Numbers describe; they do not decide. If a picture passes and looks wrong, say so.

## Report

One commit, pushed. Lead with a plain answer to the fun question. Then: the seed and commit, the pictures, the misfit table, the rule table, what you chose for the solid between rooms, generations used and for what, and what your own eye finds wrong. Do not call anything accepted; the director decides.

## Assumed by the planner (not the director's words)

- That "an actual scene" is one close screen and one far block of the normal floor, not the proving floor.
- Fog lifted; the player's frame left as the game draws it.
- That the game's plan wins over the kit's proportions, and misfits are reported, not hidden.
- The two mends to AG2. He marked nothing wrong in it.
- The solid between rooms as quiet dark masonry or rock.
- Twice screen size, eight generations, and every number.

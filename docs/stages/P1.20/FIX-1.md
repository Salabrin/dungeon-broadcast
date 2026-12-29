# P1.20 fix round 1: a press on the fog, a way round, and a fog that reads

For the existing builder conversation. Branch `stage/p1.20-sight`, continued from `005fb79`. His words and the count behind item 1 are in [PLAY-1](PLAY-1.md); the review's findings are in [REVIEW](REVIEW.md).

## His words

2026-12-29, after playing: "Left clicking on the fog should move the character to the closest known location at a walking distance  - currently it's a mixed bag, sometimes tapping on a fogged room moves you to the point in the room above it instad of the door next to it"

"Otherwise agree with your notes" (the review's findings 1 to 5).

## Scope

### 1. A press on a place she has not seen (his note)

Today such a press goes to the known walkable place nearest the pressed spot in a straight line. Storeys stack, so that is often the floor above or below the fogged room, through masonry she has already seen.

The rule from now on, for a press on a patch she has not seen:

- Take the known walkable places she can walk to, nearest the pressed spot first, as today.
- **Leave out a place when the straight line from her eye at that place (her eye height above the place, as sight uses) to the pressed spot crosses a wall, a floor or a thin floor that she has seen.** "Has seen" means the crossing lies in a patch her map holds, or against one. Use the same table of line kinds that stop sight.
- A shut door never counts as in the way. A door is a way in.
- Nothing she has not seen may count. The rule reads her map and the lines in known patches, never the rest of the floor.
- She goes to the first place left. If no place is left, today's rule stands (the nearest she can walk to).
- She walks there and stops. A press on the fog never opens a door; pressing the door itself opens it, as now.

A press on a place she knows is unchanged.

Counted on this floor before briefing (3,925 presses on the fog over the walker's tour): mean walk still left to the pressed spot falls from 22.0 to 19.8 steps; presses that end 5 steps or more worse than the best of four rules tried fall from 1,558 to 676; 963 presses that today end on another storey end on the storey pressed.

### 2. Something in her way (review finding 1, the planner's own rule)

The brief said walking bodies are not gone round, and a press past the file in the clan hall ends "Blocked" for ever. Replace that with:

- She plans as now (round the standing enemies she sees, not the walking ones) and sets off.
- **When a body stops her, she keeps the order.** She looks at once for a way round every body she sees at that moment, walking ones too, over ways she knows. If there is one she takes it.
- If there is none she waits where she is and tries again every `RULES.blockedRetry` seconds (0.5), first the plain way, then the way round, until she moves or a new order replaces this one.
- "Blocked" shows only while she is waiting, and goes when she moves again.

### 3. How far she sees (review finding 2)

`provingSight.range` becomes **8**, from 14. Reach 3 and half-angle 60 stay, and so do the three fields. Counted: a barracks room seen from its doorway falls from 99.6% to 65%; the walker's tour in the dark goes from 33 to 51 presses in the same 165 seconds; the clan hall and the boss chamber show less than 5% from their doors either way. Reference: Dungeon Crawl's `LOS_DEFAULT_RANGE` is 7 squares. This is a planner's number for him to judge by playing.

### 4. Three states that read (review finding 3; drawing only)

On the live build a back wall in sight is (49,56,73), remembered (30,35,45) and never seen (16,19,25): remembered sits 16 levels of brightness above never seen. Make never seen near black (about (8,9,12)) and, if it helps, take some colour out of remembered places. Aim, measured on the way-in room's back wall in a capture: remembered at least 25 levels of brightness above never seen and at least 15 below in sight. Report the three values.

### 5. The fog's edge (review finding 4; drawing only)

Soften the stepped edge **towards the known side only**. A patch she has not seen stays fully covered: the review's check that every unknown patch is exactly the never-seen colour must still pass.

### 6. The phone header (review finding 5)

At 390 wide the proving floor's header takes at most two rows by default. The three sight fields and the watch buttons can sit behind one control there. Nothing changes at desk width.

### 7. The capture that fails by timing (review finding 7)

`tools/shot-proving.mjs` reads the "Blocked" label and then, in a second call with the game running, her gap to the brute. Pause before reading, or read both in one call. Item 2 changes what that moment means; say in Results what the check asserts now.

## Out of scope

Enemies that see, notice or chase, and the rule keeping two enemies off one spot (P1.21). Presses on known places. Area names over the fog (finding 6). Fights. The old floor.

## Checks

- Rules tests for item 1: a fogged room with a known shut door beside it and a known room above it, pressed in its middle, ends at the door's near side and the door stays shut; a press where every known place is cut off falls back to today's answer; a wall she has not seen between a place and the press does not rule the place out.
- Rules tests for item 2: from the hall door, a press on the hatch 34 steps along the floor arrives (today 2,904 presses in five minutes never do); with no way round she waits and arrives once the body has gone; a new press replaces a waiting order.
- The walker in the dark still finishes the tour at range 8; report presses and seconds. The ten-minute walk still breaks nothing.
- `npm test`; `npm run bot 30` and `npm run floors` identical to before; a build with `VITE_WORKBENCH=0` holds none of the proving floor.
- The `p119-proving` capture suite passes three times in a row. Read the PNGs at 1440 and 390 for items 4 to 6.
- Name every assertion that moved.

## Results

(The builder fills this in on the stage branch.)

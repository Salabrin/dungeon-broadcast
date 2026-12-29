# ART.C1 round 14, the planner's review

Codex's round 14 is `47bc407` on `stage/art.c1-concept`: `art/concept/round14/` with AG1 (straight on, with thickness, shadow and air), AG2 (the same room seen a little from above) and a seven second loop of each. Brief: [ROUND-14](ROUND-14.md). The director's note it answers: "the only thing I'm missing now is some depth. The scene looks extremely flat, with an almost orthographic perspective - I want the world to feel a bit more alive, to make it feel like it's more of a real chamber/room".

## What was checked, and how

- **Scope.** The work commit touches only `art/concept/round14/`. Nothing under `src/`.
- **The pictures.** AF1, AG1 and AG2 at full size; twelve regions of AG1 and AG2 enlarged two to three times (supper, window, gate, stair, hanging walk, the watch, a pier and niche, the west door, the right end, both ladders, the near hook, the chest).
- **The plan.** Pixel comparison of AG1 with AG2 along the front edge of each floor and over three figures: the walk's edge and the ground kerb are identical, the two deck edges differ by 1 to 3.5% (light), the figures are in the same place. So the layout the game uses did not move.
- **How much AG1 changed.** Against AF1, 1.9% of AG1's pixels differ by more than 40 levels and 18% by more than 12.
- **The loops.** Both decoded: 112 frames, 62 ms each, 1200 × 674. The camera's drift measured per frame: 72 px each way, no vertical movement. With the drift cancelled, a map of what moves against the room: dust in the window light, the pennant, the lamp's glow, steam, the washing, the near hook. Nothing fixed slides against its carrier. Every 8th frame of each looked at.
- **Measure.** The planner's own: AG1 calm 11.5%, busy 37.8%, mirror 0.286; AG2 8.0%, 38.5%, 0.251. They agree with Codex's.
- **Not rerun:** Codex's scripts and its 235 shadow projections. Not read: its check overlays, other than by name.

## Finding

**AG1 is a small change.** Piers have a side face and a soft shadow, the window throws a shaft with dust, the bunk casts a shadow, a hook and a bracket hang near the camera out of focus. Floors are still edge on. The planner expects the director would still call it flat. The window is duller than AF1's bright frost.

**AG2 is a real change.** Bench, table and cook stand at different distances on one floor; the wall reads as set back. The people stand on the front edges, where the plan has them.

**Wrong in AG2:**

1. **Things on the wall go behind the floor above.** Seen from above the wall rises 36 px on screen, so what sat just under a floor is now covered: the gate has lost the crown of its arch, the upper niche's crown touches the hanging walk, the washing line's bar lies on the deck's edge, the wall lamp's plate is cut. One cause, four places.
2. **The stair reads as a stack of blocks.** Each tread's top is 36 px tall on screen and the rise is about 37, so the tops fill the whole step.

**In both:**

3. **Nothing can be seen beyond the wall.** The niches are blind, the window frosted, the gate dark. The far plane the brief asked for is not visible.
4. **The near shapes are blurred**, which nothing else in the picture is, and there are only two.
5. **Motion is slight:** light, dust, steam, cloth. People do not move (as briefed).

## Proposed for the next round (assumed until the director marks)

- In the view from above, set out openings and wall fittings with headroom: nothing on the wall within the rise of the floor above it. This would sharpen [ROOM-RULES](ROOM-RULES.md) rule 17 and rule 13.
- A stair's depth is its own number, less than a deck's, so its treads read as boards.
- At least one opening that shows something beyond (a clear pane, an open arch onto a further room).
- The near shapes sharp or soft, more or none: his choice on the marking page.

The marking page is round 15. Codex chose AG2; so does the planner, with 1 and 2 mended. Neither is the director's choice.

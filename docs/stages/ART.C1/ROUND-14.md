# ART.C1 round 14: the hall as a chamber

Brief for the builder, EXISTING concept conversation, branch `stage/art.c1-concept` (after `892ef6e`). Output in `art/concept/round14/`. Nothing under `src/`. Read [the room rules](ROOM-RULES.md) first; rule 17 is new today. The planner's review of round 13 is in [REVIEW-ROUND-13](REVIEW-ROUND-13.md).

## What Gilad said about round 13 (his words, 2026-12-29)

- AF1, the hall with four wide arches: **Love**. AF2, six arches: **No**.
- The arches: "Yes, the arches are right now". How many: "Four wide arches, as in AF1". Next: "One more room round first".
- "This is looking good, the only thing I'm missing now is some depth. The scene looks extremely flat, with an almost orthographic perspective - I want the world to feel a bit more alive, to make it feel like it's more of a real chamber/room"

**Decided by him:** AF1 is the hall. Its arches, stone, wall, wood, ladders and the amount of detail are right. Change none of them. This round adds depth and life to AF1 and nothing else.

## The planner's reading (looked at in `round13/source/af1.png`)

AF1 is drawn as a builder's front elevation, and that is why it reads flat:

- Every floor is seen exactly edge on. No floor, deck or table shows its top.
- The wall stands directly behind the people. Piers and arches barely stand out from it and throw almost no shadow on it.
- Window, niches and gate are shallow. Nothing is seen beyond the wall, and nothing stands nearer than the people except the chains.
- Brightness and sharpness are the same at every distance. Light is painted on the wall; none crosses the air.
- Nothing moves.

## How side-view games do it (fetched today; quotes are from the pages)

- **Planes that move at different rates.** Hollow Knight's rooms are "split into three layers: the foreground, the middle ground, and the background.", and "the foreground details are frequently black silhouettes" ([The Art of Hollow Knight](https://medium.com/3d-environmental-art/the-art-of-hollow-knight-f4c05dda3882)). Its world has real depth behind the flat play: "Sometimes this third axis can be used to create layered visual depth effects." ([80.lv, 2025](https://80.lv/articles/hollow-knight-silksong-s-game-world-isn-t-actually-2d)). Jesse Eisenbart: "move different layers of a background at different speeds" ([Return devlog, 2021](https://jesseeisenbart.itch.io/return-alpha/devlog/384936/return-devlog-02-creating-visual-depth-in-a-2d-pixel-world)).
- **A floor you can see the top of.** Ale Abbey, a side-view cutaway of rooms like ours, added depth to a room with "a circular perspective distribution of the tiling", "a fading to dark of the tiling near the side edges of the floor" and "a bit of "thickness" on the side view cut of the floor", and plans "a tiny bit of parallax effect to the dark silhouettes framing each room" ([Hammer & Ravens, Ale Abbey news 65](https://www.moddb.com/games/ale-abbey-in-hops-we-trust/news/somethings-brewing-in-the-abbey-65)). The general name is an oblique view, where "the viewpoint is rotated slightly to reveal other facets of the environment." ([Wikipedia, 2.5D](https://en.wikipedia.org/wiki/2.5D)).
- **Faces that turn away from the viewer.** Wulverblade keeps flat pictures and gives each face its own treatment: "All faces that point toward the camera translate/parallax based on their perceived depth." Side walls are scaled and floors sheared ([Evan Doody, 2015](https://wulverblade.com/faking-3d-perspective/)).
- **Light that shows shape.** Adam Saltsman on side-view tiles: "pick a consistent light source to guide your shading of the finer details." and "Color and contrast both help establish depth and clear play boundaries" ([Game Developer, 2009](https://gamedeveloper.com/art/sexy-tiles-sidescrollers)). Keith Duke-Cox on lighting flat art: it can "add a sense of depth and weight to objects" ([Game Developer, 2018](https://gamedeveloper.com/art/adding-depth-to-2d-with-hand-drawn-normal-maps-in-i-the-siege-and-the-sandfox-i-)).
- **A real 3D room.** Fallout Shelter is described by Unity forum posters as "Flat 2D paper doll character in full 3D environment." ([Unity Discussions](https://discussions.unity.com/t/fallout-shelter-rooms/147842)). Not proposed here: it needs 3D rooms, and a vanishing point per room does not tile to any width.

The planner's own knowledge, not fetched: distant things losing contrast and sharpness ("atmospheric perspective") and visible shafts of light are painters' standard depth cues.

## Scope

**Step 1. Depth as data.** In `kit.json` every plane and part gets a written depth in steps behind the line the people walk on: the play line is 0, the wall is one number for the whole room, things set into the wall are further, things in front of the play line are negative. Loose things say where they stand between the play line and the wall. Nothing else in the layout changes.

**Step 2. Thickness and shadow (script, on the approved pictures).** From the depth table and the room's planned lights:

- Each pier, arch, deck, bracket, piece of furniture and person throws a soft shadow on what is behind it, moved and softened by the distance between them.
- Each pier shows a narrow shaded side face; each arch shows its underside; window, niches and gate are set in deeper, with a visible side and a sill, and the far picture behind them.
- The approved stone is not repainted. Shadow and light are laid over it.

**Step 3. Air.** One function of depth: the further back, the dimmer, softer and lower in contrast, a little cooler in the cold light and warmer in the lamp light. The window sends a shaft of light across the room with dust in it. The lamps have a soft glow in the air. The people stay crisp (rule 10).

**Step 4. Nearer and further.** A near plane, in front of the people: two or three dark, soft shapes at the edges of the picture, each a real thing with a carrier (a hanging chain and hook, the edge of a pier, a beam end). They never cover a person, a ladder, a door or the stair. A far plane wherever an opening looks through.

**Step 5. Two halls to choose from.** Everything in AF1 stays where it is.

- **AG1, relief and air.** Steps 1 to 4 on the front elevation as it is.
- **AG2, seen a little from above.** Steps 1 to 4, and every walking surface shows a band of its top running back to the wall: flagstones on the ground, plank tops on each deck and on the hanging walk, the top of the stair treads. The wall stands at the far edge of the band, so piers, gate and wall furniture rise by the band's height and the people stay on the front edge, at the plan's line. Side walls show a sliver at the room's ends. Parallel lines stay parallel (an oblique view, no vanishing point), so every part still tiles to any room width.

**Step 6. A short loop.** `loop-ag1.webp` (and `loop-ag2.webp` if AG2 is built by layers that allow it), six to eight seconds, looping, made by script from the layers: the camera drifts a few steps left and right; the near plane and the far plane slide against the rest (parallax); lamp light flickers, dust drifts in the shaft, the pennant, the washing and one chain sway a little, steam rises from the pot. Only the near plane and the far plane slide. Wall, piers, decks, brackets and everything fixed to them move as one, so nothing leaves its carrier (rule 2).

## Out of scope

`src/`, the barracks (AE2 stays as loved; it gets the chosen treatment in a later round), stone colour, the wall field, wear, richness, the arches, ladders, the plan, new rooms or characters, people's animation. At most **four** generations (expected: floor and deck tops for AG2; reveals and returns for openings and piers; near-plane shapes only if existing parts will not do; one spare). Say what each was for. No key is written into the repository, a prompt, a log or the chat.

## Checks

- Every round 13 check still passes for both halls (AG2's own floor band excepted where a check measures the floor line; say which).
- New: every part has a depth; each shadow's offset follows the depth difference and the nearest light; mean contrast per plane falls from the play line to the far plane; no near-plane shape covers a person, a ladder, a door, the gate or the stair; in the loop, no fixed part moves against its carrier.
- The plan check is unchanged: people's feet, ladders and stair are on the plan's lines in both halls.
- Everything added works for a room of any width from 11 to 90 steps and any whole number of storeys; say how.
- `git diff --stat` shows only `art/concept/round14/`. Logs go to `artifacts/`.

Numbers in this brief describe the intent. They are not targets to hit by other means: if a figure passes and the picture still looks flat, say so.

## Report

One commit. `pick-kit7.png` with AF1, AG1 and AG2 at the same size, and close-ups at 3× of: one pier with its shadow, the window with its shaft, the gate, one deck edge, the near plane. The loops. The table of rules against pictures, seventeen rules now. What your own eye still finds wrong, and which of the two you would choose. Do not call anything approved; the director decides.

## Assumed by the planner

- That "depth" means these cues, and that seeing two versions is the quickest way for him to choose between a relief and a view from above.
- That an oblique view suits the kit better than true perspective.
- That "more alive" is ambient motion and light in the air, not more people.
- That shadow and haze laid over the wall do not count as changing the approved stone.
- That the camera will pan in the game, so sliding planes will be seen (it scrolls and zooms today).
- Every number.

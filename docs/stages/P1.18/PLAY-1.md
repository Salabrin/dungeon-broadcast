# Play notes after P1.18 (the director, 2026-12-28, 1:37 AM)

Given after playing the build with P1.6 to P1.18 on the play link (footer `ce090bb (2026-12-27 23:09 UTC)`), with the watch tool. His words, in full and unchanged:

1. "Movement isn't smooth. Feels like there's a lot of stuttering and teleporting, for both player movement and enemy movements. For instance, when you walk into a room you get teleported inside instead of walking through the door. Enemies sometimes teleport around a room instead of behaving physically. Let's fix these issues."
2. "Line of sight is binary instead of following a physical cone (how it'd typically be done in this kind of game, right?). That is, you can't see a part of the room, once you see it you see the entire thing. Let's make it more classic here, do some research"
3. "Let's work on layouts. Everything is too cramped and small. Rooms need to be way bigger, both taller and wider by significant margins, with mutliple things happening within one room. More variety in room types. Bigger floors. For inspiration, go through floor designs in DCC. See if we can find some inspiration there."
4. "Enemies sometimes stack, again not behaving physically. This is a recurring point, I don't want node based, stilted movement, stacking items and enemies, etc. I want physical behavior."
5. "Let's put on a UI/UX/DX hat and redesign the top bar. It's becoming overflowing with buttons and toggles with no clear logic on arrangment, order, heirarchy, UI. Let's see what we need to consolidate into submenus, menus, enable/disable on dev mode, etc. Let's fold this work into a wider UI/UX exploration for the entire screen (not touching the dev tool, player facing menus). Do deep research into how games solve similar UIs."
6. "I want to start looking into a graphical overhaul. Not the end-game yet, just a face lift so we're not using code drawn sprites and flat shading and lighting."

And: "Suggest which of these tasks we should break off into a separate planning conversation (probably for UI/UX and art direction?)"

## How the planner read them (told to him the same night; none is approved yet)

- Notes 1, 2, 3 and 4 are one piece of work on how space is modelled. Today a room is a short row of steps, things stand on steps, and a room is seen whole or not at all. The planner proposed to research and propose one model (free positions with body sizes so nothing overlaps, sight by rays against walls and doors, room and floor scale), put its choices to him as cards, and then cut it into stages. Whatever in note 1 is a fault of drawing alone is separated out first.
- Note 5 (the player's screen) and note 6 (an art face lift) were proposed as two separate planning conversations. The art one takes the room scale from the space work before any asset is sized.
- Note 3's source of inspiration falls under the limits on content in [AGENTS](../../../AGENTS.md): its floors can be studied for how they are scaled and varied, as principles; nothing specific to it goes into the game.
- Whether P1.6 to P1.18 are accepted as the base and merged was put to him as a card the same night.

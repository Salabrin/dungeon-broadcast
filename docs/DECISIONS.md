# Decisions

One line each, newest first within a section. "Decided" came from Gilad in his own words. "Assumed" was chosen by an agent to keep moving; it is reversible and waits for him to confirm or change. When Gilad rules on an assumption, move the line.

## Decided by Gilad

- 2026-12-08 (comment on the mocks): board 1b is approved: a level plate per enemy, levels read by Perception, and the enemy tooltip. The planner reads this as including rule A, the board's recommendation (reading = Perception, plus scouting skill once the room is scouted, against a number per kind of creature). The numbers are not tuned.
- 2026-12-08 (comment on the mocks): rooms without names are done as option C: about six families, each with a wall treatment and a few props.
- 2026-12-08 (comment on the mocks): intuition is shown as option C, in the room itself (a glint on things worth searching, arrows at a door), and hidden exits and the like are exposed in the same language.
- 2026-12-08 (comment on the mocks): clutter and searched are shown as option A, things in the room. A search opens the containers one by one, and an item that is found drops out of its container onto the floor.
- 2026-12-08 (comment on the mocks): equipment slots are tried as option B, the pack shape as the socket, over the matching body part.
- 2026-12-08 (comment on the mocks): the enemy level is tried as a number plate, one per enemy and not one per group; whether Mara can identify a level depends on Perception, so sometimes she cannot; enemies get a tooltip with more stats once successfully scouted. The rule for reading a level is open (two options on board 1b of the mocks).
- 2026-12-08 (after playing P0.5, second note): one way to mark a wall that can be broken through, the new mark between the rooms; the old cracked icon on the back wall goes. The "+number" on a pack tile is removed unless it is bigger than the equipped item's (tile label only, the tooltip keeps it). No standing mark on every room that holds an enemy: a mark only when something moves, for a beat, then it animates out.
- 2026-12-08 (after playing P0.5): show, do not write. The level estimate sits above the enemy, not in the room text. Equipment slots take the shape of their equipment family, still over the matching body part. Room states such as cluttered and searched are shown and not written. Intuition is shown on Mara, perhaps as a bubble above her. Room names come off the map and simple generated graphics imply what a room is for. How each is drawn is open: options and references in [the note](reference/RESEARCH-2026-12-08-map-readability.md).
- 2026-12-08 (before P0.5 was sent): three rules for obstacles. There is always a viable path forward that does not require a tool the player might not have; going back for stamina, or it taking longer, is fine. Specific gear is needed for specific types of obstacle, or in some cases the action can still be done without it but takes a lot more time. A barricade under attack is clearly indicated.
- 2026-12-08: walls and rubble come first: knocking through walls, barricades and rubble on routes are built before bigger rooms (halls and shafts), which follow as their own stage. Chosen from four options on the planner's card.
- 2026-12-08: wanted: directions where Mara must dig or excavate to get through, as the pickaxe does now, and bigger rooms, perhaps made by knocking down or building walls and ceilings instead of excavating whole rooms.
- 2026-12-08: the Oxygen Not Included research ([note](reference/RESEARCH-2026-12-08-oxygen-not-included.md)) is filed and comes back when the settlement is designed.
- 2026-12-08: P0.4 is accepted ("P04 is approved").
- 2026-12-08: P0, P0.1, P0.2 and P0.3 are accepted ("Stages so far are accepted").
- 2026-12-08 (after P0.3): loot drops onto the floor of the room where it is won; hovering shows its tooltip and tapping collects it, and when the pack has no room the item hops and says so. Movement out of sight can be heard as a rustle, with no hint of what or how many, at a distance set by Perception. Secret passages exist and are found only by searching, and only with enough Perception.
- 2026-12-08: the inventory is the shape pack (option B of the mocks): items take up room and must be fitted in. This settles the "if the shape pack is chosen" lines below.
- 2026-12-08: a rarity ladder for items, and effects that depend on which items sit next to each other in the pack, are both wanted. No stage yet ("we'll get to that at some point").
- 2026-12-08 (P0.3, if the shape pack is chosen): item tooltips use the full card: fixed sections for name, kind line, footprint, headline number, extras, change if worn, and controls as key caps (option 1 of the mocks).
- 2026-12-08 (P0.3, if the shape pack is chosen): turning a held item accepts every input players usually reach for: R, right-click and a press of the middle button, and whatever else is common.
- 2026-12-08: the character has leg and foot slots, jewellery slots, a belt slot that lets her carry more draughts, and one-handed weapons, two-handed weapons and shields. The slots are drawn over the matching part of her body, following games such as Path of Exile 2 and Diablo.
- 2026-12-08: "Merge all" is a convenience that starts locked and is earned later (a skill, a passive, a piece of gear or the settlement).
- 2026-12-08: Codex builds, Claude plans and reviews, Gilad directs. (Claude built P0 itself after misreading "the suggested pipeline"; that was Claude's error, not a decision.)
- 2026-12-08: Build in TypeScript for the browser.
- 2026-12-08: It must be possible to ship as a Windows program on Steam (planned through a desktop wrapper).
- 2026-12-08: Moving and fighting cost stamina. Crossing a floor should take time and involve strategy, not rapid clicking.
- 2026-12-08: Scouting is necessary before a room's details are known.
- 2026-12-08: Floors are significantly bigger than the 12-room mock, and more horizontal than vertical.
- 2026-12-08: The view is the side-cut floor: rooms in cross-section, connected to each other, sometimes over more than one storey, with rooms that can be dug out with the right tool.
- 2026-12-08: Start with the smallest playable thing and iterate: one floor, one character, basic gear, levels, enemies and exploration. More than menus and text.
- 2026-12-08: Keep live documents small, give every stage a play link, and carry over what was learned on IdleLauncher.
- From the brief (2026-12-08): the dungeon is a broadcast; an audience rewards under-levelled and oddly dressed parties with items that cannot be found otherwise; the main character and named companions get adaptive classes and skills, recruits use templates; a settlement layer is wanted later. Nothing specific to *Dungeon Crawler Carl* or *The Primal Hunter* may be used.

## Assumed, waiting for Gilad

- 2026-12-08 (P0.6): the six families are fire, water, stores, living, work and holding, as looks only. The numbers for reading a level: rat 1 to warden 5; meet the number for a range, beat it by 2 for the exact level. A still group is seen as dark figures only from the next room; farther off only movement shows, as a ripple that fades (the planner's recommended answer to an open card). Pack tiles hide "+0", show "+N" from 1, and show an up-arrow when an item beats what is worn. A cracked wall is one more row of the obstacle table.
- 2026-12-08 (intuition shown): a room sensed as empty shows its containers dull and cobwebbed. A draught is a shimmer on the wall that hides the passage, which reveals the wall, so a pickaxe can open it without the Perception.
- 2026-12-08 (searching shown): a search keeps its total time and cost, split across the room's containers. A bare room has nothing to open but can still be searched for a passage; once searched it gets a small mark on its floor line.
- 2026-12-08 (slot shapes): an empty slot shows its family's first shape as a dashed outline; a worn item shows its own shape filled, so the socket changes with the item and families are not redrawn to nest.
- 2026-12-08 (P0.5): every place where two rooms touch without a door is a wall Mara can knock through with a pickaxe, except walls of the gate and of sealed rooms; a knock-through costs one use, 20 seconds and 30 stamina and makes a doorway or a ladder hole, and it may open onto a room she has never seen. About 3 doors or ladders a floor start under rubble: one closes a side pocket of at least 2 rooms, the rest sit on the short side of a loop; rubble is cleared by hand (40 seconds, 40 stamina) or with a pickaxe (one use, 10 seconds, 20 stamina). A barricade across a doorway costs 1 supply crate and 8 seconds, turns patrols back, holds a hunter for 20 seconds and then breaks; Mara takes her own down in 4 seconds and gets nothing back. Digging is loud: hunters within 3 rooms come to look. A basic pickaxe has 3 uses, up from 2, and leaves the pack when used up. Rubble, which hands can clear, may block the only way to the gate once a floor; a wall never does. Only one tool exists in P0.5; obstacles are a table so that more tools are added as rows. Mara knows a barricade is under attack at any distance, shown by a shaking barricade with a bar and a warning line that stays on screen.
- Every rule and number chosen by an agent for P0 to P0.4 stands as built. Gilad accepted those stages by playing them and has not ruled on the lines one by one: [history](history/DECISIONS-2026-12-08.md).
- 2026-12-08: Fights resolve by themselves; the player's only input during one is to retreat.
- 2026-12-08: Pause, 1×, 2× and 4× speed buttons exist as a testing aid. Whether the real game has them is open.
- 2026-12-08: "Mara", "The Undercroft", all room, enemy and item names, and the repository name are stand-ins.
- 2026-12-08: Phaser 4 draws the map, ordinary HTML draws the panels.

# Decisions

One line each, newest first within a section. "Decided" came from Gilad in his own words. "Assumed" was chosen by an agent to keep moving; it is reversible and waits for him to confirm or change. When Gilad rules on an assumption, move the line.

## Decided by Gilad

- 2026-12-08: the Oxygen Not Included research is filed and comes back when the settlement is designed. Of more interest now: directions where Mara must dig or excavate to get through, and bigger rooms, perhaps made by knocking down or building walls and ceilings instead of excavating whole rooms. Still an idea, not yet a decision to build.
- 2026-12-08: P0.4 is accepted ("P04 is approved").
- 2026-12-08: P0, P0.1, P0.2 and P0.3 are accepted ("Stages so far are accepted").
- 2026-12-08 (after P0.3): loot drops onto the floor of the room where it is won; hovering shows its tooltip and tapping collects it, and when the pack has no room the item hops and says so. Movement out of sight can be heard as a rustle, with no hint of what or how many, at a distance set by Perception. Secret passages exist and are found only by searching, and only with enough Perception.
- 2026-12-08: the inventory is the shape pack (option B of the mocks): items take up room and must be fitted in. This settles the "if the shape pack is chosen" lines below.
- 2026-12-08: a rarity ladder for items, and effects that depend on which items sit next to each other in the pack, are both wanted. No stage yet ("we'll get to that at some point").
- 2026-12-08 (P0.3, if the shape pack is chosen): item tooltips use the full card: fixed sections for name, kind line, footprint, headline number, extras, change if worn, and controls as key caps (option 1 of the mocks).
- 2026-12-08 (P0.3, if the shape pack is chosen): turning a held item accepts every input players usually reach for: R, right-click and a press of the middle button, and whatever else is common.
- 2026-12-08: the character has leg and foot slots, jewellery slots, a belt slot that lets her carry more draughts, and one-handed weapons, two-handed weapons and shields. The slots are drawn over the matching part of her body, following games such as Path of Exile 2 and Diablo.
- 2026-12-08: P0.2 is approved as briefed: Perception as sight range (base 2, +1 from the lamp cap) showing presence but not detail, with remembered rooms dimmed; sit, patrol and hunt behaviours, movers allowed into cleared rooms but never camps; Intuition as its own skill with hunches that are always true. The numbers stay tunable.
- 2026-12-08: the asks after P0.1 run as two stages, P0.2 then P0.3 (the pack). Codex builds P0.2 while the inventory is still being chosen.
- 2026-12-08: "Merge all" is a convenience that starts locked and is earned later (a skill, a passive, a piece of gear or the settlement).
- 2026-12-08: inventory: leaning towards the shape pack (items take up room and must be fitted in). Not final; he asked for hover information, drag and drop and floor pickup in the mocks before deciding.
- 2026-12-08 (after P0.1): wanted next: fog of war by a Perception stat; enemies that move, with a behaviour per kind and some that never move; consumables for each thing that runs down; an intuition mechanic that says "search here", "do not bother" or "something good that way"; walking by the shortest line through a room; a classic inventory with body slots, pack slots and packs that add slots; discarding items; merging items later, in the manner of NGU Idle.
- 2026-12-08: Add a "search room" action in P0.1, with room marks: each cleared room can be searched once for time and stamina, and rooms show as bare, ordinary or cluttered so that searching is a choice. (Time, stamina and odds in the brief are still assumed.)
- 2026-12-08 (after playing P0): the scroll wheel zooms; a pickaxe has limited uses, with better and repairable ones later; scouting has a chance to trigger the encounter, improved later by scouting and stealth skills; health and stamina restore faster at camp for now; floors need more forks and less of a single line.
- 2026-12-08: Codex continues from the P0 build Claude made; it is not rebuilt. Codex does the tuning from Gilad's play notes and every stage after.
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

- 2026-12-08 (P0.4, by the builder): the side pouch is a one-cell floor pickup. Collecting it opens its two columns. This applies the floor-loot rule to the P0.3 expansion.
- 2026-12-08 (P0.4): supply crates are still collected automatically. Tapping loot in another room walks Mara there first. Hearing reaches Perception + 2 rooms; only groups that move make a rustle; a rustle in a never-seen room shows a mark with no outline. Two passages a floor, both shortcuts, needing Perception 2 and 3; a search that falls short reports a draught and may be repeated; a found passage is an ordinary door, for enemies too. The in-sight label "Movement" becomes "Occupied".
- 2026-12-08 (P0.3, by the builder): merging pickaxes adds the gained levels to the surviving tool's remaining uses. The side pouch opens its two columns as soon as it is found. D drinks the hovered pocket or pack draught.
- 2026-12-08 (P0.2, by the builder): when several extras are in hunch range, prefer the pickaxe, then gear, then a cracked wall; equal choices favour the nearer room.
- 2026-12-08 (P0.3 draft brief): the clock keeps running while the pack is open. Things left on a floor stay in that room. A side pouch found by searching adds 12 cells. Draughts stack to 3 and are drunk mid-fight only from a belt pocket. A merge adds 1 to the headline number per level, to a cap of +3. New slots get one item each.
- 2026-12-08 (P0.3, if the shape pack is chosen): the other turning inputs are E, Space and wheel down for clockwise, Q and wheel up for the other way; a controller or touch screen gets an on-screen turn control when those are supported. "Change if worn" on a tooltip counts everything that would come off, so a two-handed weapon shows the armour lost with the shield. Until the rarity ladder is designed, P0.3 shows no rarity; the tooltip keeps the place for it.
- 2026-12-08 (P0.3): eleven slots: head, neck, body, belt, legs, feet, hands, main hand, off hand and two rings. A two-handed weapon empties the off hand and a shield takes a two-handed weapon off. Draughts are drunk from belt pockets: one without a belt, more with one. Different kinds of equipment may share a shape; kinds are told apart by picture and colour.
- 2026-12-08 (P0.3, if the shape pack is chosen): body slots are laid over a silhouette of Mara, each at its place (asked for by Gilad). Items have small irregular shapes of 1 to 5 cells that hint at the object and turn in four directions (he asked for more than lines and squares); one shape family per kind of equipment, growing with grade.
- 2026-12-08 (P0.3, if the shape pack is chosen): body slots sit beside the pack and gear is dragged between them. Controls are direct, as in other shape inventories: drag to move, right-click to wear or take off, a key or right-click to turn a held item, drop on a twin to merge, drop outside to leave on the floor. No side panel of buttons. Locked cells are shown as one hatched block with a lock.
- 2026-12-08 (P0.3, if the shape pack is chosen): a pickup goes straight into the pack when a gap of its shape exists; otherwise it waits on the room's floor as an outline until the player makes room or leaves it. Auto-pack is a convenience earned later, like "merge all".
- 2026-12-08 (P0.1): a basic pickaxe opens 2 walls; a floor has 3 cracked walls.
- 2026-12-08 (P0.1): scouting is noticed 20% of the time at skill 0, falling to 5% at skill 3; the enemies then strike first and the scout teaches nothing.
- 2026-12-08 (P0.1): a full rest at camp takes about 12 seconds.
- 2026-12-08 (P0.1): a fork means two ways forward that later rejoin, at least 3 rooms each, one shorter and harder; at least two per floor.
- 2026-12-08 (P0.1): the wheel zooms towards the pointer and dragging pans both ways.
- 2026-12-08: A floor is 14 rooms wide and 3 storeys deep with about 32 rooms, generated from a seed.
- 2026-12-08: Three states of knowledge before a room is cleared (unknown, detected, scouted). Scouting gives a level range that narrows with a scouting skill that grows through use.
- 2026-12-08: Health and stamina recover only while waiting in a camp. A camp costs 2 crates of supplies and supplies are scarce.
- 2026-12-08: Exhaustion (zero stamina) slows and weakens the character but never locks the player out.
- 2026-12-08: A knock-out costs a 12 second delay, half health on waking at the nearest camp, and the room resets. Nothing is lost for good.
- 2026-12-08: Fights resolve by themselves; the player's only input during one is to retreat.
- 2026-12-08: Found gear goes to a pack and the player chooses what to wear.
- 2026-12-08: Pause, 1×, 2× and 4× speed buttons exist as a testing aid. Whether the real game has them is open.
- 2026-12-08: A careful automated player takes about 16 minutes per floor. That is the current pacing target, to be tuned by play.
- 2026-12-08: "Mara", "The Undercroft", all room, enemy and item names, and the repository name are stand-ins.
- 2026-12-08: Phaser 4 draws the map, ordinary HTML draws the panels.

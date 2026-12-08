# Showing state on the map without words: references

Gathered 2026-12-08 for Gilad's notes after playing P0.5. Source material, not a decision. Mocks with three options per question: https://claude.ai/artifact/QHYFxLU7YKo2Gz59i1a2yE (sources in the project files under `mocks/map-readability/`). Lines marked (memory) were not confirmed against a page today.

## What Oxygen Not Included does

- **Rooms are not named on the map.** A room's type comes from the buildings in it, and "a room can only be one type" ([Room](https://oxygennotincluded.wiki.gg/wiki/Room)). The room overlay "displays fully enclosed rooms (F11)" ([Overlays](https://oxygennotincluded.wiki.gg/wiki/Overlay)); it tints each room and labels its type (memory).
- **Characters signal with pictures.** Duplicants show icons for needs and moods: hungry, sleepy, stressed, too hot, about to break something ([guide](https://www.gamepressure.com/oxygen-not-included/communicates-from-duplicates/z2c780)). The icons sit above their heads (memory). They do not speak in words.
- **State lies in the world.** Loose material is drawn as objects on the floor, and ordered work shows as an icon on the tile until done (memory).
- **No equivalent** for enemy levels (creatures have none; details are in a hover card, memory) or for gear slots on a figure (a duplicant's suit and clothing are rows in a panel, memory).

## Enemy level above the enemy

- Lord of the Rings Online colours a creature's name by its level against yours: grey 9 or more below, through white at the same level, to red 5 to 7 above and purple 8 or more ([wiki](https://lotro-wiki.com/index.php/Elite)). World of Warcraft does the same on nameplates and shows a skull where the level is too far above to display (memory).
- A skull beside the name for an enemy far above the player: Dragon Age: The Veilguard ([guide](https://www.gamepressure.com/dragon-age-veilguard/what-does-the-skull-symbol-next-to-the-enemy-name-mean/z011680)), Borderlands (memory).

## Gear slots shaped like the gear

- Diablo II and Path of Exile size each slot to its item (tall weapon, wide belt) and show a ghost of the item when empty (memory). Dark Souls and Elden Ring show a ghost icon in uniform boxes (memory).
- No game found that draws the slot in the item's pack shape. Shapes within one of our families do not nest (the lamp cap does not fit inside the colander), which a pack-shaped socket has to solve.

## Clutter and searched

- Resident Evil 2 and 3 remakes: a room is red on the map until all loot in it is collected, then blue ([guide](https://www.gamepressure.com/resident-evil-3-remake/colors-on-the-map-what-do-they-mean/zed1de)).
- This War of Mine: "icons on all objects of interest", and "objects have several visual states to indicate progress: debris crumbles as it is cleared, barred doors lose planks" ([analysis](https://gamedeveloper.com/design/learning-and-improving-upon-this-war-of-mine-a-ux-ui-analysis)).

## Intuition

- Picture bubbles above a character: The Sims, RimWorld, Oxygen Not Included (memory for the first two).
- A spoken line above the head when the character examines something: Don't Starve ([quotes](https://dontstarve.wiki.gg/wiki/Character_quotes)).
- A glint on things worth taking: Resident Evil, Zelda (memory).

## Rooms without names

- Fallout Shelter and This War of Mine show rooms with no labels; a room is known by what stands in it (memory).
- A tint and a sign per room type: XCOM's base view, Two Point Hospital (memory).

## Room actions

- This War of Mine: point and click, "supplemented with icons on all objects of interest"; "any started task is illustrated with a round progress bar and can be canceled by pushing the x icon" ([analysis](https://gamedeveloper.com/design/learning-and-improving-upon-this-war-of-mine-a-ux-ui-analysis)). The same article finds the door icons needless clutter.
- Fallout Shelter: a room that has produced something shows an icon to click; selecting a room shows its rush and upgrade controls ([guide](https://www.gamepressure.com/falloutshelter/interface-and-icons/z57a85)).
- Oxygen Not Included: orders for duplicants sit in the bottom right corner ([guide](https://www.gamepressure.com/oxygen-not-included/main-screen/z39cfa)); dig G, mop M, sweep K, cancel C, deconstruct X, prioritize P ([wiki](https://oxygennotincluded.wiki.gg/wiki/Controls)). Pick a tool, drag over tiles, the tiles stay marked until done; a 1 to 9 priority sits beside the active tool; a selected building opens a side panel with its own buttons (these three from memory).
- RimWorld and StarCraft: selecting something shows a row or grid of command buttons with hotkeys at the bottom of the screen (memory).
- Pie menus: The Sims "extensively utilized pie menus for player-directed interaction"; about 3 to 12 items fit; selection depends on direction, not distance ([Wikipedia](https://en.wikipedia.org/wiki/Pie_menu)).

## Viewers (first cut of the audience)

- Twitch: a red LIVE tag and a viewer count with a red dot on every live channel; chat is a right-hand column beside the player (from a [third-party description of its design](https://www.webdesignhot.com/design.md/twitch/)).
- Streamlabs overlay widgets ([list](https://streamlabs.com/stream-widgets)): viewer count ("to inspire sharing"), chat box, event list ("recent events like follows and subs"), goals ("visual goals for follows, tips, bits, and more"), tip jar, stream boss, emote wall.
- Hype meters: gauges that fill on viewer actions, "Reach the next tier before the countdown runs out!" ([Elgato widget](https://marketplace.elgato.com/product/hype-meter-0029bac8-b64f-4213-aa92-875b132b6737)). Twitch's Hype Train and Guitar Hero's rock meter (memory).
- Games about being watched: Streamer Life Simulator 2, "the decisions you make during the stream will affect your viewership" ([store page](https://store.steampowered.com/app/2890830/Streamer_Life_Simulator_2/)); Content Warning gives views only after the footage is uploaded and "you don't get any feedback on why" ([guide](https://dotesports.com/content-warning/news/how-to-get-more-views-in-content-warning)), which is the opposite of what a first cut here needs; Showgunners ties fame to sponsors who give "a permanent buff you unlock from three options" at milestones ([review](https://godisageek.com/reviews/showgunners-review/)).
- Oxygen Not Included has no audience; its top-bar vitals with a breakdown on hover and a reports screen with graphs are the nearest shape (memory).

## Fog of war: seen, scouted, remembered

- Warcraft: unexplored areas "are represented by a blackened shroud"; "grayed areas have been explored but are not currently within sight range", and "only the terrain and any buildings standing at the time are known in these locations" ([wiki](https://warcraft.wiki.gg/wiki/Fog_of_War)).
- StarCraft II: out of sight "the map area reverts to a darker shade and any information about units is removed" ([Liquipedia](https://liquipedia.net/starcraft2/Fog_of_war)).
- Darkest Dungeon: "unexplored, non-scouted rooms, which may contain anything or be empty" have their own icon; scouting is what tells you what a room or corridor holds ([wiki](https://darkestdungeon.wiki.gg/wiki/Dungeon_map)).
- So grey terrain with nothing in it is the standard look for "layout known, contents unknown". The usual trigger for it is "seen earlier", where anything in sight is shown in full; using it for "seen but not scouted" follows Darkest Dungeon's rule more than the strategy games'.

## Opening a gift chest

- The stages designers describe are anticipation, a tell of the rarity by colour, then the reveal ([PC Gamer](https://www.pcgamer.com/behind-the-addictive-psychology-and-seductive-art-of-loot-boxes)). Overwatch: discs fly up trailing their rarity colour, "seeing purple or gold you start to think about what specific legendary or epic you've unlocked". Hearthstone: cards glow by rarity before the flip, the player chooses the order, and "we need to keep it concise", about two seconds. Counter-Strike: skins scroll past "slot machine-style"; "a moderate frequency of near-misses encourages prolonged gambling".
- Six steps of a card reveal: start, summon, preview ("highlight rare cards before they flip over"), reveal, summary, repeat ([N3TWORK](https://medium.com/n3twork/choreographed-emotion-6-steps-to-a-great-card-reveal-ux-a6e6bb8487dd)).
- Vampire Survivors pauses everything for its chest: "lights swirl, a jingle plays, and the game hands you an upgrade", in a few seconds ([article](https://www.thexboxhub.com/the-treasure-chest-trick-behind-vampire-survivors/)).

## Planner's recommendations (not decided)

1. Level: a number plate above the group, coloured against Mara's level, "?" when only heard.
2. Slots: the pack shape as the socket, after deciding whether a family's shapes should nest.
3. Searched: the floor line changes colour once nothing is left; clutter is drawn as props.
4. Intuition: a thought bubble with one of three signs above Mara, plus a mark left on the room.
5. Rooms: about six families, each with a wall treatment and a few props; names on hover only.
6. Room actions: icons on the things themselves with the time beneath and the full cost on hover, plus hotkeys; a tool-and-order-list interface kept for when Mara works from a list.
7. Viewers: a live chip with count, change and a trend line; gains and losses fly from where they happened; a bar to the next gift; the floor graph kept for an end-of-floor summary. Chat later. Whether viewers drain while Mara rests is a rule for Gilad.
8. Gift chests: every chest drops into the room in its tier colour; common and uncommon open in place; rare and better open full-screen, about two seconds, skippable, with the colour leaking before the reveal. No roll.

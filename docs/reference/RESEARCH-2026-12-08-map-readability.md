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

## Planner's recommendations (not decided)

1. Level: a number plate above the group, coloured against Mara's level, "?" when only heard.
2. Slots: the pack shape as the socket, after deciding whether a family's shapes should nest.
3. Searched: the floor line changes colour once nothing is left; clutter is drawn as props.
4. Intuition: a thought bubble with one of three signs above Mara, plus a mark left on the room.
5. Rooms: about six families, each with a wall treatment and a few props; names on hover only.

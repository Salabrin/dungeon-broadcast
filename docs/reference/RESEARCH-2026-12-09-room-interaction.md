# Research: how games let you act on things in a room

For Gilad's note of 2026-12-09 ([play notes](../stages/P1.3/PLAY-1.md), item 11): "how do other games handle room interactions? I'm assuming you just hover over the thing you want to interact with and click it to engage with it instead of fixed buttons". Quotes are from pages fetched that day; "(memory)" marks what was not fetched.

## What others do

| Game | How you act on a thing | Source |
|---|---|---|
| This War of Mine (side-cut shelter, the closest relative) | Point and click on the character's target, "supplemented with icons on all objects of interest". "The round icons are buttons, but also progress and amount indicators. Any started task is illustrated with a round progress bar and can be canceled by pushing the x icon." The same analysis finds the icons too many: "Removing some icons from the screen would make others more clear and easy to use." | [Game Developer, UX analysis](https://gamedeveloper.com/design/learning-and-improving-upon-this-war-of-mine-a-ux-ui-analysis) |
| The Sims | Click the thing, pick from a ring of actions around the pointer: "The 2000 videogame The Sims extensively utilized pie menus for player-directed interaction." Fast because "selection depends on direction instead of distance". | [Wikipedia, Pie menu](https://en.wikipedia.org/wiki/Pie_menu) |
| Darkest Dungeon | A curio is the control: "A curio can be interacted with directly by hand, or a provision item can be used." Provisions "like a torch or a key" change the odds. | [Darkest Dungeon wiki, Curio](https://darkestdungeon.wiki.gg/wiki/Curio) |
| Don't Starve | The pointer over a thing names the action a click will do; a second button does the other action (memory). Keys change the click: "Hold Ctrl to modify mouse buttons actions when interacting with world objects", "Alt-Click to Examine/Inspect objects and items". | [Don't Starve wiki, Controls](https://dontstarve.wiki.gg/wiki/Controls) |
| Diablo and its family | The thing under the pointer lights up and shows its name; a click walks there and uses it (memory). |  |
| Oxygen Not Included | No direct control. A click selects a thing and opens its panel, with its few commands as buttons there; the map itself carries no buttons (memory). |  |

The standard, then: **the thing is the button.** At rest the room shows no controls. The pointer over a thing outlines it and says what a click will do. A click walks there and does it. A thing with more than one action offers them at the thing, only when asked. The one marker everyone keeps is the running job: a ring that fills, with a way to cancel. His assumption is the standard way.

## What the game does today

Every action has a round marker drawn all the time: search on each container, go on each room, through and scout on each doorway, work on rubble, walls and barricades. A hover opens a card with costs. After any key press each marker also grows a number, its keyboard shortcut (1 to 9), and the numbers never go away again. [P1.5](../stages/P1.5/NOTE.md) as briefed makes a tap on a thing walk there and act, but keeps the markers.

## Proposal

1. **Nothing at rest.** No markers on things. What can be used looks usable through its drawing (P1.4 already gives loot a glint and a lift).
2. **Hover says what a click does.** The thing gets an outline and one small line beside it: the action, its time and its stamina, for example "Search · 6 s · 4 stamina". A thing she cannot use yet says why in the same line.
3. **Click does the first action.** Search a container, pick up loot, open a crate, walk through a doorway, climb a ladder, break a cracked wall, clear rubble.
4. **More than one action: a small ring at the thing.** A doorway offers go through, look first (scout) and board up; rubble offers hands or pickaxe. A plain click still does the first; a right click or a long press opens the ring. Never more than four choices.
5. **A running job keeps its ring and its ×**, as today and as This War of Mine does.
6. **Shortcut numbers go.** A key still pauses and opens the pack. If shortcuts are wanted later they show only while a key is held.
7. **Touch.** A tap is the click. A long press opens the line and the ring, since there is no hover.

Where it lands: P1.5 is the stage that turns a tap on a thing into walk-then-act, and its prompt has not been given, so items 1 to 7 replace its "markers stay" line once Gilad agrees. Mock: board 19 on the [mock canvas](https://claude.ai/artifact/QHYFxLU7YKo2Gz59i1a2yE).

## Gilad's comments on board 19, 2026-12-09

His words, each on the entry of the board's key it was pinned to. Board 19b on the mock canvas is the proposal with them applied; items 2 to 5 and 7 above are replaced by it.

- On "Hover says what a click does": "Don't need the timer, we can lose the timers across the board (except for when actually doing the action and we show the timer counting down). Same for Stamina cost."
- On "Only a running job has a marker" (the ring with its ×): "Why? With tap to move this is unnecessary. Just move."
- On "More than one action: a small ring": "I don't think we need a move action. Just tap where you want to move. If a door is in the way, the move is illegal so the player moves up to the door. If a door is locked or closed, the player has an open action, a scout action (peep through the keyhole) or a barricade option. Once it's open, you can close and barricade."
- On "Not yet, and why": "I agree with this for things that have already been scouted, but hovering over something should just tell you what it is. Clicking should move the player towards that item and then activate (without double confirmation)"

Planner's reading where a comment left room, told to him on board 19b: a click on a shut door walks her there and shows its three choices; rubble uses the pickaxe when she carries one and her hands when she does not. Open before any brief: which doors start shut, whether enemies open doors, what a locked door needs, and whether work she walks away from keeps its progress (today a wall or rubble starts over; a search keeps the containers already opened).

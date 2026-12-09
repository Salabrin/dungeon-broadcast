# P1.5: A place in the room

Fun question: does tapping where she should go, and watching her walk there, feel better than picking rooms, without turning the game into steering?

This is the first of the movement stages. Gilad chose "Movement first, fights as today": this stage gives everything a place and lets him tap to move. It also makes the thing itself the control, as he asked after playing P1.3 and on board 19: the round markers go. Doors that shut are the stage right after this one, by his pick. Being seen by range, noise, fights by reach, rooms of other sizes and dropping through holes are each a later stage.

## Scope

1. **Steps.** Every room is 8 steps wide (`RULES.steps`). Mara has a room and a step. So does each living enemy, container, loose item, unopened crate and camp, and each doorway, ladder and wall segment has the step it is reached from. All are whole numbers in the state and replay exactly from the seed. Where a thing is drawn comes from its step: the view stops keeping its own layout of loot and containers. P1.1's rule holds in the rules now: a find lies in front of its container, a kill's drop where the enemy stood, a discard at Mara's feet, an overflow in front of its crate.
2. **Click a thing: she goes and does it.** One click or tap on a container, loose loot, a crate, a camp spot, rubble, a cracked wall, the gate, or anything else that takes one order today, walks her to that thing's step and does its action, with no second confirmation, on a mouse and on a touch screen. Across rooms she takes the shortest route by doorways and ladders, as today. Rubble is cleared with the pickaxe when she carries one and by hand when she does not.
3. **Tap the floor: she goes there.** A tap on the floor of any room that is drawn is `go` with a step: she walks there, through any doorway or ladder on the way, and stops. There is no move action and no go marker. A drag still moves the map. A new tap while she walks replaces the walk from the step she has reached.
4. **What a step costs.** A step takes an eighth of `walkTime` and of `walkCost`, so crossing a room costs what it does today. A ladder costs one room's worth, plus the walk to its foot or head. Exhaustion applies by the step.
5. **Enemies stand somewhere.** A group has a spot in its room, placed from the seed away from the doorways. A group that moves between rooms does so on today's timing and takes a spot on arrival. A fight starts when Mara is within `RULES.engage` (3) steps of a living enemy in the same room, or when a group arrives in the room she is in, as today. The fight itself is today's fight with every living enemy in that room. So she can stand on the doorway step of an occupied room and look, as a sight line already lets her; one step further and it begins. Nothing but walking can be ordered in a room with living enemies, as today.
6. **Walking in blind** is judged and paid by the audience when the fight starts, not at the doorway, so stepping in and out earns nothing.
7. **Doorways, hatches and ladders are the one place with a choice.** A click on one walks her to it and shows its actions at the thing, at most three, as small round buttons: go in (only when the room beyond is not drawn yet, so there is no floor to tap), look first (today's scout) and board up; on a boarded one, take it down. A second click picks. Nothing here acts on the first click, so a barricade is never built by accident. The next stage turns this into a door that is shut or open.
8. **Nothing on things at rest.** The round action markers and their hover cards go, and so do the shortcut numbers that appear after a key press. A room shows what is in it and nothing else.
9. **Hover says what it is.** The thing under the pointer gets an outline and one short line with its name ("Barrel", "Cracked wall", "Doorway"). No time and no stamina cost is shown anywhere on the map. For a thing she has scouted or stood beside, the line also says what is missing when she cannot use it ("Cracked wall · needs a pickaxe"). On a touch screen a long press shows the same line. A click that is refused shows its reason in that line.
10. **While she works, a count.** The seconds left run down over the thing she is working on, and over nothing else. There is no stop button: a tap anywhere else walks her off, and that ends the work as today's stop does (a wall or rubble starts over; a search keeps the containers already opened).
11. **On screen.** Mara walks step by step at the speed the rules give. A small ring marks where she is headed until she arrives. Enemies stand at their spots and close on her when a fight starts (drawing only).

## Out of scope

Sight, notice or noise by range. Who can reach whom in a fight, breaking away, doorways that limit attackers. Doors that shut, lock or need a key (the next stage). Playing the map from the keyboard; pause, speed and pack keys stay. Rooms of other sizes, stairs, shafts. Dropping through a hole or building a way down. Anything Mara does by herself. Tuning beyond the two new numbers.

## Depends on decisions

[DECISIONS](../../DECISIONS.md), 2026-12-09: his comment on board 14b ("Tap on a thing to move to it and perform an action, tap on the floor to move to that space"), "Let's go with the suggested", the card "Movement first, fights as today", his play note on P1.3 ("instead of fixed buttons"), his four comments on board 19 (no times or stamina on the map, no stop button, no move action, hover says what it is, a click acts without double confirmation) and the card "Own stage right after P1.5" for doors. Mock: board 19b.

Planner assumptions, listed to him: 8 steps a room at today's cost per room; fights start within 3 steps; the doorway step of an occupied room is safe; blind entry pays at the start of the fight; a ladder costs a room's worth; until doors exist, a doorway into a room that is not drawn offers "go in" among its choices; a doorway always shows its choices and never acts on the first click; rubble takes the pickaxe when she carries one; work she walks away from behaves as a stop does today; the map is not playable from the keyboard in this stage.

## Checks

- Tests: exact replay with positions; a walk across a room costs today's time and stamina; tap-the-floor stops on the asked step and a new tap replaces the walk from the reached one; a fight starts at 3 steps and not at 4, and on a group's arrival; no order but walking is accepted beside living enemies; blind entry pays once, at the fight, and never for stepping in and out; finds, drops, discards and overflows lie where item 1 says, across reload; an older save is refused cleanly and replaced.
- `npm run bot 30`, all policies, before and after, every line. The bots keep their policies and order the same things. Figures will move a little because routes inside rooms now count; say which and by how much, and do not tune anything to hide it.
- `npm run shot`, every suite, PNGs read. New suite, with real clicks: a room at rest with no marker on anything; a hover with the name and no digits in it; a hover on a scouted cracked wall without a pickaxe, with its reason; a tap on the floor, Mara stopped within 2 px of that step; one click on a container two rooms away, searched with no second click; the count over a running search and a tap elsewhere that ends it; a click on a doorway into a room not drawn, its choices shown, and a second click that picks one; a new tap mid-walk; the doorway step of an occupied room with no fight, then one step in and the fight; a drag that moves the map and orders nothing; phone width by touch, with a tap that acts and a long press that names. A check that no element of the old markers or their numbers is left in the page. Zero console errors, clock 1.00×.

## Deliver

Branch `stage/p1.5-a-place-in-the-room` from `origin/main`, once STATUS there says P1.3 and P1.4 are accepted. Push, fill in the part below, and report. Do not merge, do not open a pull request, and do not edit STATUS or DECISIONS; list what you had to choose under "Assumed".

---
Built: not yet
Results:
Known wrong:
Verdict: not played yet

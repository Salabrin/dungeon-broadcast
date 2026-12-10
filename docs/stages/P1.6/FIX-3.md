# P1.6 fix round 3: Gilad's second play notes

For the builder of P1.6, on the same branch (`stage/p1.6-doors-and-hatches`), after `511cb7c`. Source: his six [play notes](PLAY-2.md), each reproduced by the planner on that build, and the two findings of the [review](REVIEW.md) of fix round 2 (items 7 and 8). The notes are his; how each is read, and every rule and number below, is the planner's unless marked (his).

## 1. She sees through an open door or hatch (his)

On seed 7: open the first door and stay where she is. The room beyond stays grey and its squatter is not shown; the rules hold it as detected with nobody known inside.

- **Seeing.** A room she has a line of sight into is seen. The lines are today's: straight along her row and up and down her shaft, through doors and hatches that are open or broken, as far as her sight reaches, stopped by a shut one. A seen room is drawn as a room she has looked into, with its things and with who is in it. Their level is read as she reads enemies in the room she stands in (the existing reading by her sight against the kind; no random draw). It costs no stamina and no time, gives no scouting practice and is not counted as a look.
- **Memory.** When the line is cut (she moves on, the door shuts) the room is remembered as after a look today.
- **Look first** stays at an open door or hatch only while a level inside reads "?". Where there is nothing left to learn it is not offered. A shut one needs a peep, as today.
- **When she opens a door onto enemies, the fight starts at the door** (his pick on the card "Decide what enemies do when Mara opens a door onto them", 2026-12-11, 12:27 AM; the details are the planner's). When a shut door or hatch she is opening finishes its swing and living enemies are in the room beyond, they notice her. She is put on the doorway step of their room and the fight starts, as a noticed peep does today but without the free enemy strike. If she had no reading of them before she gave the order, it is a blind entry, counted and paid as blind entries are today; if she had peeped or seen them, it is an ordinary entry. A peep stays the safe way to look.
- **Enemies that see her from farther off: WAITING for Gilad's pick.** The first version of this round said that enemies seen through a door that already stood open do not react until she is in their room. His correction (2026-12-11, 12:40 AM): "this is wrong. All line of sight dependent, we don't care about rooms." So the rule of the game is that an enemy with a clear line to her reacts, wherever each of them stands. Whether that is built in this round or as its own stage straight after is on the card "Decide when enemies start reacting to a clear line of sight". Until this bullet is replaced, build nothing new for enemies in other rooms; they behave as at `511cb7c`. If she is already in a fight when a door opens, nothing more happens.
- The automated players that look first keep peeping at shut doors; the ones that do not (bold, rush) open them, and their blind entries should stay about where they are today. Counted by the planner with sight alone and no rule for opening: no entry in 180 floors was blind and the bold player ended a floor on 167.5 viewers against 267.2. That must not happen.

## 2. Enemies in the room she is in come for her (his)

On seed 2: climb from room 20 into room 1. She stops on step 8 at the top of the ladder, the squatter stands on step 4, and nothing happens for as long as she waits. A fight starts today only when her own step ends within 3 steps of an enemy.

- While she is in a room with living enemies and no fight is on, they walk toward her, a step at a time at her own walking pace, and the fight starts when one of them is within reach (`engage`, as today). This holds however she came in (ladder, hatch, a door that already stood open, a hole she knocked through) and whenever she stops inside.
- A retreat still gets her out: enemies do not follow while she is walking out of a fight she has left. If she stops inside the room they come again.
- When she has left the room they go back to their places.
- On a ladder between two rooms she is in the room she is leaving, as today, so those in the room ahead do not move yet.
- An entry is blind or not as it is counted today. Nothing about the fight itself changes.
- This should end two things carried from P1.5: crossing an occupied room from the ladder to the far doorway without a fight, and standing in the doorway for a free look. Say in the report whether it does.

## 3. A room she has seen through a hatch shows its ladder (his)

On seed 2, from room 1: peep down through the hatch in the floor. The room below appears with its shelves and containers and no ladder, though the ladder stands in it under the hatch.

"Nothing is drawn past a shut lid" (fix round 2) holds only while the room past it is unknown. Once she has seen that room, by a peep, a look, a visit or an open line of sight, its ladder is drawn with the room's other things and in the room's own state (remembered rooms as remembered rooms are drawn). The lid stays shut and reads as shut. Check it from above and from below.

## 4. Tapping again never walks her back (his)

Each new order restarts the step she is on: the part already walked is thrown away and the picture jumps back to the last whole step. One tap crosses a room of 8 steps in 3 seconds; tapping again every 0.5 s she has made 6 steps in that time; tapping every 0.3 s or faster she never leaves the first step.

- A new order while she walks starts from where she is. If the new way begins along the same stride, the stride goes on with nothing lost. If it leads the other way, she turns where she is and walks back the part she had walked; she never jumps.
- On a ladder the same holds, in both directions.
- Tapping the place she is already walking to changes nothing.
- Stamina for a stride is charged once, however many orders arrive during it.
- Tests: the same walk with one order, and with the order repeated every 0.1, 0.2, 0.3 and 0.5 s, ends on the same step at the same time with the same stamina. In the browser, with real taps repeated while she walks, her drawn position never moves away from where she is going between one frame and the next.

## 5. A hunch for each container, and only where something is (his)

Today the hunch is one roll for the room, and the glint then sits on every unopened container up to the one that holds the main find, so most glints are on empty containers. What other games do is in [PLAY-2](PLAY-2.md): one check per hidden thing, a pass shows the truth about that thing, a miss shows nothing.

- On first clearing a room, each container gets its own check, at today's chance for her intuition (`hunchChance`).
- **Passed, and the container holds something she would find now:** the glint and "Worth a search." on that container only. What a container holds is today's rule and does not change: the main find in one container, the pouch cache in the first, the draught in the second, and only when the room's find succeeds at her searching skill.
- **Passed, and the container can never hold anything** (it is not one of those, or the room's find fails even at full searching skill): the cobweb and "Nothing here." on that container, as the room-wide mark works today.
- **Failed, or in between** (it would hold something only at a higher skill): no mark.
- A glint is never on a container that turns out empty, and a cobweb never on one that holds something. A mark goes when its container is opened.
- Intuition grows about as fast as today: practice counts once for a room in which at least one check passed, not once per container. Give the number of hunches a floor before and after.
- At most one log line for a room.
- A room with no containers, the draught by a hidden passage and the "Something good that way." hunch are unchanged.
- **The roll is shown** (his, 2026-12-11, 12:40 AM: "show a dice throw animation with a pass/fail just so it's clear something happened"; references in [PLAY-2](PLAY-2.md); the details are the planner's). When the checks are made, a small die tumbles over each container for about half a second, one container after another from her side of the room, and lands.
  - A pass lands bright and turns into that container's mark, the glint or the cobweb. A check that passes and has nothing to say (the in-between case) lands as a fail, so that a bright die always leaves a mark.
  - A fail lands dim, stays about a second and fades. It leaves nothing behind.
  - The die is twenty-sided and shows the number it rolled. Today's chances of 25, 40, 55 and 70% are exactly 16, 13, 10 and 7 or more on it; show the roll that way without changing any chance. The number needed is not written on the map; the Intuition row in the side panel may say it.
  - Nothing stays on the map once the dice are gone except the marks. With reduced motion there is no tumble: the landed die shows for the same time. No sound yet.
  - Only container checks show dice. The "Something good that way." hunch stays as it is, since a visible miss there would tell the player that something is near.
- Draw the new checks from their own stream, as the doors are, so that the rest of a floor replays as before. If the main stream has to move, say so and explain the bot lines that follow from it.

## 6. A hatch above her is reached from the top of its ladder (his)

On seed 2: a tap on the shut hatch above room 20 walks her to the foot of the ladder and opens the choices there, and a tap on the rungs stops her at the foot too.

- A tap on a hatch above her, shut or open, or on the rungs under a shut one, takes her to the ladder and up to its top rung, where she stops under the lid. The choices open there, and she opens, peeps, shuts and boards up from the top rung. She waits on the rung, drawn holding the ladder.
- From the top rung, once it is open, a tap on the hatch's room or on the rungs takes her on up.
- A hatch in the floor under her is acted on from the floor beside it, as today.
- On the ladder she is still in the lower room for every rule (an enemy walking into that room finds her; no camp there).
- This replaces the brief's assumption that she acts on a hatch from the ladder's foot. The automated players climb to act on a hatch above.

## 7. A stopped camp costs nothing (planner; review of fix round 2, finding 2)

The 10 stamina is charged when the camp is finished, not when the work starts. Stopping, walking off or an enemy arriving before it is done costs neither crates nor stamina. She still needs the stamina to start (refused when exhausted, as today).

## 8. The automated players step clear of an opening to camp (planner; finding 1)

`tools/botlib.ts` was not changed in fix round 2. A bot that wants to camp on a doorway, ladder or hatch step is refused and walks back to an older tent. When refused for that reason it takes the nearest step where a camp is allowed and camps there. The nine bot lines that moved in fix round 2 should come back to about where they were at `2d2dbed`; explain what does not.

## 9. Small

The camp question lies over the name "Mara" in the side panel. Place it clear of the panel.

## Checks

- `npm test`, with tests for every rule above that touches `src/sim` (items 1, 2, 4, 5, 6, 7).
- `npm run bot 30` before (`511cb7c`) and after, every line, as a new section of [BOT.md](BOT.md). Items 1, 2, 5 and 8 will move lines; explain every one that moves. Report blind entries a floor for each policy.
- `npm run build`, then `npm run shot` on the default renderer and once in software rendering: all suites, plus new pictures by real clicks for every item at 0.62 and 1.55. For 1: the seed 7 door open with the squatter seen from the first room, and a row of three rooms with an open and a shut door. For 2: arriving by ladder and by an open doorway, before they move and as the fight starts. For 3: a peep down and a peep up. For 5: a room of five containers with a glint, a cobweb and unmarked ones, and the dice in the air, landed bright and landed dim. For 6: her on the top rung under a shut hatch with the choices open.
- Add a short "Fix round 3" part to Built, Results and Known wrong in [NOTE.md](NOTE.md).

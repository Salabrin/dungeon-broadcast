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

**Built**

`stage/p1.5-a-place-in-the-room`, from accepted main `58d0c6d`. Tested game `e804e9a`. The footer read **Prototype build e804e9a (2026-12-09 22:59 UTC)**. Capture checks through `8f33298`. Saves now use version 12.

Tap a drawn floor to place Mara, or tap an object to walk there and use it. A doorway waits for a second choice. At an occupied threshold she can look or walk back. The next stride begins the fight and pays eligible blind-entry credit.

**Results**

- 180 tests passed across 13 files. The rule checks cover the eight-stride price, partial exhaustion and ladders, mid-walk replacement and reload, the safe threshold, a group's arrival, blind payment and item origins.
- Production type-check and build passed before the screenshot run. All 12 suites passed. I read all 186 PNGs, including the 14 new stage captures. Every suite reported zero browser errors, a 1.00× clock and clean old-save replacement.
- On seed 7, the floor stop had 0 px error. A single click completed the search two rooms away. Another tap redirected the walk or ended the work. The threshold was safe, the next stride started the fight, and the enemy closed on screen while retaining its rules position. A drag panned without issuing an order. At 390 px, a long press named the crate and a tap started the search.
- The opening minute ran through player controls. A separate complete floor on seed 9 reached victory with 67 map and pack orders. The prior suites covered sight, slots, room art, walls, senses, pack and opening, actions, viewers, gifts, cut-open walls and floor items. The document check passed.
- 30 seeds × six policies on each revision. Hands, tool, builder, careful and bold each finished 30/30 both times. Rush went from 4/30 to 3/30. Builder averaged 8.7 minutes longer. Bold surges went from 18 to 0 and rare crates from 31 to 11. [Every bot line before and after, with signed differences](BOT.md).

- In early captures, the work name covered its countdown, doorway text sat behind the choices, and gift crates retained an arrow badge. The retained build separates the text and removes the badge. A wall capture initially caught a patrol interrupting the approach. Its successful-opening comparison now uses a naturally played checkpoint that completes the work.

**Assumed**

- Eight strides give nine stopping positions, 0–8. Horizontal doorway faces share a crossing with zero extra cost. A ladder has eight paid strides between its landings. A replacement order starts at the last reached room step, including the last landing while climbing. A room-only caller such as a bot aims at step 4.
- Routes use the existing shortest doorway count and preference for cleared, unoccupied rooms. A floor tap can also cross drawn rooms when a cleared route is unavailable. An encounter interrupts the order. A floor tap rounds to the nearest step.
- Containers occupy steps 1, 2, 4, 6 and 7 as needed. A camp spot is at 5, the gate at 3, and the ladder at 8. Clearing an empty room leaves its loose finds at the entry step. A reward crate lands at Mara's step when awarded. Matching finds at the same step stack. Different finds sharing or crowding a step stack vertically.
- The nearest enemy stands at 4 to satisfy both horizontal thresholds and the ladder. In rooms entered from only one side, additional enemies can stand farther back, chosen from the seed. Co-located enemies are offset slightly in the drawing. Existing fights, belt drinks, retreat, camp recovery and gatekeeper victory keep their previous rules.
- Clicking a container starts the existing whole-room search there. It continues through the remaining containers in their original order, walking between them. A partial search keeps just the opened containers. Loose earth marks the search site in a bare room. The count shows remaining search work and disappears between containers. A draught retry uses the seam. Clicking an existing camp walks to it. Victory still freezes the floor clock. Gifts in the victory room can be opened from the win screen under the previous stage's rule.
- A prior visit to the exact step or scouting reveals a missing requirement. Mouse hover or a 450 ms touch hold identifies the object. Moving more than 6 CSS pixels pans. Doorway choices stay at the opening. Unavailable choices give their reason when pressed. Space pauses or resumes, plus and minus change speed, and the pack retains its keys. A successful click clears the hover line so the work count can be read.
- The bot waits for an issued pickup or crate walk before choosing again. The accepted runner omitted its existing builder policy, so its baseline came from a second run of the accepted simulator. The branch runner includes all six. All original tuning values and policy priorities are preserved.

**Known wrong**

- A crowded step can obscure part of an actor behind a stack of loose items. The crowded-floor capture shows this when several different pieces are discarded at the same place. The stack uses the saved source step, and collecting the front piece exposes what is behind it.
- The phone checks used touch input in Chrome at phone width. Comfort on a physical handset and the stage's fun question still need the director's playthrough.

**Verdict** — awaiting director play. The judgment is whether naming a destination and watching Mara get there feels better than picking a room.

## Fix round 1

**Built**

- Hover or hold a room object to see its name and an outline drawn from its silhouette. It grows 10% over 120 ms, then shrinks when the pointer leaves. Reduced motion keeps the outline at the original size. Doorway choice buttons also show their name on hover or hold. Releasing a hold leaves the choice open.
- A search starts at the chosen container and continues from Mara's step to the nearest unopened one, taking the lower step on a tie. The stamina check prices the same route the search will take.
- Look first resolves at the doorway. Success reads the room. Exposure pulls Mara inside for the first blow. An ordinary failure leaves the room unread and shows “Look failed · Mara learned nothing.” in the name line and log.
- A saved climb carries the ladder, exact rung position and distance already travelled towards the next charge. A replacement order can continue or reverse there. Tapping the tent walks Mara to it, seats her beside it and starts recovery. An accepted order or an arriving group interrupts rest.
- The fight records blind entry at engagement. A victory combines its blind part and any sequin vest bonus in one reward. Taking down a barricade during a fight starts concurrent work from the current position. The fight clock keeps running.

**Results**

- The production footer reads `Prototype build 55117d0 (2026-12-10 09:50 UTC)`. The baseline was `e4de26d`.
- `npm test` passed 186 of 188 tests. All item-specific checks passed, including seed-selected instant looks, exact payment on the third ladder rung after reload, rest interrupted by a patrol, combined win rewards and in-fight removal. Both failing tests and their impact are below.
- `npm run bot 30` played 180 floors per revision. Hands, tool, builder and bold each finished 30/30. Rush finished 3/30 on both. Careful fell from 30/30 to 28/30. Bold surges rose from 0 to 12 (+12), Rare crates from 11 to 15 (+4), and Epic crates fell from 3 to 2 (−1). Average bold crates per floor stayed at 3.2. [Every printed line and signed difference](BOT-FIX-1.md).
- `npm run build` passed before `npm run shot`. All 13 capture suites passed at 1.00×, with zero console errors. I read all 200 PNGs. The 14 new pictures in `artifacts/shots/p15-fix-1-2026-12-10T09-55-14-150Z/` cover the grown sack, doorway and loose helm, the choice name, failed look, seated rest and reversed climb on desktop and touch. At native size the name clears the crown of the arch in both views. The climb was at rung 3.2 when redirected and at 2.67 after reversing on both.
- The browser checks played the opening minute through the controls and finished seed 9 in 84 map and pack orders over 884 game seconds. The floor click landed with 0 px error. The suites also exercised save replacement, mid-climb reload, reduced motion, and holding then tapping doorway choices, including taking a barricade down in a fight.

**Assumed**

- A look costs 6 stamina every time. Exposure chances by skill are 20%, 15%, 10%, 5%. Failure gets a second interval of the same size on the same roll. At skill zero, 60% of occupied-room looks succeed. In an empty room nobody can expose Mara, so the exposure interval succeeds there. A failed look can be repeated immediately. All attempts train the skill. The skill at the start of the look sets its odds and estimate width.
- A search ordered without a specific container starts at the first remaining container from the low-step end. A redirected climb follows the existing room route. A route through the far landing continues the climb. Other routes return to the departure landing. A stop can hold a fractional rung. Stamina is billed per rung of travel, with any final fraction settled at the landing.
- Rest is indefinite, without a countdown. Building the tent leaves Mara waiting. After a knock-out she wakes at the tent already resting. The old recovery rates and audience treatment apply during rest. A refused order leaves rest in progress. Groups ordinarily avoid camps, so the exception that makes the specified interruption possible is limited to the camp where she is actually resting.
- The bots issue the tent order at their former camp-wait thresholds. A resting bot finishes that recovery before trying to collect equipment. The existing inventory scores, route priorities, time limits and balance constants are intact.
- A fight has no reach positions. The barricade must border Mara's current room and she works from where she stands. A pre-fix save partway through a blind fight keeps its original entry payment. A pre-fix climb keeps its paid rungs and its fractional progress, and an already-paid timed look resolves on the next simulation tick.
- Touch uses the existing 450 ms hold. A short tap acts. The name appears above the choices, and the outline follows the object ink, excluding loot beams and light cast through a doorway.

**Known wrong**

- Careful failed to finish seeds 12 and 23 within the bot's 240-minute limit. The existing full-pack policy can drop an item to make space, still have too little room for the intended item, then repeatedly cross the room collecting and dropping the available items. The ordinary careful completion test first fails on seed 12. The independent hidden-shortcuts completion test fails on seed 23 with search disabled and a 45-minute limit. The thresholds and assertions remain in force.
- The occupied-room ladder-to-right-door crossing still awaits the director's decision. Crowded drops can obscure part of an actor. Phone evidence uses Chrome touch emulation. Physical-handset feel and director play acceptance are pending.

## Fix round 2

**What changed**

- The automated player tries the pack layout with its lowest-scored carried piece removed. It drops that piece only if the wanted item will fit, and remembers the drop until it leaves the room. Scores, thresholds and time limits are the same. The player can leave the gear and walk away. The loop was in the bot.
- Camps exclude patrols and hunters throughout a visit, including after a hunter breaks through boards. A resting Mara keeps recovering while wearing, taking off, turning, moving, pocketing, merging, drinking, dropping or picking up an item at her feet. Picking something up at another step starts a walk.
- The gifts capture clicks the crate and sends the skip key when the opening dialog has focus. The actions capture lets the camera settle before aiming and checks the room, step and activity after every real order against the seed replay.

**Results**

- `npm test` passed 190/190 tests across 14 files, with zero skips. Both original completion assertions passed unchanged. A full-pack fixture also checks a rejected swap, a successful swap and collecting the discarded piece on a later visit. The rest tests cover all nine pack actions, walking for a pickup and keeping a patrol outside the camp.
- `npm run bot 30` ran all six policies on 30 seeds each per revision. Careful finished 30/30, up from 28/30. Seeds 12 and 23 finished in 11.7 and 11.1 game minutes. With search disabled they finished in 10.5 and 11.0 minutes, both using zero hidden passages. Hands, tool, builder and bold finished 30/30 each. Rush finished 3/30. Bold had 12 surges (+0), 18 Rare crates (+3) and 3 Epic crates (+1). [Every line against 55117d0, including signed differences](BOT-FIX-2.md).
- In the pre-fix phone fixture Mara and the crate were both at step 4. The crate opened on pointer release. In two controlled reproductions the skip key arrived while the dialog was closed, 10 and 30 ms before it opened on the next game frame. The premature key went to the page. The crate required zero walking, and hover scales only the art inside its hit target.
- An unforced pre-fix actions replay first diverged at 495.5 s on a click aimed at step 4 in room 9. The camera was still following Mara and the click landed on step 1. Replaying a delayed click on the moving tent also produced a walk to step 6 instead of rest on step 5. An incorrect order changes later room contents, so a missing pack piece can be a downstream symptom. Pack opening itself renders its contents synchronously.
- `npm run build` passed. Each of the next three full `npm run shot` runs reported SwiftShader for every suite and the same footer, `Prototype build bb30df2 (2026-12-10 10:44 UTC)`. All 39 suite runs passed at 1.00×, with zero console errors and 200 PNGs per run. I read all 200 PNGs from run three, including the Epic Encore ring and full-pack overflow on the phone, plus the floor-clear screen after 84 real orders on seed 9 (884 game seconds). Its two capture folders under `artifacts/shots/` are `p11-gifts-2026-12-10T11-03-35-401Z` and `p08-actions-2026-12-10T11-01-30-237Z`.
- SwiftShader frame timing on the same phone crate used 240 animation-frame intervals per revision and pointer position. At `e4de26d` and `bb30df2`, median frame spacing was 5.7 ms both on and off the crate. With the pointer over the crate, the 95th percentile was 11.4 ms on both revisions (+0.0 ms). Off the crate it was 11.4 ms before and 5.8 ms on the candidate. Within the candidate, hovering added 5.6 ms at the 95th percentile in this sample. No timeout was increased.

**Assumed**

- The planner reads Gilad's “tap the tent and then enter rest mode” to mean that handling the pack keeps Mara resting. A click on the floor at her exact step also leaves her seated. An explicit stop still stops her, and opening a crate counts as map work.
- The bot keeps its existing choice of the worst carried piece. If removing that one cannot make the wanted piece fit, it leaves both alone. Its memory of a discarded item belongs to this game and room visit. The bot still finishes its camp recovery before collecting gear because seeking gear elsewhere can start a walk.
- In the capture replay a map target is steady enough to aim when its projection moves less than a quarter of a CSS pixel between animation frames. The subsequent order comparison checks the exact destination and activity. The normal capture timeout applies.

**Known wrong**

- The occupied-room crossing from the ladder to the right-hand doorway is still awaiting a decision. Crowded drops can obscure part of an actor. Phone checks use Chrome touch emulation. Physical-handset feel and director acceptance are still pending.

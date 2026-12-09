# P0.8: Act on the thing

Fun question: when every action is taken on the thing itself, with no side panel of buttons, does the floor feel like a place Mara works in, and can the player still weigh time and stamina before committing, or do the costs get lost?

Builder: Codex. Branch: `stage/p0.8-actions`, cut from `main` if P0.7 is accepted and merged by then, otherwise from `stage/p0.7-sight`. Source: Gilad picked option A on board 6 of the mock canvas on 2026-12-08 ("A. Icons on the things themselves"); the mock is [Actions.dc.html](../../reference/mocks/map-readability/Actions.dc.html), the references are in the [research note](../../reference/RESEARCH-2026-12-08-map-readability.md). The mock is a direction, not a specification: this brief is. Details chosen by the planner are in [DECISIONS](../../DECISIONS.md) under "Assumed".

**This stage changes no rule.** Every order, cost, refusal and outcome stays as it is in `src/sim`. Only where the player gives the order changes.

## Scope

**1. Action icons on things.** In the room Mara stands in, everything she can act on carries a round icon where it stands:
- the containers still closed: one search icon over them (it opens them one by one, as today; the same icon retries a draught);
- every side of her room with something to do: rubble (clear), a cracked or solid wall (knock through), an open door or ladder (barricade), a barricade (remove). These are the edge marks of P0.5: the mark becomes the button, one style everywhere;
- a clear patch of floor: make camp, when the room allows a camp.

**2. Icons on a selected room.** Clicking any other known room selects it, as today, and puts its icons on it: go there, and scout when scouting is possible. Nothing is ordered by the selecting click. Clicking empty map clears the selection.

**3. Cost where the eye is.** The time sits under each icon. Hover or keyboard focus opens a small card beside it with the full cost in the words used today: time, stamina, tool uses, supplies, the trip for a go order, the risk for a scout, the odds for a search, and the danger line when a route passes known enemies. A thing with two ways of doing it (rubble by hand or with the pickaxe) lists both on the card.

**4. One click does it.** A click on an icon issues the order. Where two ways are both possible, the click opens the two as small icons beside the thing and the player picks one; the game never spends a tool use without being told to.

**5. States, by shape and not only colour.**
- Can do: solid ring.
- Possible only the slow way because a tool is missing: dashed amber ring; the card names the tool.
- Refused (too tired, no supplies, fight first): dimmed, not clickable; the card gives the reason in today's refusal words.
- Running: the icon becomes a progress ring. If a new order can interrupt that job today, the ring has an × that does exactly that; if not, no ×.

**6. Touch and keyboard.** On a touch screen the first tap opens the card with a button to confirm, the second does it. Icons are at least 40 px touch targets. With a keyboard, Tab walks the icons of the current room in reading order, Enter does the focused one, and 1 to 9 do them directly; each icon shows its number once any key has been used.

**7. The room section of the side panel is removed.** No room title, text rows, buttons or edge chips. Mara's own figures and the log stay. A room's name appears on hover and in the log only. Every fact the panel showed has a home in items 3 and 5 or is already drawn in the room since P0.6; list any that ends up with no home under "Known wrong".

## Out of scope

An order list or queue, a toolbar of tools (option C). Any new action, cost, rule or number. The pack and equipment screens. Art beyond simple line icons that will survive a change of graphics. Bigger rooms. The audience.

## Checks

- A plain function in `src/ui` (no browser) returns the action points for a state: thing, order, costs, state from item 5, card lines. Tests: Mara's room with a half-done search, rubble west, an open door east and a wall below gives exactly those points; no pickaxe turns the wall's point into "refused" and the rubble's into "slow way"; a point's order passes `check` exactly when its state is "can do" or "slow way"; a selected distant room gives go and scout only; a fight gives no points but retreat.
- `npm test` all green; replay still exact. `npm run bot 30`: every summary line identical to the base branch, since no rule changed. Say so plainly if any differs.
- `npm run shot`, read the PNGs: the moment in the mock; a hover card open on rubble with both ways listed; the two-way choice open; a running search ring; a refused camp; a selected distant room with go and scout; a barricade under attack with its warning; a phone-width view with a card open after one tap; the same room driven by keyboard with numbers showing. The side panel without its room section. Zero console errors, clock 1.00×.
- A full floor played by clicks alone in a capture script, start to gatekeeper, with no order given from a panel.

## Deliver

Push the branch, fill in the section below, report. Do not merge, and do not edit STATUS or DECISIONS; list anything you had to choose under "Assumed by the builder", and which running jobs got an ×. The planner reviews, republishes and tells Gilad what to try.

---

## Built

Base `origin/stage/p0.7-sight` at `cbc4eb0caf980da603cb13d716fccebd69b035f8`. Fetched main at `51f2f5a` contained `a655606` and the P0.8 brief. Its P0.7 Built section was still empty.

Branch `stage/p0.8-actions`. Pure action points and six tests landed first in `2fd8302`. Tested game commit `a04fac9b7438b7fd6803b433db11c0ca0abf8ff6`. Footer stamp `Prototype build a04fac9 (2026-12-08 22:22 UTC)`.

Room orders now live on containers, floor patches, doors, ladders, walls and selected destinations. Time is visible before hover. Focus and hover show costs, reasons, risks and known route danger. The old room section is gone. Mara's figures and the seven-line log remain. The diff against the base contains no changes to `src/sim`, STATUS or DECISIONS.

### Checks

- `npm test` passed all 85 tests in 9 files, including the 6 action-point tests and the existing deterministic replay and mid-job save checks. TypeScript, production build and document checks passed.
- `npm run shot` produced 10 PNGs and `result.json` in local folder `artifacts/shots/p08-actions-2026-12-08T22-23-07-780Z`. Inspected the storeroom, both rubble costs, separate method buttons, running search, camp refusal, distant go/scout, breach warning, phone card, keyboard numbers and gatekeeper result. Chrome recorded zero console/page errors. Five seconds at normal speed measured 1.00×.
- Desktop input checked choosing the pickaxe, starting and interrupting a search, selecting a distant room without ordering, Tab, Enter and a numbered shortcut. At 390 CSS px with emulated touch, one tap opened the card while Mara stayed idle. Confirm started the job. The search target measured 40 × 40 CSS px.
- A fresh, ordinary seed-9 floor reached the win screen with 73 mouse-issued map orders. The capture panned and selected rooms with the mouse and advanced elapsed time between clicks. Mara reached level 7, cleared 26 of 31 rooms and defeated the gatekeeper after 11 knock-outs. The separate storeroom and breach illustrations use staged states.
- `npm run bot 30` output matched the base byte for byte, including the unfinished seed details. Every summary line was identical.

**Base bot summary**

```text
hands: 30/30 finished | minutes 10.5 | knockouts 0.2 | cleared 26.0/31.0 | scouted 23.9 | blind 0.9 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
tool: 30/30 finished | minutes 13.0 | knockouts 0.2 | cleared 27.7/31.0 | scouted 25.6 | blind 0.9 | hand 0.0 | pick 0.7 | knock-throughs 1.2 | barricades 0.0
rush: 5/30 finished | minutes 209.1 | knockouts 209.5 | cleared 19.3/31.0 | scouted 0.0 | blind 13.0 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
```

**Built bot summary**

```text
hands: 30/30 finished | minutes 10.5 | knockouts 0.2 | cleared 26.0/31.0 | scouted 23.9 | blind 0.9 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
tool: 30/30 finished | minutes 13.0 | knockouts 0.2 | cleared 27.7/31.0 | scouted 25.6 | blind 0.9 | hand 0.0 | pick 0.7 | knock-throughs 1.2 | barricades 0.0
rush: 5/30 finished | minutes 209.1 | knockouts 209.5 | cleared 19.3/31.0 | scouted 0.0 | blind 13.0 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
```

### Running jobs and ×

Search (including a resumed search or draught retry), scouting, making camp, clearing rubble by either method, knocking through cracked or solid walls, building a barricade and taking one down can show ×. It requires an existing replacement order that passes `check`. The card identifies the replacement and its cost. A multi-step walk or walk with a follow-up can truncate at the next cleared room. A committed crossing into an uncleared room has no ×. Combat offers retreat. Knock-out offers no control.

Exercised search, scout, camp, both rubble methods, both wall types, barricade build/remove and a multi-step walk with legal orders in targeted snapshots. Clicked the search × in the running browser. There is no stop-and-idle order in the base sim. At the entrance, for example, interrupting may start a scout instead of a walk back.

### Known wrong and review limits

- No old room-panel fact was found without a home. The cracked-wall card carries the sealed-room clue as well as the face, method, cost and refusal. Cleared/camp recovery, completed searches and clutter have room-hover text. Search odds, scout risk, supply caches and known route warnings have action cards. Occupants, items, hunches, direction marks and container progress are drawn in the room.
- At overview zoom, fixed-size targets may sit beside their mark to avoid covering one another. A cost card can temporarily cover neighbouring room art. Touch was exercised in Chrome emulation. Physical-phone comfort and whether the costs are easy to weigh await Gilad's playthrough.

### Assumed by the builder

- A bare, searchable room uses the marked patch of floor for its search icon. An existing camp needs no make-camp icon. When both rubble methods are available, both times fit below the shared icon.
- A fight initially points retreat at a reachable cleared neighbour. Selecting a different cleared destination moves retreat there.
- An interrupt uses the checked replacement named on the card. Prefer a cleared neighbour last seen empty. Without one, prefer a legal scout, then available local work, then another reachable destination. Existing costs and spent supplies stand.
- During travel the ring measures the current crossing. Touch can choose a rubble method directly on the card opened by the first tap. Current-room controls come first in keyboard order, followed by the selected destination.

Built and checked; the verdict is at the end of this note.

### Fix round 1

Based on `stage/p0.8-actions` at `2f2c777`. Fix brief and planner review read from `origin/main` at `d007005`. The stop rule and tests are in `872c033`. The combined capture suite is in `b46d160`. The tested build, including the single-line Stop card, is `d01940e`. Footer stamp `Prototype build d01940e (2026-12-08 22:47 UTC)`.

**Stop.** This is the first and only rule change in P0.8. The × sends `{type:'stop'}` and the card explains the consequence. Search keeps opened containers and finds. Scout, camp and edge work drop unfinished progress. All spending stands. Walking finishes the current crossing into a cleared room and drops the remaining route and follow-up. The simulation refuses stop while idle, fighting, knocked out or committed to crossing into an uncleared room. The existing floor-won refusal still applies. This supersedes the original replacement-order assumption above.

**Verification.** Production build and document checks passed. `npm test` passed 100/100 tests in ten files. The new tests start, stop and restart nine jobs, compare the entire snapshot immediately across stop, exercise refusals and replay a three-crossing scout approach stopped during its first crossing. The stop-card capture checks that the consequence fits on one rendered line, clicks the real search × and checks full state equality with the pre-click snapshot except for Mara becoming idle. Both capture suites completed with zero console or page errors and measured 1.00×. The fresh seed-9 floor still won with 73 map orders.

**Bot comparison.** `npm run bot 30` before and after matched byte for byte, including the unfinished-seed diagnostics. The automated players never issue stop.

Before the fix

```text
hands: 30/30 finished | minutes 10.5 | knockouts 0.2 | cleared 26.0/31.0 | scouted 23.9 | blind 0.9 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
tool: 30/30 finished | minutes 13.0 | knockouts 0.2 | cleared 27.7/31.0 | scouted 25.6 | blind 0.9 | hand 0.0 | pick 0.7 | knock-throughs 1.2 | barricades 0.0
rush: 5/30 finished | minutes 209.1 | knockouts 209.5 | cleared 19.3/31.0 | scouted 0.0 | blind 13.0 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
```

After the fix

```text
hands: 30/30 finished | minutes 10.5 | knockouts 0.2 | cleared 26.0/31.0 | scouted 23.9 | blind 0.9 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
tool: 30/30 finished | minutes 13.0 | knockouts 0.2 | cleared 27.7/31.0 | scouted 25.6 | blind 0.9 | hand 0.0 | pick 0.7 | knock-throughs 1.2 | barricades 0.0
rush: 5/30 finished | minutes 209.1 | knockouts 209.5 | cleared 19.3/31.0 | scouted 0.0 | blind 13.0 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
```

**Capture review.** `npm run shot` ran both suites. The earlier folder contains 66 PNGs, the same 66 filenames as the last successful P0.7 fix run. Its 67th file is `result.json`. The actions folder contains the ten P0.8 subjects plus the open Stop card and Mara waiting after the click. All 78 PNGs were inspected. Local folders are `artifacts/shots/p08-fix1-earlier-2026-12-08T22-47-25-442Z` and `artifacts/shots/p08-fix1-actions-2026-12-08T22-48-52-742Z`.

- Fog, scouting and combat. The long sight line, rubble cutoff, grey unscouted interiors and dim remembered enemies still read in the junction sequence. Selecting the grey room now draws go/scout rings over its furniture. After scouting, a ring can overlap the enemy plate. Blind entry shows the retreat icon in the next room. The log spans the band that previously held room details.
- Walls and room states. Round timed icons and nearby cards show both rubble methods and the pickaxe refusal. Running clearance shows a ring and ×. Distant marks, opened doors and ladders, the breach meter, off-camera warning and phone recenter remain visible. A lower ladder icon can sit in the dark below its room. The six families, hunches, drops, draught, passage, fight tooltips and crowded-floor loot stack are represented in the retained sequence.
- Pack and touch. Compared the pack grid, body sockets, held footprints, gear card, upgrade label, pockets and phone layout. The visible change is the map and log behind the dialog. In the 420 px passage capture the doorway control overlaps the centre of a loose item. A tap on its exposed edge collected it in Chrome phone emulation. This remains a touch-target limitation for play review.

**Assumptions.** The walk uses the ordinary arrival and crossing cost, including on its final step. Stop keeps the existing job's interruption semantics and uses the existing save format. The old seen-room panel shot keeps its filename for comparison and checks the room hover and both action cards for leaked information. All original capture subjects remain.

Played by Gilad; his ruling on the × became fix round 1 and his notes became fix round 2.

### Fix round 2

Based on `stage/p0.8-actions` at `9abf537`, using FIX-2 from `origin/main` at `f3bebf0`. Tested game commit `20594b4`. Footer stamp `Prototype build 20594b4 (2026-12-08 23:22 UTC)`.

Open doors and ladders send the existing go order with one desktop click. Barricade is the smaller secondary control on hover or focus. On touch, the first tap opens a card with both buttons. Available markers grow from 16 to 32 px. Refused markers are smaller and struck through, with a reason on the card. Only the running job counts down. A finished search disappears unless there is still a draught to investigate. Loose items use their pack pictures on the floor line, with a count on overflow.

The only simulation change is the crossing read. At the start of each step into an unvisited room, its contents and occupants become known. Arrival still handles the visit, stamina charge, fight and blind-entry event. An unidentified group moving in after the step starts can still cause a blind encounter. The read survives an interruption and does not train scouting.

**Checks.** Production build and document checks passed. `npm test` passed 104 tests in ten files. The new cases cover door go and secondary barricade, finished search, refused costs, stable estimates during a walk, contents and loot at crossing time zero, commitment, arrival-only combat, blind events and statistics, a patrol entering mid-crossing, and exact replay.

**Bot comparison.** All three policies ran on the same 30 seeds before and after. Hands and tool matched byte for byte. Rush changed only in mean blind entries, from 13.0 to 12.7. In a side-by-side trace of rush seed 1, the first crossing into room 2 read its squatter. A walk-in at 10 seconds interrupted Mara in room 1. She entered room 2 at 16 seconds with the squatter already identified. The previous build first read it on that arrival and counted the entry as blind. The bot code and tuning are unchanged.

Before the fix

```text
hands: 30/30 finished | minutes 10.5 | knockouts 0.2 | cleared 26.0/31.0 | scouted 23.9 | blind 0.9 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
tool: 30/30 finished | minutes 13.0 | knockouts 0.2 | cleared 27.7/31.0 | scouted 25.6 | blind 0.9 | hand 0.0 | pick 0.7 | knock-throughs 1.2 | barricades 0.0
rush: 5/30 finished | minutes 209.1 | knockouts 209.5 | cleared 19.3/31.0 | scouted 0.0 | blind 13.0 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
```

After the fix

```text
hands: 30/30 finished | minutes 10.5 | knockouts 0.2 | cleared 26.0/31.0 | scouted 23.9 | blind 0.9 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
tool: 30/30 finished | minutes 13.0 | knockouts 0.2 | cleared 27.7/31.0 | scouted 25.6 | blind 0.9 | hand 0.0 | pick 0.7 | knock-throughs 1.2 | barricades 0.0
rush: 5/30 finished | minutes 209.1 | knockouts 209.5 | cleared 19.3/31.0 | scouted 0.0 | blind 12.7 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
```

**Capture review.** `npm run shot` ran both suites. I inspected all 85 PNGs, 66 in `artifacts/shots/p08-fix2-earlier-2026-12-08T23-23-06-135Z` and 19 in `artifacts/shots/p08-fix2-actions-2026-12-08T23-24-32-550Z`. Both measured 1.00× and recorded zero console or page errors. Seed 9 finished the floor using 73 map orders. The largest measured opening-centre error was 0.018 CSS px across the desktop zoom samples, with horizontal doors and ladders approached from above and below.

- At the same junction, the resting marks have no labels. Hovering the east door shows Go through, the unscouted-entry warning, and the smaller barricade. The refusal shot pairs a struck-through camp with available actions. The finished-room shot has no search or camp marker inside it. Its openings still lead somewhere.
- At time zero the occupied room has colour, loose gear, and a level plate while Mara is still across the threshold. One second later the walk is the sole visible countdown. The closer floor shot shows a ring, pickaxe and pot helmet clear of Mara, the action marker and the enemy plate. The capture also measures floor alignment, item hit targets and intersections. The crowded-floor shot retains a counted pile.
- Reviewed fog, remembered rooms, wall and rubble methods, the breach warning, search drops, enemy cards, the pack grid and equipment sockets. On the 420 px phone passage, the centre of the loose item now takes the tap. On the 390 px door card the second button starts barricading. Touch checks used Chrome emulation.

**Assumed**

- A ladder's opening is the gap between the storeys, centred between its rails. Movable markers yield to loot and actors. When a figure occupies a fixed opening, its marker yields until the opening is clear.
- A room read on an interrupted approach stays known. A later attempt to enter it uses what Mara now knows.
- A finished room keeps any usable exits. A failed passage search with a remaining draught still has an action.

Verdict: accepted by Gilad on 2026-12-09, after playing it with both fix rounds ("You can merge both to main").

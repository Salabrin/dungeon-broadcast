# P1.6: Doors and hatches that shut

Fun question: does a shut door make the player stop and choose (open it, peep, or leave it), and does shutting one behind her feel like a move worth making?

Lines marked (his) are Gilad's own decisions. Every other rule and every number here is the planner's and is listed under "Assumed" in DECISIONS; build them as written and say in the report where one felt wrong.

## Scope

1. **A door or hatch is open, shut or broken.** (his) This is state on every `door` and `ladder` edge that has no obstacle. On a new floor every hatch starts shut and about half the doors, set by the seed (his). Draw the shut ones from their own stream off the seed, so the rooms, enemies and loot of every seed stay what they are on main.
2. **A shut one stops sight and walking.** Sight lines end at it, so the room beyond stays as it was: undrawn if never seen, otherwise shown from memory like any room out of sight today. Hearing and hunches are unchanged. A tap beyond a shut door or hatch walks her up to it and stops there with its choices showing (his). Nobody passes one without opening or breaking it.
3. **Her choices** (his, apart from the notes in brackets). Shut: open, peep, board up. Open: close, board up (and "look first" and "go in" exactly where a doorway offers them today). Boarded: take it down, as today. Broken: as an open doorway today, and it can still be boarded. Opening and closing each take a tiny bit of time (his, 2026-12-10 2:18 PM; this replaces "no time"): `RULES.doorTime`, 0.75 s, no stamina. The door is drawn swinging over that time and counts as shut or open only when it ends; a new order before then leaves it as it was. No ring for it: the swing is the sign. Both are allowed during a fight, as taking a barricade down is today. Boarding an open one shuts it first.
4. **Peep is today's look** (his): the same order, cost, skill and two failures. If she is noticed, the door flies open and the fight starts as it does today.
5. **The hatch is its own thing** (his), apart from its ladder: its own hover, name and choices (open, peep, board up; close, board up). She acts on it from the ladder's step in her room. The choices that sit on the ladder today move to the hatch; a click on the ladder is a climb, which stops at a shut hatch.
6. **Some enemies open doors, some cannot** (his; which ones is the planner's). A new flag per kind in `content.ts`: squatter, living armour, imp, warden and the gatekeeper open; rat, bat, slime and hound do not. One that opens does so as part of its move and leaves it open. Only the imp moves today; set the flag for all nine.
7. **One that cannot open turns back, unless it is chasing.** A patrol turns at a shut door as it turns at a barricade today (same event and line). A hunter that is not chasing waits.
   **A shut door hides her** (his, 2026-12-10 2:17 PM; this replaces the first version of this item), from notice and from noise, as a barricade does today. A hunter that loses her keeps the last room it knew her in (today's `trail`) and goes there, opening or breaking what is in its way. If she is not there and it cannot notice her from there, it picks one of that room's other ways out at random, from the sim's own stream, and searches the room beyond, opening or breaking as before (his: "they choose a random direction to search"). Finding nothing there it gives up and goes home, as a hunter that loses her does today. Noticing her at any point resumes the chase.
8. **A chasing enemy that cannot open attacks it** (his: "so doors have HP"; hatches the same). A door or hatch has 10 points. Each living attacker takes 1 point a second. Damage stays when the attacker leaves. At 0 it is broken for good and the group comes through.
9. **Boards.** A barricade adds 20 points in front of the door's own; they go first, and when they are gone the barricade is gone. Boards stop openers too: an imp breaks the boards, then opens the door. This replaces the 20 second timer (`RULES.breachTime`); one attacker against boards alone still takes 20 seconds. Building, cost and taking down are unchanged.
10. **Shown, not written.** Shut, open and broken are drawn and tell apart at a glance at both zooms. Damage shows as three steps of splintering, no number and no bar. A door or hatch under attack shakes and warns exactly as a barricade under attack does today, in the same panel line. Hover names: shut door, open door, broken door, and the same three for a hatch; "Ladder" stays.
11. **A ring in place of the count** (his). The seconds over running work become a small ring that fills, with no digits, for every kind of work that shows a count today (walls and barricades, searching, making camp).
12. **Automated players** open what is in their way. Every policy but bold peeps before opening where it looks first today.

Reference only, not a specification: boards 15b (Doors2) and 16b (Ladders2) in `docs/reference/mocks/map-readability/`, and the [research note](../../reference/RESEARCH-2026-12-10-doors.md).

## Out of scope

Locked doors, keys, and Mara breaking a door or hatch herself (the next stage, his pick). Enemies that slip under or through doors. Any change to what the audience pays or to fights. Being seen by range (watchers). The pickaxe mode. Doors on rubble or cracked walls. New art beyond stand-ins.

## Depends on decisions

In [DECISIONS](../../DECISIONS.md): "All hatches, about half the doors"; his words on enemies and doors; the hatch apart from its ladder and the ring ([PLAY-2](../P1.5/PLAY-2.md)); "Next stage, with locks and keys". The kinds and the numbers are under "Assumed".

## Checks

- `npm test`, with new tests for: every hatch shut and 40% to 60% of doors shut over 30 seeds, with each seed's rooms, enemies and loot the same as on main; sight ending at a shut door and at a shut hatch; a walk beyond one ending at its step with it still shut; open and close each taking `RULES.doorTime` and no stamina, an order given meanwhile leaving the door as it was, and an enemy that arrives during a close coming through; a noticed peep opening the door; a patrol turning; a hunter not noticing her through a shut door or hatch; a hunter going to the room she shut herself in, and, when she has moved on behind a second shut door, picking a way out that replays exactly from the seed, searching one room and going home, or resuming the chase when the pick finds her; a chasing imp opening and leaving it open; a lone chasing hound through a door in 10 s and through a boarded one in 30 s, two attackers in half that, and damage kept when it leaves; a broken one that cannot be closed and can be boarded; a save round trip, with an older save handled as the last stage handled one.
- `npm run bot 30`, all six policies, on main and on the branch, every line of both tables in `docs/stages/P1.6/BOT.md`. No policy may finish fewer floors than on main. Explain each line that moves. Also report, per 30 floors: patrols whose run is cut by a shut door at the start, doors and hatches broken by enemies, chases lost at a shut door, and peeps.
- `npm run build`, then `npm run shot`: every existing suite passes, plus a new suite driven by real clicks showing a shut, open and broken door and hatch at rest and hovered, at both zooms; the choices at each; a door halfway through closing; a peep; the hatch and the ladder hovered apart; a door at each step of damage and under attack; the ring over a search, a barricade and a camp; one phone-sized run by touch. Read the pictures.
- No warnings, no console errors. `node tools/docs-check.mjs`.

---

## Built

2026-12-10, branch `stage/p1.6-doors-and-hatches`. Fresh main baseline `8e932ae`, corrected brief `71bc75d` merged in `d969d35`. The two corrected simulation rules are in `e7f0e0e`, the swing drawing in `3d05fba`, the chase-on-contact and screen checks in `96edb94`. Playable build `2ca21ac`. Footer **Prototype build 2ca21ac (2026-12-10 12:37 UTC)**.

| Scope | Delivered |
|---|---|
| 1 | Independent seeded leaves. All 180 hatches and 323 of 630 doors start shut across seeds 1–30 (51.3% of doors). All 30 pre-door generation fingerprints match, including the RNG state. |
| 2 | Shut leaves stop sight and crossing at the near step. A click beyond one shows the choices. The room retains its previous knowledge. Mara's hearing and hunches keep their original range. |
| 3 | Open, close, board and dismantle at the face. The 0.75 s swing costs no stamina, stays interruptible and works in a fight. An enemy can cross during the close. |
| 4 | Peep uses the scout order, training, six stamina and both failure outcomes. Being noticed throws the leaf open and starts the fight. |
| 5 | Hatch lid and rungs have separate hover and click targets. The lid offers the actions. Tapping a rung climbs or stops at the hatch. |
| 6 | All nine kinds have the specified opening flag. A moving imp leaves the leaf open. |
| 7 | Patrols turn. Shut doors and hatches cut off hunter notice and excavation noise. The last sighting survives the loss. A hunter checks that room and one seeded exit, then returns home or resumes pursuit. |
| 8 | The leaf retains damage, takes one point per living attacker per second and breaks permanently at ten. |
| 9 | Twenty board points absorb damage first. An imp clears the boards and opens the intact leaf. Broken frames can still be boarded. |
| 10 | Separate silhouettes, three splinter stages, shaking, warning line and recenter button. Broken leaves have snapped wood on the hinge and sill. |
| 11 | Walls, boards, searches and camp work have a filling ring without digits. Swinging uses the leaf animation alone. |
| 12 | Bots operate reachable leaves through normal orders. Look-first policies peep. Rush and bold retain their blind-entry policies. |

**Assumed.** A fight permits a swing at Mara's actual step. The original in-fight board removal still works as before. An accepted replacement order cancels a swing. Enemy notice uses the existing movement cadence. A search choice excludes the incoming edge, camps, exits, sealed rooms and occupied rooms, using the existing enemy movement limits. With no eligible exit the hunter goes home. A discovered secret passage opens with an intact leaf. Excavation leaves an opening in the rock. Door attacks use the warning line without paying the existing barricade-only audience reward. The open hatch offers close and board, with entry on its rungs. A broken hatch also offers the former look action. An old v12 save starts a new floor; v13 keeps partial swings, damage, attack and search state. Per-policy counting conventions are in [BOT.md](BOT.md).

### Fix round 1

1. Open route doors and hatches after the original seeded draws. This applies only to newly generated floors.
2. Keep the three choices after a successful or quiet peep. Being spotted still starts combat.
3. Spend the crate on ordering boards. Keep the leaf open until the work finishes, including when a new order or arriving enemy interrupts it.
4. Open hatches offer Look first, Close and Board up. The rungs climb.
5. Visible, identified patrols name the door, hatch or barricade that turned them. Boards take precedence on a boarded leaf.
6. Count the exact native SwiftShader readback notice separately, including Chrome's final repetition suffix. Other warnings and errors fail the suite. Use Chromium's all-software WebGL fallback for the forced run.

### Fix round 2

1. Each floor item uses its own picture and hit target. Matching draughts share a count. Equipment on a common step uses separate rows.
2. The ring uses the current container's share of the existing search clock and sits above Mara on that container's vertical line. A bare search has one fill.
3. On seed 7 the first two rooms were both cleared and their open door emitted no light. Two open ladders at the right of the second room used the horizontal doorway wedge. Restricted that wedge to horizontal openings at its source. A shut door fills its arch with a dark leaf and two plain bands.
4. Camp [C] asks at the button. Make camp or a second C starts work at the current legal step. Stop, walking off or an arrival returns the two crates. The tent, rest and wake all use that step. When the tent shares a container step, its canopy is clickable above the container.
5. The old stoop shifted each shape's origin according to height without transforming its outline. This moved the top of a long handle independently from the hand. The equipped upper body now rotates and compresses about the hips as one piece, with a joined neck and arms.
6. The shut hatch ends at the near floor or ceiling. Its rungs stop on that side. An open lid folds back flat and its hit target follows it.
7. The ordinary gift meter is gone. Its earned crate flies from the viewer chip. The surge keeps its meter, marks and award animation.

Implementation choices for [FIX-2](FIX-2.md) include keeping an unanswered question tied to one room and step, allowing C to stop camp, and refunding any accepted replacement that actually ends camp. Instant inventory orders that leave camp running keep its reservation. Old paid work completes at the saved step. A previous floor's existing tent stays put.

### Fix round 3

1. Mara reads the contents and occupants along open horizontal and vertical lines, remembers the last sighting, and only gets Look first when a level is unreadable. Opening a shut occupied room starts a fight at its threshold, with the blind award determined from the pre-opening reading. Remote groups keep their old patrol and hunt rules.
2. Living foes in Mara's room step toward her every walking stride and engage at the existing reach. Retreat suppresses pursuit until she stops or leaves. The open-door and ladder arrivals in the capture both end in a fight after one enemy step while Mara stands still.
3. A shut hatch still covers the shaft. A previously seen room draws its own ladder segment below or above it, dimmed for memory.
4. The sim retains the fractional stride and distance walked across new orders, saves and direction changes. The view uses that same position. Repeats at 0.1, 0.2, 0.3 and 0.5 seconds match one uninterrupted order on foot and on the ladder.
5. The sim rolls a d20 for each container once, nearest first, from a floor-seed and room-ID stream. The thresholds are 16, 13, 10 and 7. A reward possible only with more skill gets a dim result even on a high roll. Practice counts a room with any passed check. Each room can log one thought. Bare-floor and directional checks retain their existing roll. Dice tumble for 0.50 s, gold for a marked pass and slate for a miss. A bright landing lasts 0.35 s and a dim landing 1.0 s, including its final 0.22 s fade. The next die starts when the previous one lands. Reduced motion holds the shown face still for the full interval. There is no audio or target number on the map.
6. Upward hatch orders walk to the ladder and climb to rung seven of eight, with Mara's hands at the lid and her feet below. She stays in the lower room, including for enemy arrivals and camp refusals. Crossing uses the final rung. A floor hatch still operates from the floor. The lower-room climb draws the seventh rung at hand height under the lid. Returning enemies reset to their generated places.
7. Crates are reserved at the start and returned on interruption. Stamina is paid only when the tent is finished. An older in-progress saved camp gets its prepayment credited on load.
8. A bot refused at an opening walks to the closest legal step before trying camp again. Equal-distance steps use the lower step number.
9. The camp question aligns to the map boundary, clear of the character panel.

The dice use a faceted numbered silhouette. At 1.55 the numerals, rotating edges, gold landing and subsequent mark are distinct. At 0.62 the motion and colour are easier to read than the number. It felt busy when the next die launched beside a dim one that was still fading. A bright result can be a cobweb. The threshold is available from the rules and omitted from the side panel. Ties between equally near containers use their index. For a mixed room the single log line prefers the glint, then the web. A directional thought already logged in that room keeps its line. After a wholly inconclusive room there is no new log line. The earlier room RNG slot is reserved on the main stream so a change to the number of containers does not itself shift loot or combat rolls.

### Fix round 4

The careful-floor test now checks a win in more than 6 and less than 45 minutes, at most two blind entries and at least one paid look on each seed. Intuition takes nine hunches per level. The camp question opens directly below the viewer chip inside the map column. Mouse, keyboard and phone captures measure the question against both the chip and the map bounds.

After the report (2026-12-11), the planner corrected nine hunches per level to seven. On 30 careful floors, levels 1, 2 and 3 were reached on 30, 22 and 5 floors after 13, 22 and 28 rooms respectively using the lower median. [Bot comparison](BOT.md#correction-from-nine-hunches-to-seven).

## Results

- `npm test` passed 207/207 across 15 files. Sixteen new stage cases plus the two-door escape cover timing, combat interruption, sight, notice, excavation noise, seed parity, patrols, breach time and save/replay. The escape test lets a hunter acquire Mara, then walks her behind two doors using ordinary orders.
- `npm run bot 30` finished 153/180 on each revision. Five policies finished 30/30. Rush finished 3/30. [Both complete tables, all moved lines, the new counters and paired audience-ledger differences](BOT.md).
- `npm run build` passed type-check and bundled 40 modules without a warning.
- After that build, `npm run shot` passed 14/14 suites at 1.00× on the default renderer, with zero warnings or console errors. Reviewed all 255 PNGs, including 55 P1.6 captures at 0.62× and 1.55× zoom and on a 390 × 844 touch viewport. The halfway capture is at 0.375 s. The existing boarded-hatch floor-strip check exposed a lid drawn across the walking surface. Fixed the lid placement and reran the suite at its original waits.
- In a separate real-time, ordinary-click run on seed 7, the dark-room tap stopped Mara at the first door at 1.5 s. She peeped, opened it, cleared the room at 7.4 s and had shut the door behind her by 8.6 s. The full-floor click replay on seed 15 reached the gate in 87 orders and 472 game seconds.
- `node tools/docs-check.mjs` checked all seven live documents and their local links. STATUS and DECISIONS are near their caps.

### Fix round 1

- 216/216 tests, 15 files. Across 30 seeds, 117 route leaves opened. Shut hatches 127/180, shut doors 259/630, whole/partial/blocked patrol routes 103/8/3. All match the planner. Each off-route leaf also matches its original seed.
- Bots finished 153/180 before and 154/180 after. Rush added seed 14. Patrols walking into Mara's room rose from 98 to 195. [Both raw tables and all 19 line changes](BOT.md#fix-round-1).
- Build passed type-check and bundled 40 modules. Footer `Prototype build 7887869 (2026-12-10 15:56 UTC)`. Then all 14 capture suites passed at 1.00× on the RTX 3080 and on forced SwiftShader. Reviewed 258 PNGs per renderer, including 58 for doors and hatches. Default reported zero warnings. Software reported 56 exact readback notices, zero other warnings and zero console errors. The first phone pickup fixture hit an arriving patrol; the checkpoint finder now verifies the pickup by playing it, at the original timeout. Docs check passed 7/7.
- Real-time seed 7: peeped, opened directly from the retained choices, cleared room 1, began boarding and walked away. The door was open, the boards absent and the crate spent.

### Fix round 2

- 232/232 tests across 16 files. The new cases cover every camp refusal, saving paid work, rest and wake position, and exact crate and stamina balances after each interruption.
- The six policies finished 154/180 on each revision. Nine of 19 lines changed. For example, hands built 100 forward tents against 107, and tool built 94 against 108. [Both complete tables and the paired explanations](BOT.md#fix-round-2).
- Type-check passed and Vite bundled 41 modules. Footer on seed 7: `Prototype build 8a7edef (2026-12-10 17:45 UTC) · floor seed 7 · progress is kept in this browser only`.
- On that build, both complete capture runs passed 15/15 at 1.00×. Reviewed 301 PNGs per renderer, including 43 new play-note pictures per renderer. RTX 3080 reported zero warnings or errors. SwiftShader reported 60 recognized readback notices, zero other warnings and zero errors. The full floor on seed 9 took 61 real orders and 401.4 game seconds on both. The new suites are under `artifacts/shots/p16-play-notes-2026-12-10T17-53-06-388Z` (default) and `p16-play-notes-2026-12-10T17-57-16-494Z` (software).
- Real-time seed 7 through 60 seconds: after clearing room 1, Stop on step 2 left 81 stamina and two crates, down from 91 and two. Arrivals interrupted the next attempts at 10 and 20 seconds. The first arrival left 71 stamina and two crates.
- During development the old crowded-floor check expected a pair of rings to pile, and the full-floor replay kept returning from a short rest without enough stamina to make onward progress. The fixtures now use matching draughts for the pile and rest to recovery on the winning route. A ceiling rung hit area covered the lid, the old camp timer needed an extra tick at 8 seconds, and a wheel over an overlay missed the requested zoom. Fixed the targets, the clock comparison and the capture aim. The new screenshots assert the measured zoom. A development capture also lost its preview page when the output directory was being rebuilt. In an overlapping software run, a pickup hop finished before its capture could pause it. The final full run passed that check at its original timing.
- Documentation check passed all seven live documents and their local links. STATUS and DECISIONS are near their size caps.

### Fix round 3

- Simulation tests: 241/242 across 17 files. Ten new regression cases passed, including the four repeat intervals, mid-stride reversal, standing contact, upper-rung peeping, exact door timing for known/blind entry, and 120 seeded container/skill combinations. The single failing test and the independent 12-seed audit are below.
- All six policies ran 30 floors before and after. Completions went from 154/180 to 153/180. The five non-rush policies each finished 30/30. Rush lost seed 17. [Full output, hunches, blind entries and the paired camp comparison](BOT.md#fix-round-3).
- The production build type-checked and bundled 41 modules. The verified footer reads `Prototype build 8d9cc9b (2026-12-11 00:21 UTC) · floor seed 7 · progress is kept in this browser only`. On a clean seed 7, real-time door, camp, Stop and search clicks reached 60.0 seconds, room 1 step 1, one room cleared and one blind entry. Stop preserved stamina.
- Capture totals after targeted reruns were 16/16 suites and 339 inspected pictures on each renderer, including 38 real-click round-three pictures per renderer. The RTX 3080 reported zero warnings or errors. SwiftShader reported 64 readback notices (four per suite), zero other warnings or errors. Both ran at 1.00×. The first gift capture expected hidden loot beyond an open door. The repaired setup reveals the item by opening a shut door and checks its first frame and entry. The door suite also exercises an unreadable enemy across a hatch. The three-room picture includes a remembered room behind the second, shut door. No capture wait was increased.
- The final round-three pictures are in local capture directories `artifacts/shots/p16-second-play-2026-12-11T00-30-05-754Z` (default) and `artifacts/shots/p16-second-play-2026-12-11T00-30-06-785Z` (software). Both show seed 3 rolling 10 dim, 18 gold/glint, 20 gold/cobweb, 4 dim and 10 dim. The documentation check passed all seven entries.
- On both renderers the full-floor browser replay won seed 9 in 60 real orders and 394.7 game seconds.
- The seed 7 opening puts Mara in the squatter's room immediately. The two views show contact first, then the open door and visible squatter from Mara's starting room after a real retreat. On seed 2 the upper rung gives choices below the lid. Neither an occupied ladder arrival nor waiting at an occupied threshold gives Mara a free look.

### Fix round 4

- All 242 tests passed across 17 files. All 12 careful test seeds won in 7.9–14.1 minutes with 0–1 blind entries and 6–16 paid looks. All 30 careful bot seeds met the planner’s limits. The longest took 15.5 minutes.
- Six policies finished 153/180 floors both before and after. The six intuition averages and the hunch counters in two rush timeout lines moved. Careful hunches fell from 19.5 to 15.5 per floor. [Full bot output and the floors reaching each intuition level](BOT.md#fix-round-4).
- TypeScript and Vite built 41 modules. The footer on seed 7 read `Prototype build 863d391 (2026-12-11 07:54 UTC) · floor seed 7 · progress is kept in this browser only`. The opening-minute check used the door, camp, Stop and search. The seed 9 replay finished in 60 real orders on both renderers.
- The five relevant capture suites passed on each renderer: show (22 pictures), actions (7), doors (58), play notes (43) and second play (38). All 168 pictures per renderer were inspected. The RTX 3080 reported no warnings or errors. SwiftShader reported 20 readback notices and no other warnings or errors. The two initial show runs chose the same output folder, so each renderer was run again into its own folder for inspection. The camp question clears both protected areas on desktop and emulated phone. The hunch pictures show the glint, web and directional clue, and the dice at 0.62 and 1.55.

## Known wrong

- Patrols hit a shut leaf before any existing obstruction on 92 of 114 starting routes. In play the shut leaf gives Mara a clear choice, but many patrols lose most of their route before she makes one. The specified door share and creature flags are intact.
- On seed 7 I had to select the same door again after a successful peep to open it. I felt the extra click on the next shut door.
- Rush has 233.3 knockouts per floor against 210.2 on main. Bold got seven Epic crates against three on main. The same combat, audience and gift rules now see different encounters.
- The old patrol log calls the obstruction a barricade even at a shut door. Item 7 expressly retains that line. A shut hatch shares its ladder step with Mara; her figure can cover the lid at far zoom. The open viewer card still takes up much of the phone map.
- An extra forced-SwiftShader run on `96edb94` returned warnings in 14/14 suites. It reported 56 “GPU stall due to ReadPixels” and 17 “GL_INVALID_OPERATION: glBlitFramebufferANGLE: Blit feedback loop” messages. The readback warning also occurred on untouched main. The cause of the feedback warning is unresolved. The local default-renderer check is reported above. Phone testing used Chrome touch emulation. Director play and acceptance remain pending.

### Fix round 1

The spent crate felt expensive when cancelling open-door boarding: I walked away with one of my two crates and no barrier. The specified upfront charge stays. Three starts remain blocked by rubble, and an occupant can still block a move on an open route. The earlier GPU-compositor SwiftShader run reported nine unfiltered framebuffer feedback warnings in four suites. The native trace places the blit in Chromium's resolve of the antialiased WebGL canvas for presentation. The same gift suite issued 2,200 native blits with multisampling and zero in a separate single-sample diagnostic. The driver reported identical read and draw targets; the exact driver state transition is unverified. Both SwiftShader modes used four samples in the actual game. [Chromium drawing buffer](https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/platform/graphics/gpu/drawing_buffer.cc#L1684) · [Software compositor modes](https://chromium.googlesource.com/chromium/src/+/HEAD/docs/gpu/swiftshader.md).

### Fix round 2

On seed 7 the first Stop returned both crates, but cost the full 10 stamina. The patrol arriving during my next attempt returned the crates and cost another 10. That felt expensive for a room with no tent. The planner's stamina rule stands. At far zoom a folded hatch lid is small beside the rungs. Mobile checks use Chrome touch emulation. Director play and acceptance are pending.

### Fix round 3

- The older natural-play test requires more than ten successful paid looks on each of its twelve careful floors. Its first failure is seed 1 with nine. Checking every seed separately also found 10 on seed 8, 10 on seed 9, nine on seed 10 and six on seed 12. Seed 12 finishes in 7.9 minutes against the same test's lower bound of more than eight. Open sight is free and the brief expressly excludes it from the look count. Both bounds remain in the test.
- Bold blind entries fell from 14.9 to 7.3 per floor, rush from 12.7 to 6.1. The doorway rule preserves blind entry at an unread shut door, but it cannot pay that bonus on an already-open line. Practice also rose substantially (careful 10.0 to 19.5 hunches per floor) even with the one-practice limit, since five containers give five chances for a pass. Both differences exceed the planner's expectations.
- The director's play verdict remains pending. Phone evidence uses touch emulation.

### Fix round 4

No careful player reached intuition 3 on seeds 1–30 (27 did before). The highest count was 22 against the new threshold of 27. Existing saves keep their stored skill until the next hunch recalculates it. Replaying a seed 2 save with 12 hunches and level 3 gave level 1 at the thirteenth hunch. Small dice are still hard to read at far zoom. Phone evidence uses touch emulation. Director play is pending.

## Verdict

(Gilad, after playing)

**Verdict (2026-12-28)**: accepted by Gilad with P1.6 to P1.18 together ("Accept and merge to main"), after playing the build at `ce090bb`; his six notes for what comes next are in [PLAY-1](../P1.18/PLAY-1.md). This replaces the earlier verdict line above.

# Learnings

Mistakes already paid for, so they are not paid for twice. Read the rows that match the task; skip the rest. Rows marked IL came from Gilad's IdleLauncher project (a Unity game) and were adapted on 2026-12-08: they are borrowed advice until this project has seen them hold. Rows marked DB happened here.

| # | When | What went wrong | Do this |
|---|---|---|---|
| IL-1 | Choosing checks | Whole-suite runs dominated changes whose effect was narrow. | Pick checks by what changed and who uses it. See the table in WORKFLOW. |
| IL-2 | Reading the repository | Huge documents were read in part, and history mixed into live rules caused rediscovery. | Live documents stay under their caps. History lives in `docs/history/`. Status is one file. |
| IL-3 | Proving progress works | Tests filled the cargo directly while real play could never fill it. | An automated player must reach it by normal orders from a fresh start. Fixtures prove rules, not reachability. |
| IL-4 | Clickable things | The drawn object sat away from its hit area; centred tests passed and players could not click it. | Hit areas come from the same numbers as the drawing. `npm run shot` clicks the drawn thing. |
| IL-5 | Claiming something is visible | A successful run produced black captures. | Open the PNG. Exit code zero is not a picture. |
| IL-6 | Reviewing a build | An editor ran the previous build while reporting success on the new code. | The game footer shows commit and build time. Quote that stamp when delivering, and check it when reviewing. |
| IL-7 | Art | Detail passes could not rescue a weak silhouette; batches were made before one asset was proven. | Shape, scale and pose at real game size first. One asset in the running game before a batch. |
| IL-8 | Art references | A copy of a copy replaced the director's original reference. | Keep the original reference and compare against it. |
| IL-9 | Rewards | Stale callbacks and repeated unloads paid out twice. | Only the simulation pays, once, and a test proves it across retreat, knock-out and reload. |
| IL-10 | Randomness | Shared random state made runs differ between tests. | The simulation uses its own seeded generator, saved with the game. A lucky seed is never chosen to hide a defect. |
| IL-11 | Playtest builds | A hidden test driver moved the player's character during review. | Automated players live in `tools/` and act only when run. The debug handle needs `#debug` and never acts by itself. |
| IL-12 | Preserving work | Late commits left large uncommitted trees. | Commit coherent work early, on the stage branch, even before acceptance. |
| IL-13 | Process | Tooling and frameworks were built before one real task proved the need. | No new tool, dashboard or recurring job until a concrete task needs it twice. |
| IL-14 | Hand-offs | One chat's summary of the director's words was acted on and was wrong. | Treat it as a report. Check his own message. |
| IL-15 | Findings | Every finding became a blocker, or a long investigation. | Decide per finding: fix, carry with a revisit reason, or block a named stage. Stop investigating when the next check would not change that decision. |
| IL-16 | Chat hygiene | Tool logs flooded the conversation. | Logs go to `artifacts/`. Report totals and failing lines. |
| DB-1 | Frame loops | `advance(seconds)` ran a full 0.1 s step for every 16 ms frame, so the game ran six times too fast. All rule tests passed because they used large steps. | Time is banked in `state.carry`. `npm run shot` measures the game clock against the wall clock and fails unless it reads 1.00x. Any new loop that turns frames into game time gets the same check. |
| DB-2 | Capture scripts | Killing an `npx` wrapper left the preview server running; the next run then failed or hit a stale server. | Await Vite's preview API, use its actual listening address and close that server in finally. A fixed startup sleep once sent Chrome to a refused connection. |
| DB-3 | Panels beside the map | A side panel that grew pushed the map taller and the bottom panel off screen. | Lay out the screen with a grid whose rows cannot grow (`min-height: 0`, scrolling inside the panel). Check a mid-game screenshot with a full pack, not only the opening. |
| DB-4 | Mocks about how the game looks | Options for the look of rooms were drawn as small diagrams, three to a board, and the director could not judge them: "this is so low resolution and detail it's hard to parse what it actually means". | A look question gets one scene at near game size with real variety in it (sizes, furniture, states), drawn from the recommended option, rendered and looked at before it is shown. Diagrams are for rules. |
| DB-5 | Measuring drawing cost | A redraw was reported as "5.7 ms before and after"; that was the display's refresh interval, and the same change cost half as much again per frame on a software renderer. | Measure the work in a frame (or run with the frame cap off, or on a slow renderer), not the gap between frames on a fast machine. |
| DB-6 | Citing a source for a design choice | A quote about monster counts (Dead Cells) was used to support a rule about loot, which the same article says is secret. The builder's review caught it. | Before a source carries a recommendation, check the quote is about the same thing. Say "no precedent found" when there is none. |
| DB-7 | A trial before a brief | The planner's trial of floor budgets lost one automated floor; the brief went out with the loss noted and not explained. The cause (free repeats leave fewer different pieces, so less armour at the gate) stopped the build at its gate. | Before briefing a rule from a trial, explain every floor a player loses, and count what the player ends up wearing, not only what was placed. |
| DB-8 | Floating controls over a map | Every button fit, yet the top-right alerts hid Mara on seed 1 and the card blocked a bottom-row item on phone. | Check the outer rooms with alerts and the strip up. Leave enough scroll room to reach the floor behind each corner. |
| DB-9 | Generated walk sheets | [ART.0](stages/ART.0/NOTE.md) had two nearly identical contacts. A new stride moved the grip and shrinking lost an eye on alternate steps. | Compare each reduced pose at room size before accepting the sheet. Register repeated parts and check the foot, grip and eye across the loop. |
| DB-10 | Cutting a whole figure | In [ART.0b](stages/ART.0b/NOTE.md) a near-perfect start pose hid grip gaps and sharp hips in motion. | Inspect the bent and crossing poses with the outer line on. Leave space above the tallest moving tool. |
| DB-11 | Borrowing a rule from another game | [P1.20](stages/P1.20/PLAY-1.md) took "go to the nearest known place" from a game seen from above; with storeys stacked it sent her to the room above instead of the door beside. | Before briefing a borrowed rule, count it on our floor from the side: where does it send her, and how far is the walk still left? |
| DB-12 | Handing a build over | The play link opened on the old floor and the stage sat behind a button; he saw no change. | The hand-over's first line says where the stage is and how to reach it. |
| DB-13 | Reviewing drawn art | The planner's review of ART.A2 (the lead, drawn) passed a figure in which the director then found fifteen faults of layering, joints and proportion: frames were read in small grids, and the checks read the skeleton and one standing pose. | Read drawn art at twice the size he plays at, beside the approved picture, frame by frame. A check counts only if it reads the drawn picture. |

## Adding a row

Add one only for something that will happen again. Say what triggered it, what was observed, and the remedy at the point of use. If a row turns out wrong, fix or delete it.

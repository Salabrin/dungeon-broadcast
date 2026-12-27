# P1.9: A workbench for the floor

Question this stage answers (a tool has no fun question): can the director, alone and in ten minutes, see whole floors, find out what one generation value does to them, and send back a set of values he likes?

Builder: Codex. Branch `stage/p1.9-workbench`, cut from `stage/p1.8-floor-generator` **after its fix round 2 is in**. Lines marked (his) are Gilad's words; every other rule is the planner's, listed under "Assumed". Background and references: [research](../../reference/RESEARCH-2026-12-12-dev-workbench.md). A working mock shows the intent: https://claude.ai/artifact/HfeC2UUhxQtHv5WJ19ugK1 ([page](../../reference/mocks/dev-workbench/index.html)). The mock is not the specification; this note is. The mock runs the planner's sketch generator; the workbench runs the game's.

His ask (his): "I need a proper tool to evaluate and tune map generation. I need a way to see the full generated map, and be able to zoom in and out, and I need a properly ui/ux'd dev menu for tuning the various values... Same goes for tools to view and tune enemy types and properties, equipment types and properties, character starting and additional stats, etc. Let's just make a good dev menu here for me."

This stage is the floor half, by his pick of 2026-12-12, "Two stages, the floor first". Enemies, equipment, the character, every other rule and a run of the automated players are the next stage.

**No play rule changes in this stage.** With no tuning set applied the game, the tests and the automated players behave exactly as on the branch's starting commit.

## Scope

1. **Where it lives.** New folder `src/dev/`. It may read the sim and call the generator; it never issues an order for the player and never changes a running game. It opens from a small "Dev" button beside the build stamp in the footer and from `#dev` on the link, as a full screen of its own; the game underneath is paused and comes back untouched when it closes. A build made with the environment flag `VITE_WORKBENCH=0` contains none of it: no button, no code. Its words live in one file in `src/dev/`, not in `src/ui/strings.ts`, which stays the player's.
2. **Every tunable is described.** Beside the numbers, one description for each value the generator and its passes read: a label in plain words, a group, a unit where there is one, least, most, step, and one line of help. This covers the weight words, the floor bounds, the four building plans, the packing tables, the ways between rooms, the room kinds (size, how often, at least, at most, how far from the start, dead end), the neighbour rules, the fill tables (what a room starts with, group size, bonus finds and supplies, shut doors, patrol length), enemy levels by depth, and containers by width. The panel is drawn from these descriptions; adding a number later means describing it, not writing interface code.
3. **A layer of changes over the defaults.** The defaults are the values in the repository. A tuning set is only the values that differ. Sets have a name, are kept in the browser, and can be switched, duplicated, renamed and deleted; "the game's defaults" is always first and cannot be edited. A value changed in a way the sim cannot honour (a least above a most, every plan at weight 0) is shown as an error on that value, with the P1.8 data check's own message, and is not applied.
4. **The panel**, on the right. Groups that fold; a search box that filters as he types (the label, the help and the group all match); a slider with a number box for a number, a drop-down for a weight word, a compact table for room kinds and for neighbour rules. A changed value carries a mark, shows what it was, and has a reset arrow; each group heading counts its changed values; the top bar counts all of them and has Reset all. Keyboard: tab order follows the panel, arrow keys nudge by one step.
5. **Changes as text.** "Copy changes" puts the changed values on the clipboard as short lines, one per value, with the build stamp and the set's name, and also shows them in a box for copying by hand (the published page cannot start a download and the clipboard can be refused). "Paste changes" reads the same text back into a new set and names every line it could not read.
6. **The whole floor**, on the left: a diagram drawn from the generated floor, not the game's art. Every room is its true box with its kind written in it; the ways between rooms are drawn by type (doorway, stairs, hatch and ladder, wall ladder, shaft); shut doors, rubble, sealed rooms and hidden passages are marked.
   - Free zoom (wheel, pinch, plus and minus) from the whole building down to one room filling the view, drag to move, Fit, and the zoom shown as a number.
   - Layers, each a switch: room kinds, enemy level by room, enemy groups with kind and level, finds and supplies and containers, the walk to the gate with its length in steps, distance from the start.
   - Click a room: its kind, size in steps and storeys, level, what it holds, what it joins and how, and **why it is this kind**: the kinds that could have been cast there with their final weights and which neighbour rule moved each one. A room placed because a count demanded it, or by the fallback, says so.
   - A line of facts for the floor: plan, size, rooms, steps to the gate, how many tries it took and the reason each failed try was thrown away.
7. **Seeds.** A seed box with previous, next and random. Changing a value redraws the same seed at once. "12 floors" shows twelve seeds side by side, small, and a click opens one.
8. **The passes.** A switch shows the floor after each pass of the generator: packed boxes, joined, cast, filled. The generator hands these over only when asked, so normal play pays nothing for it.
9. **The census in the tool.** Seeds 1 to 200 with the current set beside the same seeds at the defaults: every measure `npm run floors` prints today, with the change in its own column, and each room kind's share of floors as a bar with the default marked. It recounts after a change without freezing the page, and shows how far it has got. The measuring code is shared with `npm run floors`, so the two can never disagree; that command gains an option to read a pasted set.
10. **Play this floor.** A button starts the game on the shown seed with the current set applied, with a switch for the whole floor revealed. A tuned run keeps its own save and never touches the normal one; the footer says "tuned" and the set's name beside the build stamp for as long as it runs. Leaving it returns to the normal game.
11. **Made for a desktop screen.** At 1280 by 720 and up nothing is cut off and nothing needs sideways scrolling. On a phone the panel goes under the map and still works.

## Order of work

1. Descriptions and the layer of changes, with tests. 2. The diagram with zoom, layers and the inspector. 3. The panel. 4. Seeds, twelve floors, the passes. 5. The census. 6. Copy and paste, sets. 7. Play this floor. 8. Captures. Push at one of these boundaries if it cannot be finished in one go, and say what is in.

## Out of scope

Enemies, equipment, the character and the rest of `RULES` in the panel (next stage). A run of the automated players in the tool (next stage). Writing values back into the repository. Editing room shapes or drawing rooms by hand. New room kinds, new rules, any tuning of the defaults. New art or sound. A panel library or any other new dependency unless the report can name the need.

## Checks

- **Nothing changed for play**: `npm test` passes; `npm run bot 30` is identical, line for line, to the run on the branch's starting commit; `npm run floors` prints the same census as before.
- **Every described value is live**: a test walks every description, changes the value inside its range, and shows that the generator reads the new value (the census or a floor changes, or for a value that only matters rarely, the read itself is observed). A test fails when a number or table entry the generator reads has no description.
- **The layer**: a set holds only what differs; reset returns the exact default; a pasted text gives the same set that was copied; an impossible value is refused with the data check's message; the same seed and the same set give the same floor twice.
- **The shared census**: the tool's figures for the defaults equal `npm run floors`.
- **The flag**: a build with `VITE_WORKBENCH=0` has no Dev button and none of the workbench's code (search `dist/` for one of its words).
- **Tuned runs**: the normal save is byte for byte the same after a tuned run; the footer shows the set's name.
- `npm run build`, then a new capture suite by real clicks and keys at 1440 by 900, at 1280 by 720 and on a phone: the workbench just opened; zoomed out to a whole deep building and in to one room; each layer; the inspector on a cast room and on a room placed by a count; a changed value with its mark and the census beside the defaults; twelve floors; each pass; an impossible value; Copy changes; a tuned run with its footer. The full `npm run shot` still passes on both renderers.
- A warning or a console error is a defect.

## Assumed by the planner (say if any is wrong)

1. One tool inside the play link, opened by the Dev button or `#dev`; not a second link.
2. The floor is a diagram with kinds written on it, because it has to show twelve floors, half-made floors and numbers on rooms; the game's own look is one press away through "Play this floor" with the floor revealed.
3. Values reach the game as text through the planner. Nothing in the browser writes the repository.
4. A changed value redraws the same seed, so one floor shows the effect; the census shows the rest.
5. Desktop first.
6. Plain controls of our own, no panel library.
7. The workbench is left out of the Steam build by the flag.

## Deliver

Push the branch, fill in the section below, report. Do not merge, and do not edit STATUS or DECISIONS; list what you had to choose under "Assumed by the builder".

---

Built on 2026-12-13 from `5cd1169` plus planner main `cc6b516`. All eight steps. Footer **Prototype build df01835 (2026-12-12 23:58 UTC)**.

**For review.** Open Dev, enter seed 12 and click the bunk room #10. Look for the guard post bonus beside cells. Raise Deep building from 1 to 2. Seed 12 stays the same. Check the shaft bar in Census (49.5% to 60%), then Copy changes. The CLI accepts `npm run floors -- --set changes.txt` or `--set -` for stdin.

**Results**

- 335/335 tests, 26 files. The original five-second limit on `senses.test.ts:144` tripped under load on the starting checkout and during captures. The original file passed alone and the final full suite passed with the renderers idle. No timeout or assertion changed.
- Default bot output identical in all 215 lines, including unfinished runs. Default census identical in all 161 lines (200 seeds, 5,193 rooms, 18 rebuilds, no emergencies). All five browser statistic choices matched 1,730 default/current row pairs against the shared measurements.
- Build and disabled build passed. No workbench markers or button at `#dev` with the flag off. Played the first minute using the real controls. Pinch, keyboard nudges, duplication, deletion, rename, switch, copy, paste and reset checked.
- Both full `npm run shot` runs on `d947bbc` passed 21/21 suites and 509 PNGs each at 1.00×. No application warnings or console errors. SwiftShader reported its four Chromium ReadPixels notices per suite, 84 in all. The final build differs only in the seed field width and stamp, verified across all three output files. Repeated the new suite on both renderers at 1440×900, 1280×720 and 390×844. Inspected all 132 new pictures in `artifacts/review/artifacts/shots/p19-workbench-*`. Normal save identical through tuned play, reload and exit. Pinch reached 300%. The ten-digit seed fits.

**341 described values** in [words.ts](../../../src/dev/words.ts). Building 12, ways 10, weight words 5, room kinds 98, neighbours 9, packing 36, plan tables long 30 / deep 30 / block 32 / warren 28, contents 44, levels 3, containers 4.

### Assumed by the builder

- The first edit forks defaults. Named changes persist locally. Tuned progress lasts through reload in the same tab until leaving. Reveal fits the building and changes drawing only.
- Positive 32-bit seeds. Twelve consecutive floors start at the displayed seed. Distance means steps to the centre. Sizes use four-step cells and half-storeys. The inspector reports the actual neighbours already cast.
- Geometry decides each way type. Its setting is the chance to keep a compatible candidate. Zero on a neighbour means never. A seed 1 preflight catches exhausted settings. Other exhausted seeds show the generator’s emergency floor. Enemy selection weights belong to fill. Combat properties stay out.

**Known wrong.** The smallest labels are tiny in Fit and in twelve-floor thumbnails. Zoom or open a floor to read them. The phone gallery scrolls vertically. In revealed play, existing enemy level plates can overlap.

**Verdict.** Not played by the director yet.

## Merged P1.8 fix round 4

Merged main at `7a32941`, then P1.8 at `42eca70`. Footer `Prototype build fe09711 (2026-12-13 08:22 UTC)`. Both stores use version 16. An older tuned run is discarded and normal play resumes. The inspector counts containers independently of their checks. No workbench text or tuning depends on the hunch rules.

- Both builds clean. With `VITE_WORKBENCH=0`, no Dev button and zero workbench modules. All 402 tests passed in 26 files with three workers after a five-second timeout at `sim.test.ts:165`. No limits changed.
- Census identical to `497f759` (161 lines). Bot 30 matched all 215 lines of “After at `3499bd1`” in [BOT.md](../P1.8/BOT.md).
- Normal save byte-identical through tuned play, reload and exit at three sizes. Both rejected v15. Reloading mid-hunch matched uninterrupted play across 17 checks.
- RTX 3080 and SwiftShader each passed 21/21 suites, 547 pictures, 1.00×, zero application warnings or errors. SwiftShader logged 84 driver readback notices. The GPU workbench suite passed on retry after the check paused normal play on exit before reloading. The known phone door label overlap remains.

**Verdict (2026-12-28)**: accepted by Gilad with P1.6 to P1.18 together ("Accept and merge to main"), after playing the build at `ce090bb`; his six notes for what comes next are in [PLAY-1](../P1.18/PLAY-1.md). This replaces the earlier verdict line above.

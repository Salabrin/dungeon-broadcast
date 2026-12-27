# P1.12: Content out of code (build B): enemies, equipment and Mara as saved types

Question this stage answers (a tool has no fun question): can the director change an enemy, a piece of equipment or Mara's numbers, save it as a type of its own, and feel the difference in a tuned run within a minute, with nobody touching code?

Builder: Codex. Branch `stage/p1.12-content`, cut from the tip of `stage/p1.11-room-mix`. His words of 2026-12-13: "Let's keep going, I'll do a full review with the full feature set". Background: the [plan](../../reference/PLAN-2026-12-13-workbench.md) (fourth and fifth pass), the builder's own [design review](../P1.9/DESIGN-REVIEW-CODEX.md) (section B), the [P1.11 review](../P1.11/REVIEW.md), his notes ([PLAY-1](../P1.9/PLAY-1.md): "a standard character sheet way", "save archtype for the respective category I'm working on").

**No play rule changes and no change to the game's own content.** With nothing saved in the workbench, the game, the tests, the census and the automated players behave exactly as on the branch's starting commit.

The work is in two parts with a gate between them. **Commit part one by itself, with its results written below, before starting part two.** If part one cannot hold the checks, stop there and report.

## Part one: one catalog, same game

Today the game reads its content from module constants in many places: `ITEMS`, `FOES`, `BOSS` and the base lines `foeHp`, `foeAtk`, `foeXp` in `src/sim/content.ts`; Mara's `maxHp`, `maxStamina`, `xpNeed`, `startSupplies`, `groupShare` and her starting ladle in `rules.ts` and `game.ts`. Some readers cache at load (`sight.ts` keeps a reach map, `living.ts` keeps door openers and difficulty), `floorContent.ts` closes over enemy objects in its level gates, `checkFloorData` tests object identity, and `fill.ts` filters `Object.values(ITEMS)` in order before a random choice. A tuned floor today changes generation only (`createGame(seed, data)`); the running game still reads the constants.

1. **One catalog.** Enemies (the eight and the gatekeeper), equipment (every entry of `ITEMS`: gear, gifts, tools, draughts, the pouch), the enemy base lines (health 12 + 7 a level, attack 2 + 1.5 a level, experience 10 + 6 a level, the group share) and Mara (health 30 + 8 a level, stamina 100 + 5 a level above the first, experience 40 a level, starting supplies, starting weapon) become one value with a version number. Today's ids stay as they are (`rat`, `cleaver`). The order of entries is part of the catalog, because random draws depend on it; nothing may sort it.
2. **Checked on load.** References exist (a starting weapon, a draught, an enemy named by a floor type), shapes are connected and fit the pack, slots are known, protected ids are present. A catalog that fails is refused with the reason, and the last good one stays in use. A gear tier with nothing left to find is not refused (the game falls back to a lower tier today) but is listed as a problem.
3. **A game keeps the catalog it was created with.** The normal game always runs on the game's own catalog. A tuned run carries its own frozen copy, which survives a reload and later edits in the tool. Nothing writes into the content of a running game. Every reader (sim, view, ui, tools, the load-time caches, the level gates, the data check, the census lists in `src/dev/measure.ts`) reads the catalog of the game or floor in hand, by id.
4. **How** is the builder's choice (carried on the state, passed in, a frozen registry per game). Two limits: the simulation still replays exactly from a seed and its inputs, and the normal save keeps its format if it can. If the save version has to move, stop and say why before doing it.

## Part two: sheets that edit, and types that can be made

One step at a time, in this order. Each step is finished (checks, captures) before the next begins; if time or risk runs out, stop after a finished step, leave the unfinished one off the screen, and report.

5. **Equipment, the whole route first.** A piece opens from a room's contents, from the outline and from the Browser as a sheet in the inspector, on the same frame as a floor type: the Viewing and Editing lines ("Rusty cleaver · shared by every floor type"), Save, Save as new, Throw away edits, undo and redo, the status button. Controls by kind of value: slot as a choice; tier as a stepper (gift pieces show their gift tier, not editable here); attack, defence, stamina and sight as steppers; hands for a weapon; uses for a tool; **the shape as a grid he presses**, refused if it is empty, in two pieces or too big for the pack. A level choice shows the headline number at each merge level, from the game's own `bonus`. Under it, "Where it turns up": on this seed (rooms, pressable) and on the 200 census seeds. Then: edit, Save as new, Play this floor, find the piece and wear it.
6. **Enemies, as a character sheet.** Name and drawing; a level choice within its range; the block of health, attack and experience at that level, alone and in a group, made by the game's own `makeFoe` from the draft; then the editable lines: health and attack as multipliers of the base line (slider and number), level range (two thumbs), behaviour (sits, patrols, hunts), reach in steps, opens doors (switch), difficulty. "Where it turns up" as for equipment. The gatekeeper has the same sheet.
7. **Mara, and the enemy base lines.** Mara's sheet: start and per-level numbers for health, stamina and experience to the next level, starting supplies, starting weapon (a choice of weapons), and a table of what those give at levels 1 to 8. "Enemy base lines" is a sheet of its own for the three lines and the group share, with the same table. Both save like everything else.
8. **Making, renaming, deleting.** New is always a copy: Save as new, or Duplicate in the Browser. The copy gets its own id, which never changes on rename, a typed name, and is drawn as the thing it was copied from (no new art in this build). A new piece of equipment joins the finds of its tier, as the game picks finds today. **A new enemy joins every floor type's "Group enemy" rows at weight 1**, the weight every enemy has today, and the message says so. Delete shows everything that depends on the thing (floor types that weigh it, Mara's starting weapon, rooms on this seed) and offers a replacement or cancel when it is in use; unused things go at once, with undo. Things the code names cannot be deleted and say why: the pouch, the pickaxe, both draughts, the three guaranteed early pieces (`cleaver`, `pot`, `vest`), every gift piece, the gatekeeper. Their numbers can still be edited. Mara's starting weapon, whichever it is, counts as in use.
9. **Floor-type values that name an enemy are held by id**, as the room mix is held by name, so a made or deleted enemy cannot shift another's weight. Old stores and old text still load.
10. **Draft, saved, the game.** Content behaves as floor types do: an edit is a preview at once on the map, the 12 seeds and the census; Save keeps it in this browser; "Different from the game" marks it; reload brings an unsaved draft back. Content is one library shared by every floor type. Play this floor plays what is on show, draft included, and says "unsaved" in the footer as today.
11. **Text.** Copy changes carries content beside floor values, in the same file form with a version: changed numbers by id, and a made type in full. Paste and `npm run floors -- --set` read it, and still read every older text. This text is how content later becomes part of the game.
12. **The Browser's Enemies and Equipment tabs are tables**: name, drawing and the main numbers in columns, a level choice above, sortable for reading only. Changed and made things are marked.

## Also, from the P1.11 review

13. The missing-room problem names "At most 0" when that is the cause, and otherwise names the room type without picking a row.
14. Shares of floors show one decimal at most, in the mix rows and the census.
15. A selected room's name tag does not cover the room above it.
16. The status button says what it counts: floor types and things unsaved, values changed, problems.

## Out of scope

Room types shared between floor types, and making or deleting room types (the next build). Loot tables, enemy tables, budgets, room layouts, enemy drops, the room map, a dungeon of several floors. New art, new behaviours, new slots, new stats, the gift rules. Any other number in `rules.ts`. Running the automated players inside the tool. Any new dependency. Any change to the game's own values.

## Checks

- **Part one, same game:** `npm test`; `npm run bot 30` identical line for line to the starting commit; `npm run floors` prints the same census; floors for seeds 1 to 200 identical floor by floor, contents included; the full `npm run shot` (the simulation changed); a flag-off build has none of the workbench. The normal save is byte for byte the same before and after a tuned run, and an old normal save still loads.
- **Catalog:** each refusal in item 2 has a test; a refused catalog leaves the last good one in use.
- **Frozen run:** start a tuned run with a changed enemy and a changed piece; edit both again in the tool; reload; the run still plays the values it started with, and the normal game the game's own.
- **Live values:** every editable content value changes something measurable (a made foe's numbers, a worn piece's bonus, Mara's health at level 3, a find on a seed); a test fails if a field is on screen and dead.
- **Draw order:** sorting a Browser table changes no floor. A copy made and then deleted returns the same floors as before.
- **Ids:** renaming changes no floor; old P1.9 to P1.11 stores and texts load and give the floors they gave.
- **Delete:** each protected thing refuses with its reason; deleting a used enemy with a replacement keeps every floor type valid.
- `npm run build`, then captures by real clicks at 1440 by 900, 1280 by 720 and 820 by 700: each sheet at rest and with a draft, the shape grid refusing a split shape, the tables, Save as new and its message, a delete with dependents, a tuned run wearing a changed piece and fighting a changed enemy.
- A warning or a console error is a defect.

## Assumed by the planner (say if any is wrong)

1. **Content is shared by every floor type.** A rat is one thing everywhere; a different rat is a copy with its own name.
2. **A new enemy appears on every floor type at weight 1** until a floor type says otherwise. Enemy tables replace this in the game stage.
3. **New means a copy, drawn as its source.** No drawing editor.
4. **Things the code names can be tuned, not deleted.**
5. **Room types wait for the next build**, with their sharing.
6. **Saved content lives in this browser.** It reaches the game when he sends the copied text and a stage commits it.

## Deliver

Push the branch, fill in the section below (part one's results first, with its commit), report. Do not merge, and do not edit STATUS or DECISIONS; list what you had to choose under "Assumed by the builder".

---

## Built

### Part one · `cea6fad`

Branched at P1.11 `6cca88b` and merged main `f988840` for the docs. Kept the two completed stage notes where main had placeholders. The shared version 1 catalog contains the eight ordinary enemies, gatekeeper, 35 equipment entries, enemy base lines and Mara. Simulation, generation, reporting, automated play and rendering read the corresponding definitions. Catalog order controls draws. A normal save still uses version 16 and carries no catalog. A tuned state owns a deep-frozen snapshot, including across reloads and New floor.

### Part two

- `1727f8d` — equipment, shape grid, merge preview, where to find it, and the route from a copy to wearing it. Also the four A2 review fixes, including the room tag above the drawing and the one-decimal display for floor shares.
- `1d10ade` — enemy and gatekeeper sheets with the game's drawings and solo and group stats. `db0d590` — Mara and the enemy base lines with levels 1–8.
- `3f5c5ed` — copies, rename, protected ids, dependent uses and undo. `d1826e7` — Group enemy rows by id, including old positional input. `198ccb6` — draft recovery, single-sheet saves and frozen tuned runs.
- `1ea85f4` — versioned content in Copy changes, Paste and the floors command. `5964131` — sortable Browser tables. `1e6882b` — replacement wording, occurrence counts on the twelve seeds, compact table layout and the content suite in `npm run shot`.
- No simulation changes after part one. Room types remain read-only sheets. Loot and enemy table editors, budgets, layouts, drops, the room map and art remain outside this stage. Dependencies and the game’s own numbers are unchanged.

## Results

### Part one · `cea6fad`

- Recorded P1.11 before editing. `npm test` rose from 414/414 to 450/450 with 36 catalog cases. Production build passed. With `VITE_WORKBENCH=0` the bundle had no workbench markers, Dev button or backquote route.
- `npm run bot 30` matched all 215 lines byte for byte. Hands, tool, builder and rush finished 30, 30, 30 and 9 of 30 in 11.8, 14.4, 27.3 and 171.3 minutes respectively. Careful and bold both finished 30/30 with 126.3 and 163.6 end viewers. `npm run floors` matched all 161 lines. Mean tries 1.09. Rebuilt 18/200. Emergency floors 0. Forced fallback 0/5193 boxes (0.00%).
- Seeds 1–200 matched 200/200 SHA-256 hashes of the entire floor and final random state, contents and rejected attempts included. Checked all 200 initial normal game states against an archive of `6cca88b`. Also compared every floor in a cloned catalog against the game for all 200 floors.
- Chrome resumed a 24,440-byte P1.11 normal save after 7.3 simulated seconds. A changed rat, ladle and Mara survived two tuned reloads and later changes to the source. The original save matched byte for byte through Leave. The ordinary game used its own numbers.
- Full `npm run shot` passed 21/21. Repeated the first seven suites after tightening emergency catalog handling. All 21 on the 20:38 UTC build gave 677 captures including 196 workbench images, zero warnings or errors, 1× clock, unchanged saves at all four widths. Reviewed representative captures. Logs, paired lines, hashes and capture index stay uncommitted in `artifacts/b/`.

### Part two

- `npm test` passed 462/462 in 30 files. Starting point 414, part one 450, part two another 12. Two attempts timed out on the careful-player test at 5.49 and 5.05 seconds. The entire suite passed with three workers and again at the default worker count in 42.87 seconds. No timeouts, tests or assertions were relaxed.
- Repeated `npm run bot 30`, `npm run floors` and full floor hashing. Identical to `6cca88b` on all 215 lines, 161 lines and 200 floors respectively. Both production builds passed. Rechecked the flag-off bundle and both browser entry paths. Enabled footer stamp `1e6882b (2026-12-13 21:20 UTC)`.
- On seeds 1–200, compared each of the three old store versions and positional text with the old weighted table. All 800 floor pairs matched. Rename, removal of copies, saved-content text round trip and sorting each matched 200/200. Protected ids refuse deletion. A used enemy can be replaced across floor types. A bad recovery preserves the saved catalog. A conflicting single-sheet save is refused.
- `npm run floors -- --set artifacts/b/edited.txt` matched the in-memory 200-floor report exactly. The copied enemy appeared on 200 floors and the copied weapon on 160. The normal report was unchanged.
- Chrome content route passed at 1440×900, 1280×720 and 820×700. Reviewed the 63 final captures in `artifacts/shots/p112-content-2026-12-13T21-16-31-798Z/` including both tables, sheet previews, split refusal, creation, deletion with dependents, the twelve seeds, text, combat and worn gear. Fixed horizontal overflow on the level slider, made room for four table rows at 820, and clarified how a generated room redraws. Additional gatekeeper check in `artifacts/b/boss.png`.
- Seed 121, closet #6. Made Star with 19 attack. Saved rat health at 1.25×, drafted reach 10 and checked that Copy excluded the draft. Played the preview and saw “unsaved”. Edited Star to 28 and the rat to 2× while the run existed. Reloaded into the original frozen run. The rat had 24 health as previewed, Mara found and wore Star for 25 attack, and the normal save still matched after Leave. Reopening showed the later edits. Pasting restored 19 and 1.25×.
- The existing workbench suite also passed all four sizes including 390×844 by keyboard, with 196 captures. No warnings or console errors. Part one's full run covered 21 suites. The content suite is now part of the default shot command. Part two reran the affected browser suites separately.
- The extra `npm run docs:check` passed on a clean LF archive. On the Windows checkout CRLF adds 54 bytes to the unchanged `docs/DECISIONS.md` and the check fails by 48 bytes. The Git blob is identical to main (12,282 bytes). STATUS and DECISIONS are untouched.

## Assumed by the builder

- Keep the existing ids, generation order, save version and immutable game definitions. A missing catalog in an older tuned session means the original game catalog. Optional display names and source drawing ids travel with copies.
- The pack limit for one shape is the unexpanded 6×6 grid, with edge connectivity. A tier with only guaranteed opening pieces has no other gear to draw. Search previously assumed an exact tier existed. For an empty authored tier it uses the existing lower-tier fallback and grants no gear if none qualifies. Emergency geometry uses the original settings and resolves content against the running catalog.
- The level formulas retain their original origins. Health and XP use the level, stamina uses level minus one. Level-up healing uses Mara's health increment. Gatekeeper bounds constrain the exit level, which still respects the floor cap.
- Browser storage v4 keeps the saved library and draft recovery together. Older stores remain intact. A broken recovery leaves the saved version in use and reports the refusal. A damaged store is left untouched. Edits are checked against every floor type, including saved and draft combinations. A dependent change may need saving first.
- Save changes only the open sheet. Save as new uses its draft and restores the source. Browser Duplicate uses the saved source. Rename and delete take effect immediately, with undo. Names are unique across the library, up to 60 characters. Copies take increasing custom ids, keep the original drawing and append in draw order.
- Copies of ordinary gear keep the tier. Wearable gifts and tier-zero weapons make ordinary tier-one finds. Copies of the gatekeeper join ordinary enemies, capped at level 8. The original gatekeeper retains the game's upper bound of 99. Table stats compare at the chosen level, with ineligible enemies dimmed. Sheet previews stay within the actual range.
- Replacement keeps an existing enemy weight. If the deleted type was enabled and the replacement was disabled, the latter returns to 1. A choice that would leave no eligible enemy is refused. Mara's slot is rewritten directly. Generated rooms draw again from the remaining catalog. No fixed room overrides.
- “Where it turns up” counts home rooms and opening or hidden finds, once per census floor. It excludes later gifts and random events during play. Gallery counts are enemies or rooms containing the piece.
- Text uses a catalog v1 header, sparse fields by id, a full definition for each copy and null for deletions. Pasting a different versioned library replaces shared content and its drafts together, after a warning, with undo. An unchanged catalog or legacy floor-only text preserves existing content drafts. Invalid imports leave the current library in place.

## Known wrong

- The five-second natural play test is sensitive to CPU contention. The Windows CRLF documentation check also has the pre-existing size issue above.
- The pouch, draughts and tools have fixed roles and no random gear tier. Their sheets support tuning and renaming. They have no Duplicate or Save as new action. Giving a second id those roles would need pick-up or tool rules beyond this build.
- A replacement for a randomly generated find is a new draw. The editor cannot promise a particular item in a particular room. This follows the existing generation rules.
- Director play and acceptance remain open. The shared play link has not been republished.

**Verdict (2026-12-28)**: accepted by Gilad with P1.6 to P1.18 together ("Accept and merge to main"), after playing the build at `ce090bb`; his six notes for what comes next are in [PLAY-1](../P1.18/PLAY-1.md).

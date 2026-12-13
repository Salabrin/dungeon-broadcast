# Workbench 5 · Independent design review

## Verdict

Keep the context outline, map, inspector and separate Browser. I would build a smaller first pass.

1. Keep the selected room, visible result and named edit target together through regeneration and Undo.
2. Give each edit one owner. Make copying, relinking, deleting and exporting safe across references.
3. Show why a target was missed and compare against a fixed baseline before adding more controls.

## First notes

I started at Floor 1, seed 5. I understood the left list before the picture. Names is lit, but at 44% I can’t read a single room name. Two presses on guard post in the list gave me a Back to guard post. A double click on the picture got me inside. Now the list and the picture make each other useful.

I dragged the left empty locker from .30 to .47. I like seeing the old value right there. I knew the layout was shared. I only learned the number of places I’d changed from the toast after saving. “All saved · 1 change to the game” made me look for where that change went.

I tried Save as new from Container. Good dialog, it says I’m copying the room. I left the box ticked. I’m now editing guard post variant while looking at the only guard post, with a different crowd and different exits. One thing is unsaved and the Save button says Saved. I wanted to see the variant and save the whole thing.

Delete used by 1 really did delete it. Why am I looking at shaft? Undo clears the problem but leaves shaft up. Alt-left shows the variant selected on the left and guard post on the right. Alt-right takes me back to shaft. At this point I don’t trust my next edit.

I raised guard post from 4 to 14. Seeing 1.8 a floor beside the weight is great. The percentage went from 69 to 94 and says it was 75. When was “was”? I’ve scrolled the name of what I’m editing and Save out of sight. At 125% zoom the editor disappears below the map.

I thought 12 floors meant the rest of the dungeon. There are three. Guards says 29% squatter and gives me 20 out of 20 at level 1. I can work out why from the ranges. I’d like the tool to do that for me. And I want to click the 13 finds in 38 and see the 25 misses.

## Findings, most serious first

I used [mock 5](../../reference/mocks/dev-workbench-5/index.html) from disk on [main ce19ce6](https://github.com/Salabrin/dungeon-broadcast/tree/ce19ce6f5e9f88d72ae038b2c6b89e20c2155d60), in a fresh Chrome window by hand, then with Puppeteer. I saved the notes above before researching other tools or reading the planner’s material. All seed results below are from the sketch. I checked [the stage](https://github.com/Salabrin/dungeon-broadcast/tree/a388e4bc02b5a71b443a8e51b0319901aaef6d5c/src) separately by reading its source.

### 1. Must fix before building · An unrelated inspector can look live

Repeat the locker sequence above, including Delete and Undo. After Undo the middle still showed guard post and the inspector stayed on shaft. A designer correcting the pictured result could change a shared definition elsewhere.

Keep two persistent lines above the work, even when scrolled. For example, after copying the room the intended state would read

> **Viewing** Floor 1 / seed 5 / guard post variant / 1 of 1
>
> **Editing** guard post variant · used by Standard floor · **Save room type**

After a recast, follow the intended type to a matching occurrence and label the jump. If absent, offer a clearly marked sample or the next matching seed. Never silently reuse a room index. Back restores location, filter, zoom and selection if still valid. Undo restores data and resolves selection again. A deliberately independent inspector needs a visible pin, as in [Unity](https://docs.unity3d.com/es/2020.2/Manual/InspectorOptions.html). Start with follow-selection only. Borrow [Unreal Outliner’s two-way focus](https://dev.epicgames.com/documentation/unreal-engine/outliner-in-unreal-engine) for repeated rooms.

### 2. Must fix before building · Save has three different boundaries

- **Room mix.** Save as new kept my copy and left its parent dirty. Offer **Save copy** or **Save copy and add to Standard floor**, with the proposed weight and affected links shown first. Save both changes together for the latter. List any other pending edits to that parent separately.
- **Neighbours.** Changing guard post beside cells from ×3 to ×6 reported two unsaved rooms for one difference. Saving guard post cleared both. The promised neighbour singleton is missing. Browser → One of a kind has dungeon, Mara and enemy base line. A symmetric rule needs one owner and one diff, reachable from both rooms.
- **Changes → Export.** I raised the finds minimum without saving. The exported JSON had 13–13 while the saved copy still had 9–13. Export serializes the working draft. Label the three states **Preview**, **Saved here**, **Different from shipped**. Export the validated saved set, with a choice to review and save pending edits first. Keep draft recovery on reload.

Gilad’s [save instruction](PLAY-1.md) concerns the type. Keep that promise even when the tool stores all types in one file. [ResourceTables](https://store.godotengine.org/asset/salmiakki-studios/resourcetables/) usefully separates editing multiple records together from the runtime data format.

### 3. Must fix before building · Delete can change what spawns elsewhere

The menu gave a count, then immediately deleted my in-use variant. The floor still referenced it. Worse, the mock’s `eff` substitutes the first table for a missing floor table. Reordering content can now change rewards. And **Used by** on vault hoard missed the fixed gate hall container. It listed two indistinguishable vault containers and the gatekeeper’s drop.

Index every reference, including fixed content, zero-weight rows and neighbour pairs. Distinguish configured links from active uses. Show the exact paths before deletion, offer compatible replacement or cancellation, and undo the replacement and delete together. Allow quick undoable deletion of unused records. [Unreal’s Reference Viewer](https://dev.epicgames.com/documentation/en-us/unreal-engine/reference-viewer-in-unreal-engine) distinguishes dependencies from referrers. [Carbon](https://v10.carbondesignsystem.com/community/patterns/remove-pattern/) scales confirmation to impact.

### 4. Must fix before building · The warning can prescribe the wrong fix

I compared the sketch’s requested counts (`want`) with its actual counts (`tot`). Each experiment starts clean on Standard.

| Experiment | Result | What to show instead |
|---|---|---|
| Seed 65, untouched | 13 groups requested, 12 spots, 12 groups. No problem shown. | Capacity short by one. Jump to affected seed. |
| Empty guards, seed 5 | 13 groups requested, 18 spots, 11 groups. Warning blames capacity on 161/200 floors. | Highlight the empty override on the affected spots. |
| Empty vault hoard, seed 5 | 13 finds requested, 38 boxes, 12 finds. Capacity blamed on 200/200 floors. | Gate hall → guaranteed container → empty table. Open it. |
| Set finds to 0–0 | Seed 5 still gives one. Mean 1.015 across 200. No problem shown. | Show guaranteed minimum and flag the conflict. |

The census combines three shortfalls, hides rates at or below 5%, and never counts excess. Keep the current seed’s explanation visible independently of aggregate alerts. Let me press each total to see requested, guaranteed, eligible, filled and skipped, grouped by reason. Separate failed builds and retries from content shortfalls. [Dungeon Architect](https://docs.dungeonarchitect.dev/unreal/snap-grid-flow/sgf-check-performance/) plots retries across test cases. Reject invalid inputs at source too. I could save a guard post weight of 414 despite a numeric maximum of 40.

### 5. Should fix · Comparisons lose their meaning

On guards, 2/7 is the raw squatter share. At level 1 only squatter qualifies, so its actual chance given a filled spot is 100%. At level 3 it is 2/5. Show filtered rows, reasons and recalculated odds at the selected level. Keep 20 picks as illustration. For loot, show the chance given a fill separately from observed finds per floor. A rare item can be working perfectly and miss all 20 draws.

For shipped types, “was” compares with shipped defaults. For my new Tower the comparator rebuilt itself with my edited floor settings. Deep showed 60.5% on both sides internally. Pin the source at duplication, allow **Compare with saved** and **Compare with shipped**, and compare identical seeds. [Loot Table Workbench](https://seltzer5044.itch.io/loot-table-workbench) separates exact odds, pinned comparisons and seeded trials. Its independent rolls assume replacement, a poor fit for the stage’s limited item pool.

### 6. Should fix · The long form and tiny map survived the redesign

The matching icon key, linked cleaver sheet, slot and tier filters and direct locker drag all earned their space. Filtering head and tier 2 left just lampcap. But the key explains hidden names only after I open it. At 820×700 selecting a room left the inspector starting 870 pixels down. At 390×844 even the floor drawing was below the initial view.

Keep selection labels at screen size. Offer **Frame room**, visible Open and a collapsible outline. On narrow screens switch between Map, List and selected details with the same breadcrumb and a return to the exact view. Put Building, Mix and Contents jumps beside the sticky owner. Keep numeric placement alongside drag, consistent with [W3C’s pointer alternatives](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html). For the dungeon, keep one reorderable list and one visual summary. Duplicating Open and Change type in both panes buys little, as [VS Code’s view guidance](https://code.visualstudio.com/api/ux-guidelines/views) cautions.

### 7. Matter of taste · Browser defaults

I’d default to the Browser table for tuning enemies side by side and cards for recognizing rooms. Keep both views of the same records, as the [plan](../../reference/PLAN-2026-12-13-workbench.md) proposes.

## The model and the seven choices

Use the hierarchy for **where I am**. Use references for **what I’m changing**. A dungeon owns ordered floor slots. Each slot points to a floor type. A seed produces an inspectable floor and rooms. A generated room points back to its type, which owns its geometry constraints and spot layout. A spot inherits the floor’s table or references an override. Show the resolved source beside it. Tables point to equipment or enemies. An enemy can point to a drop table. Mara and the enemy baseline have their own sheets.

Avoid making every noun a reusable type. A spot can have a stable ID within its room. A supplies spot needs no table today. The mock let me add a second enemy spot but `fill` considers only the first qualifying one per ordinary room. Disable the second until Gilad decides whether several groups can share a room. Show the real room width, entrances and blocked positions before treating a percentage along a line as a valid layout.

1. **Floor owns mix — yes.** Keep relative weight and per-floor count limits together. Otherwise a global maximum of two can defeat a floor intended to be full of guard posts. Keep physical fit on the room type. Mark reserved placements and fallback separately. Moving count limits is a proposal beyond A’s weight change.
2. **Floor budgets, no empty entry — yes for guaranteed output counts, with conditions.** The [recorded choice](../../DECISIONS.md) covers enemies and finds. The [goal](../../reference/RESEARCH-2026-12-12-generation.md) is comparable value across differently sized floors. A target of 10 filled boxes followed by 20% empty rolls yields eight fills on average. Retrying until ten fill cancels the emptiness choice. [Minecraft Bedrock](https://learn.microsoft.com/en-us/minecraft/creator/documents/introductiontoloottables) allows an empty entry, useful when the author means ten *attempts*. Keep that distinction explicit.

   I recommend reserving guarantees inside the target, checking capacity and positive eligible entries, then distributing the remainder among distinct eligible spots. Report impossible targets before play. **Gilad to decide** whether to accept short floors or retry generation, which early and sealed rewards count, whether to allow repeated equipment, and whether supplies get a separate budget. In the sketch, Standard averaged 2.91 repeat finds per floor (items beyond the first of each ID). Compare usable gear, duplicates, enemy bodies and XP by floor size. Equal box and group counts alone cannot establish equal value.

   The [planner’s review](../../reference/RESEARCH-2026-12-13-workbench-review.md) overreads [Dead Cells](https://deepnight.net/tutorial/the-level-design-of-dead-cells-a-hybrid-approach/). It scales monster counts with combat space and charges different costs for monsters. Its loot recipe is withheld. That supports considering threat and density. It supplies no evidence for fixed loot counts or excluding empty entries. The no-empty recommendation stands on our design goal.
3. **Enemy tables and level gates — yes initially.** Membership chooses the cast. Level limits protect reuse. Validate every reachable level after spot overrides and show gaps before Save. Do not add a second range to every row.
4. **Enemy drops — support the requested link, defer the chance rule.** Offer one explicit chance on the enemy and a conditional item table. Across Standard seeds 1–200 I summed group size × enemy chance, including the gatekeeper. Killing everyone would add an expected 3.24 items to 10.93 opening finds per floor if each kill rolls once. This is arithmetic on mock data. Actual kills and pickup rates remain unknown. Gilad should choose per kill versus per group and bonus versus reserved rewards. I’d test a separately reported combat bonus first to avoid taking loot away from exploration.
5. **One Save convention — yes.** Named Save and discard for each singleton, no duplication. Put the shared pair rules in one reachable record. Saving a room must leave unrelated drafts intact.
6. **Words — mostly.** Use **12 seeds**, **Filled containers**, **Chance at this level** and **Saved in this browser**. Keep **Room type** throughout, including Census where “Room kind” remains. The fourth pass says samples have no seed. The room sample is seedless, but Cellars opened at seed 5 and advanced to 6. Call it **Test floor**.
7. **No per-room overrides — yes for now.** [Tiled](https://doc.mapeditor.org/en/stable/manual/using-templates/) supports real overrides and detachment. Those make sense when the instance persists. Here a reroll may erase the site. A new type still cannot guarantee a one-off. If Gilad needs exactly one, propose a required placement with min and max one and an explicit failure when it cannot fit.

## Three jobs, start to finish

I counted each press and each completed field edit once, including focus and commit in a numeric edit. Scrolling and reading are extra. Thinking points are my decisions or interruptions. Each route starts fresh on Standard, seed 5.

**Make Tower · 10 steps, 3 pauses.** Save as new → name Tower → confirm with Floor 1 checked → Deep 2 to 10 → guard post 4 to 14 → Save → status → Save all 1 → close status → 12 floors. I stopped over replacing Floor 1, which comparison to trust, and why the dungeon needed saving. The seed stayed Block. Over the same 200 seeds Deep rose from 25.5% to 60.5% and guard posts from 1.205 to 1.77 per floor. The gallery made the difference visible. Offer a paired view from the copy dialog.

**Put Moth on a floor · 20 steps, 4 pauses.** Browser → Enemies → New → name Moth → choose squatter → Create → Enemy tables → dungeon dwellers → Add enemies → Moth → Add 1 → Save → close Browser → focus Find here → type Moth → Next four times → select plain room. I had to choose a base, find the table Standard uses, infer why creation already counted as saved and decide how long to search. At weight 1 the trial showed three Moths, seed 5 had none, seed 9 had a level 3 Moth. Add **Find first occurrence in 200 seeds** beside the row, with a reason when none qualifies.

**Raise opening loot · 7 steps, 3 pauses.** Next twice → Census → raise minimum to 13 → Save → Map → reload. Seed 7 had 9 in 46. Its requested count was nine, so it had met the low end. I had to distinguish one poor roll from a low mean, fill rate from item quality, and a target from capacity. With 13–13 it gave 13 in 46 after reload and the mean rose from 10.9 to 13.0. This tests quantity only. For missing specific gear follow the container’s effective table and check eligibility instead.

## What I would actually build, in order

Keep A before B and B before room population. A makes today’s game easier to inspect. B gives tables real things to reference. Building the room editor first would bake in rules that still need Gilad’s decision.

**A1 · Keep a complete floor loop.** Move Dev out of the footer. Retain seed, generation passes, trace, key, gallery, Census, preset exchange and Play this floor with a way back to the same selection. Use the new frame with read-only linked sheets. Retain the existing field validator and use stable IDs for history and undo. Start with named copies of the existing presets. Keep all current controls discoverable through section search, including advanced values absent from the mock. The [dev code](https://github.com/Salabrin/dungeon-broadcast/tree/a388e4bc02b5a71b443a8e51b0319901aaef6d5c/src/dev) already has most of the loop. Replace the automatic save in `workbench.ts` → `sets.ts` with a draft and explicit Save. Keep recovery separate. No need for editable multi-floor runs here.

**A2 · Prove the mix separately.** [FloorData](https://github.com/Salabrin/dungeon-broadcast/blob/a388e4bc02b5a71b443a8e51b0319901aaef6d5c/src/sim/floorData.ts) carries kinds and weights. Resolve each old preset’s weight words through its own edited weights, then present a numeric mix keyed by stable IDs. Preserve old indexed paths on import. Adapt back to the existing [cast order](https://github.com/Salabrin/dungeon-broadcast/blob/a388e4bc02b5a71b443a8e51b0319901aaef6d5c/src/sim/floorgen.ts) first. [Plans](https://github.com/Salabrin/dungeon-broadcast/blob/a388e4bc02b5a71b443a8e51b0319901aaef6d5c/src/sim/plans.ts) reserve shafts, required rooms and a plain fallback. Removing a weighted row must not remove those roles. Preserve zero-weight trace behaviour, neighbour multipliers and random draw order. Sorting the Browser must never reorder draws.

Keep `census.ts`’s existing time-sliced recount until measured. Label pending results by revision and reject stale ones. `measure.ts` reads static content lists, and the kind comparison assumes matching rows. Compare the union by ID. Extend [existing checks](https://github.com/Salabrin/dungeon-broadcast/blob/a388e4bc02b5a71b443a8e51b0319901aaef6d5c/tests/workbench.test.ts) with old preset round trips, exact per-seed floors, rejection sequences and final random state, identical default CLI census for seeds 1–200 and unchanged bot output against the pre-change stage. Matching two reports built on the same changed generator can miss a regression.

**B · Separate extraction from authoring.** First load unchanged [definitions](https://github.com/Salabrin/dungeon-broadcast/blob/a388e4bc02b5a71b443a8e51b0319901aaef6d5c/src/sim/content.ts) into a versioned catalog and prove the same parity. Then enable one complete room → equipment → edit → saved copy → tuned play route before general creation and deletion. Keep IDs independent of display names. Validate references, shapes, slots, tier coverage and protected IDs on import and export. [FloorContent](https://github.com/Salabrin/dungeon-broadcast/blob/a388e4bc02b5a71b443a8e51b0319901aaef6d5c/src/sim/floorContent.ts) captures enemy objects in predicates. `checkFloorData` tests object identity. Rebuild predicates and lookups from validated IDs, including cached sight and door behaviour, pack, gifts, combat and UI. A file alone cannot change these safely.

Use the same [rules](https://github.com/Salabrin/dungeon-broadcast/blob/a388e4bc02b5a71b443a8e51b0319901aaef6d5c/src/sim/rules.ts) for sheets and play. Mara starts at **38 HP** in the stage, **30** in the mock. Paired foes scale HP and XP. Freeze the catalog with a tuned run, test reload after later edits, and reject incompatible imports without replacing the last valid library. Preserve [normal save isolation](https://github.com/Salabrin/dungeon-broadcast/blob/a388e4bc02b5a71b443a8e51b0319901aaef6d5c/src/main.ts) from `dev/run.ts` session storage. Compare normal save bytes before and after tuned play and test old saves whose items have been retired.

**Room stage · Get the rules before building the controls.** [Fill](https://github.com/Salabrin/dungeon-broadcast/blob/a388e4bc02b5a71b443a8e51b0319901aaef6d5c/src/sim/fill.ts) has early guaranteed gear, a pickaxe, sealed and store rooms, bonuses, a nonrepeating gear pool and draughts. [Fixture positions](https://github.com/Salabrin/dungeon-broadcast/blob/a388e4bc02b5a71b443a8e51b0319901aaef6d5c/src/sim/positions.ts) are separate. The stage diagram includes search draughts and pouch cache, the census sums opening loot, and the mock counts filled boxes. Give each measure its own name. Agree allocation and drop rules with Gilad, then test them on real seeds before enabling layout edits. Expect changed census and bot results here. Explain the differences and retain deterministic replay.

## References and limits

Links above go to the sources for each claim. External editor behaviour comes from fetched documentation and product descriptions. I tested the mock itself. Local evidence under `artifacts/review5/` includes `pair.png`, `zero.png`, `vault-empty.png`, `seed65.png`, `tower-12.png`, `moth-room.png`, `changed-loot.png` and `820-picked.png`. No screenshots are tracked.

This was a [design review](DESIGN-REVIEW.md). The mock has no playable run, so I could assess generated differences but not difficulty or feel. Narrow Chrome views do not establish touch or screen reader usability. I did not build the stage or run parity tests. The checks above are recommendations for the eventual implementation.

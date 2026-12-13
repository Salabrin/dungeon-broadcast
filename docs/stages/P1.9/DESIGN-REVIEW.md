# Workbench design: an independent review (brief for the builder, 2026-12-13)

Gilad, on the fifth workbench mock: "This looks good overall, what I want to do now is a design review from Codex. Give me a prompt, doc, and a way to share this interactive mock with Codex so it does its own design research, finds references, and gives feedback on the design".

This is a review, not a stage. **Nothing is built, and no code changes.** The outcome is one written report that the director reads.

## Why you

The planner designed this mock over five rounds and then reviewed its own work. A second, independent view is wanted, and you built the workbench that exists today (`src/dev/`), so you also know what each idea would cost in the real code. Disagree freely. A review that agrees with everything is worth little.

## What is being reviewed

The design of the developer workbench: the tool the director uses to look at generated floors and to tune and author content (floor types, room types, enemies, enemy tables, equipment, loot tables, the player character).

- **The mock:** `docs/reference/mocks/dev-workbench-5/index.html`. One self-contained file, no build step. Open it from disk in a browser. Its only outside request is a font stylesheet, and it works without it.
- It keeps its state in `localStorage` under `workbench-mock-v5`. Clear that, or use a fresh browser profile, for a clean start. "About this mock" at the top right lists what is made up.
- **Made up in the mock, not in the game:** loot tables, enemy tables, room layouts, enemy drops and their chance, the floor budgets, the room mix as shown, floors 2 and 3. Its floor generator is a sketch written by the planner, not `src/sim`.
- **What exists in the game today:** the P1.9 workbench on `stage/p1.9-workbench` (not accepted, not merged), and the generator's inputs in `src/sim/floorData.ts`, `plans.ts`, `floorContent.ts`, `content.ts` and `rules.ts`.

### Pressing it from a script

Drive it with `puppeteer-core`, the way `tools/capture.mjs` does, and take screenshots into `artifacts/` (never committed). Use real clicks where you judge how something feels. These handles in the page reach each screen quickly:

| To see | Run in the page |
| --- | --- |
| A floor with a room selected | `pickRoom(cur.rooms[3].id)` |
| Inside that room | `go('ctx:room:' + cur.rooms[3].id)` |
| A floor type (room mix, budgets) | `go('floor:standard')` |
| An enemy table, a loot table | `go('pack:guards')`, `go('loot:common finds')` |
| A sample room from the Browser | `go('open:kind:guard post')`, leave with `act('endsample')` |
| The dungeon and the run at a glance | `go('ctx:dungeon')` |
| The Browser | key `b`, or `act('browser')` |
| Problems, unsaved, differences | click `#changed` |

Also try by hand: press a room twice, drag a container, change a weight in the room mix, Save, Save as new, delete something in use, undo, Alt with the arrow keys, a narrow window.

## The order to work in

The order matters, so that your view is your own.

1. **Use the mock cold.** Before reading the planner's review, spend real time in the mock and write down what you understood, what confused you, and what you expected to find and did not. Keep these first notes in the report as they were.
2. **Do your own research.** Find how real tools solve the same problems: game editors, level and dungeon generators and their tooling, content and loot table editors, inspector and outliner patterns, and the usual UX and developer-experience guidelines. Look for sources the planner did not use, and for sources that argue against choices in the mock.
3. **Only then read the planner's material:** the fourth pass of [the plan](../../reference/PLAN-2026-12-13-workbench.md), [the sources](../../reference/RESEARCH-2026-12-13-workbench-review.md), and the director's own notes in [PLAY-1](PLAY-1.md). Say where you agree, where you do not, and where the planner misread a source.
4. **Check it against the code.** For each large idea, say what it would take in this repository and what it would put at risk (determinism, the save, the census staying identical).

## What the report must answer

Write `docs/stages/P1.9/DESIGN-REVIEW-CODEX.md`:

1. **Verdict** in five lines or fewer: is this the right design to build, and what are the three things you would change first?
2. **First notes**, from step 1, unedited.
3. **Findings, most serious first.** For each: where in the mock, what is wrong or missing, why it matters to someone doing real work in the tool, the reference that supports you, and the change you propose. Mark each as must fix before building, should fix, or a matter of taste.
4. **The model.** Is the hierarchy right (dungeon, floor, floor type, room type, spots, tables, enemies, equipment)? Is anything owned by the wrong thing, missing a link, or answered in two places? Would a different model be simpler?
5. **The seven choices** put to the director at the end of the plan's fourth pass: your answer to each, with reasons. Choice 2 (the floor's budget says how many, and no table lists "nothing") departs from the common loot table convention; give it particular care.
6. **Workflows.** Walk three real jobs end to end and count the steps and the places where you had to think: make a second floor type that feels different; make an enemy, put it on a table, and see it on a floor; find out why a floor gives too little loot and fix it.
7. **Buildability.** The plan proposes build A (the frame on existing values, floor types creatable, the room mix moved onto the floor type), build B (enemies, equipment and the character out of code into a content file), then the game stage "what is in a room". Is that the right cut and order? What is underestimated?
8. **References.** Every source with a link. Quote only what a page you fetched actually says, and mark anything from memory as "(memory)". Do not invent a link. Do not commit third-party pictures; link them.

Words and pictures of an alternative layout are welcome where they explain a finding faster than prose. Keep the report readable in one sitting, with the detail under the findings.

## Limits

- No code changes, no changes to the mock, no stage work. Do not start other agents.
- Work on a new branch `review/workbench-design` cut from `main`. Commit the report there and push. No pull request, no merge.
- A design question that changes how the game plays goes to the director; name it in the report and do not settle it.
- The setting is inspired by a genre. Nothing specific to *Dungeon Crawler Carl* or *The Primal Hunter* may appear, in the report's examples too.

## When done

Reply with: the branch and commit, the verdict, the three changes you would make first, and anything you could not check and why (for example, no web access, or no browser).

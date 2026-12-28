# How a stage runs

[AGENTS](../AGENTS.md) holds the rules. This page is the procedure.

## The loop

1. **Brief.** The planner writes `docs/stages/<id>/NOTE.md` from the template below. Any design question the stage depends on goes to the director first, with a recommendation; the stage does not start on a guess that would be expensive to undo.
2. **Build.** One builder, one branch (`stage/<id>-<short-name>`). Rules first, with tests; then the view; then look at it running.
3. **Check.** Run the checks the table below calls for. Read the screenshots. Write results into the note, including what failed and what was not checked.
4. **Deliver.** The builder pushes the branch and reports. The planner reviews it against the brief, runs `npm run build`, republishes the play link named in STATUS (the link belongs to the planner's account), updates STATUS, and tells the director: the link, the build stamp, what to try, what is known to be wrong, and the fun question.
5. **Verdict.** The director plays and accepts, rejects, or accepts with changes. Record his words in the note. Findings become: fix now, carry as a known limitation with a reason to revisit, or a blocker for a named later stage. Repairs to a rejected build stay with the builder that made it.
6. **Close.** Merge on acceptance. Bring DESIGN and ROADMAP up to the accepted build. Add a LEARNINGS row if something will recur. Trim STATUS.

## Stage note template

```
# <id>: <name>
For <a new | the existing> builder conversation. Branch <name>, cut from <where>.
## Fun question
<what playing this should tell us>
## His words
<the director's words this stage answers, with dates and links into DECISIONS>
## Today, checked against the code at <commit>
<what the code does now, where the stage touches it>
## Scope
<what the player can newly do>
## Out of scope
<tempting things this stage does not do>
## Checks
<rows from the table that apply, plus anything special>
## Assumed by the planner (say if any is wrong)
## Results
<the builder: date, commit, build stamp, tests n/n, bot summary, screenshots folder, own decisions, known wrong>
**Verdict**: <the director's words and date, or "not played yet">
```

A note records one stage; it is not a diary. Fix rounds, reviews and play notes go in their own files beside it (`FIX-<n>.md`, `REVIEW.md`, `PLAY-<n>.md`).

## Which checks fit which change

| Change | Checks |
|---|---|
| Documents only | `npm run docs:check`. Links resolve. No claim about the game that was not observed. |
| Rules or tuning (`src/sim`) | `npm test` for the affected behaviour, with a counter-example as well as the happy path. `npm run bot` before and after any tuning change, every player, and record in the note each summary line that moved. |
| Anything that pays out (loot, experience, supplies, later currency) | A test that it pays exactly once, including after retreat, knock-out and reload. |
| View or panels | `npm run shot`, then read the PNGs: is the thing there, legible, not overlapping, at desktop and phone width? Zero console errors. Game clock at 1.00x. |
| What can be clicked | A real click in `npm run shot` on the drawn thing, not only a call through the debug handle. |
| Saving | Round trip through reload. Old saves either load or are refused cleanly; never half-loaded. |
| New art | One asset in the running game at real size, moving, before any batch. Compare with the director's reference, not with other generated assets. |
| Before the director or anyone else plays | All of the above that apply, on the exact build being published. Play the opening minute yourself through the real buttons. |

A stage's checks should take minutes. If they would take much longer, say so before running them.

## Working with a second agent (Claude and Codex)

The repository is the shared room. Briefs, fix notes and reviews live in it; a prompt only points the builder at them.

- A stage brief is a file in the repository (and, when GitHub hand-off is in use, the body of an issue). The builder's reply is commits and the stage note.
- Exactly one writer per branch at a time. A reviewer comments; it does not push to the builder's branch.
- Each agent reads AGENTS.md and STATUS.md at the start. Neither relies on what the other "said" outside the repository.
- If the two disagree about what the director wants, they ask him; they do not settle it between themselves.
- While the director still carries prompts by hand, every prompt given to him says, in the same message, whether it belongs in a new conversation with the builder or in the existing one.

## Tools

| Command | What it does |
|---|---|
| `npm run dev` | Local game with live reload. |
| `npm test` | Rule tests (seconds). |
| `npm run bot [n]` | Six automated players (hands, tool, builder, rush, careful, bold) over n seeds; prints finish rate, minutes and knock-outs for each, and counts for doors, intuition, sight, viewers and gifts. |
| `npm run floors [n]` | Generates n floors (200 if not given) and prints a census of what they hold. `--set <file>` measures a tuned set. |
| `npm run build` | Type-check and build to `dist/`. `npm run typecheck` does the first half alone. |
| `npm run shot` | Plays the built game in headless Chrome, one suite after another, and writes screenshots plus `result.json` to `artifacts/shots/<suite>-<time>/`. Fails on console errors or a wrong game clock. `SHOT_SUITE=<name>[,<name>]` runs only those suites; `CHROME=<path>` names the browser. |
| `npm run sheet` | Pictures of twelve generated floors from the built game, fog lifted and labelled. |
| `npm run docs:check` | Fails if a live document is over its size cap or links to a missing file. |

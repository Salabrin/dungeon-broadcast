# ART.C1 round 13: the hall's arches set out in order

Brief for the builder, EXISTING concept conversation, branch `stage/art.c1-concept` (after `a3e3657`). Output in `art/concept/round13/`. Nothing under `src/`. Read [the room rules](ROOM-RULES.md) first; rule 16 is new today. The planner's review of round 12 is in [REVIEW-ROUND-12](REVIEW-ROUND-12.md).

## What Gilad said about round 12 (his words, 2026-12-29)

- AE2, the barracks in grey stone: **Love**.
- AE1, the clan hall in grey stone: **Fine**. "This is OK with the exception of the way the arches are laid out. Look at some references and fix it, it looks stupid to have 3 different width of arches randomly"
- AE1-B, the blue hall: **No**.
- The stone: "Grey, as in AE1". The wall and the materials: "Yes, this is right: one material, and rich enough". The ladders: "Yes, this is what I meant". Next: "One more room round first".

**Decided by him:** stone is grey. The one masonry is right and rich enough as it is. The ladders are right. Change none of these. The planner's own finding that the wall had become too plain is not his view and is dropped: add no wear, no variety, no new wall field.

## The planner's reading (checked in `round12/kit.json` and `layout.mjs`)

The hall's one run of arches has piers at 0.52, 6.75, 21.83 and 24.59 steps, so its three arches span **6.23, 15.08 and 2.76 steps**. The pier positions were taken from where the window and the gate happened to be, and the arches filled what was left. Nobody sets out an arcade that way.

**References (fetched today):**

- An arcade is "A series of arches supported by columns or piers." ([Glossary of Medieval Art and Architecture, University of Pittsburgh](https://sites.pitt.edu/~medart/menuglossary/arcade.htm))
- "The simplest example of a visual rhythm is a line of like-sized openings separated by like-sized wall areas." and "If every second opening differs, a sequence can become A–B–A–B;" (Tom Gurney, [Rhythm](https://www.thehistoryofart.org/architecture/theory/rhythm/))
- Durham Cathedral's elevations "were designed with an emphatic alternating system", which "provides a heavy point of emphasis every second bay" (Professor Stalley, [Columbia University, Medieval Architecture](https://projects.mcah.columbia.edu/medieval-architecture/htm/sr/ma_sr_discuss_dc_design_int.htm))

So real arcades vary, but always to an order: equal bays, or strong and weak in turn. The planner's own knowledge, not fetched: a run may also have one wider bay in the middle of equal ones, as a gateway has. Three unrelated widths is none of these.

## Scope

**Step 1. The rule as data.** In `kit.json` each run of arches names its order: `equal`, or a written pattern. `layout.mjs` sets out the piers from the order and the room's span **first**, and fits the movable things afterwards. A check fails when the bays of one run differ by more than 2% without a pattern that says so.

**Step 2. Set out the hall again.** The span between the end piers is 24.07 steps. Equal bays of about 4 to 6 steps give four, five or six arches. For each count, list in the report what it clashes with, then choose:

- Fixed by the game's plan, never moved: floors, the two ladders, the stair, the walkway and its chains.
- Movable to suit the bays: the window, the niches, the barred gate (either size, his words: "Either; it is only a concept room"), the pennant, furniture and people.
- An opening sits on the centre line of its bay (rule 13). No pier stands directly behind a ladder or behind an upright of the bunk (rule 2: no look-alike doubled behind). Nothing crosses the gate.

**Step 3. One arch for the run.** Every arch in the run is the same drawing at the same size, cut for the chosen span (rule 15: nothing stretched). With bays of 4 to 6 steps the arch can be rounder than the flat 15-step one; draw it as the barracks arches he loved are drawn. Piers, caps and plinths as now.

**Step 4. Two halls to choose from.** **AF1** with the count you judge best, **AF2** with the next best count, everything else identical. Grey stone, the round 12 masonry, natural oak, the same light.

**Step 5. The barracks stays.** AE2 is loved: do not rebuild or change it. Report its bay widths against rule 16 for information (its two-arch run is 4.77 and 5.09 steps) and change nothing.

## Out of scope

`src/`, the barracks, the wall field, stone colour, wear, richness, ladders, the plans, new rooms or characters. At most **two** generations (the arch for the new span, and one spare); say what each was for. No key is written into the repository, a prompt, a log or the chat.

## Checks

- Every round 12 check still passes for both halls.
- New: bay widths per run against its named order.
- `git diff --stat` shows only `art/concept/round13/`. Logs go to `artifacts/`.

## Report

One commit. `pick-kit5.png` with AF1 and AF2, AE1 beside them for comparison, and a close-up of one arch springing from its pier. The table of bay counts against clashes. The table of rules against pictures, sixteen rules now. What your own eye still finds wrong. Do not call anything approved; the director decides.

## Assumed by the planner

- That equal bays are the order he wants; AF1 and AF2 let him choose how many.
- That the window, niches and gate may move to suit the bays.
- That a 7% difference in the loved barracks is not worth touching.
- Every number.

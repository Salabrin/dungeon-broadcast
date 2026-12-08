# P0.3: The pack

**Ready to build once P0.2 is delivered.** Gilad locked the shape pack, the full-card tooltip and the turning inputs on 2026-12-08. The numbers and small rules marked assumed in DECISIONS are the planner's and change at his word.

Fun question: when loot has a shape and the pack is small, is deciding what to carry, wear and leave behind a pleasure or a chore? Does a draught on the belt make pushing on tempting?

Builder: Codex. Branch: `stage/p0.3-pack`, cut from `origin/stage/p0.2-living-floor` after P0.2 is pushed (or from `main` once P0.2 is merged). Do not start before then. Source: Gilad's notes of 2026-12-08, recorded in [DECISIONS](../../DECISIONS.md). Layout and behaviour reference: [the mock's source](../../reference/mocks/pack-shape-mock.dc.html), whose logic class is plain JavaScript and whose pixel positions are a starting point. Where the mock and this note differ, this note wins. Numbers are tunable and live in `rules.ts`; shapes and items in `content.ts`.

## Scope, in build order

**1. Items become things.** Every item is an instance with an id, a definition, a merge level, a turn (0 to 3) and one place: a pack cell, a body slot, a belt pocket, or the floor of a room. Definitions gain a shape of 1 to 5 cells that hints at the object. Everything goes through `issue()`: move, turn, wear, take off, leave, pick up, merge, drink.

**2. The pack.** A 6 by 6 grid. New loot goes into the first gap that fits, trying all four turns; with no gap it lies on the floor of that room and the log says so. Things left on a floor stay in that room. A side pouch (2 more columns), found once per floor by searching, is the first "pack that adds room"; until then the columns show as one hatched, locked block.

**3. Body slots over a figure.** Head, neck, body, belt, legs, feet, hands, main hand, off hand, two rings, each drawn on the matching part of Mara. A two-handed weapon empties the off hand; a shield takes a two-handed weapon off. What comes off goes to the pack, largest first, or to the floor if it cannot fit. Existing rule stays: no changing gear mid-fight. New content is thin on purpose: fire axe and halberd become two-handed; add one shield, one pair of trousers, one pair of boots, one belt, one ring (stamina), one neck piece (Perception +1).

**4. The pack screen.** An HTML panel over the map, opened by a button and by I. The clock keeps running. Drag to move or wear; right-click wears or takes off; drop on the floor strip to leave. A held item shows its footprint on the grid, green where it fits, red where it does not, and turns with R, E, Space, right-click, middle-click or wheel down (Q or wheel up the other way). Floor items show as dashed outlines. No side panel of buttons. The view only sends orders: fitting is decided by the rules.

**5. Tooltip: the full card.** Sections in this order: name; kind line (family, one or two hands, stack size); footprint drawn small; one headline number; extras, one per line; "if Mara wears it", the net change to each stat counting everything that would come off; controls as key caps. No rarity yet; leave the name colour neutral.

*Cut line. If the stage is running long, deliver to here and report; the rest becomes P0.4.*

**6. Draughts and the belt.** *"Potions, for each thing that can be reduced."* A health draught (restores 40) and a stamina tonic (restores 50), found as loot and by searching, stacking to 3 in one cell. One belt pocket without a belt, three with one; taking the belt off sends the extra draughts to the pack. Mara drinks from a pocket at any time, including in a fight; from the pack only outside a fight.

**7. Merging.** *"Merge mechanics, NGU style."* Dropping an item on its twin uses up the dragged one and raises the other's level by one plus the dragged item's level, each level adding 1 to its headline number, to a cap of +3. Draughts stack instead.

## Out of scope

Rarity, neighbour effects, auto-pack, "merge all", "wear the best", auto-drink (all wanted later, each earned in play). Selling. Controller and touch turning. New art. The audience.

Keep `firstFit` and "what changes if worn" as pure functions in `src/sim`; the later conveniences and the bots will reuse them.

## Checks

- Rules tests: four turns return a shape to itself; a fit is refused out of bounds and on overlap; auto-place tries turns, then the floor; floor items survive leaving the room and a reload; two-handed and shield displacement, including the no-room case; belt off empties pockets two and three; a merge uses up exactly one item and cannot exceed the cap; a draught pays once and the stack drops by one; pack drinking is refused mid-fight; same seed and orders replay exactly.
- `npm run bot 30` before and after. Teach the careful player to wear upgrades, leave its worst spare when full, and drink below 40% health. It must finish every floor; report minutes, knock-outs, items left behind and draughts drunk. Do not retune fights to hide a change.
- `npm run shot` with real drags and key presses: the open pack; a held item with a green and with a red footprint; an item turned by R; the two-handed tooltip showing a gain and a loss; a floor outline; three belt pockets; phone width. Read the PNGs. Zero console errors, clock 1.00×.
- A P0.2 save is refused cleanly.

## Deliver

Push the branch, fill in the section below, report. Do not merge. The planner reviews, republishes and tells Gilad what to try: fill the pack and choose what to leave, swap to a two-handed weapon, merge a twin, drink in a losing fight.

---

Built: not yet.

Verdict: not played yet.

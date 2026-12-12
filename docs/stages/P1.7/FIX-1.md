# P1.7 fix round 1 (planner, 2026-12-12)

For the builder's existing P1.7 conversation, on `stage/p1.7-line-of-sight` after `a09304b`. Two changes to the automated players in `tools/botlib.ts`. No rule of the game changes. Why: the [review](REVIEW.md), findings 2 and 3.

## 1. A bot that has begun to rest rests on to 95% stamina

In `chooseCareful`, a rest starts as today (low, or health under 95%, or stamina under 80% of the limit). Once she is resting, the stamina test is 95% in place of 80%. Health is unchanged. Closing the doors first stays.

Why: leaving at 80%, the walk to the shut door takes her just under 80%, she stops at the door to open it, and the bot sends her back to rest: open, close, rest until the clock runs out. The brief's item 10 caused it; the planner did not count it.

Tried by the planner on the 30 seeds with exactly this change: careful, bold, hands and tool finish 30 of 30; hands 11.1 minutes, tool 14.0; careful ends on 135.6 viewers, bold on 194.1; `sim.test.ts:169` and `senses.test.ts:160` pass.

## 2. A bot shut in by its own boards takes one down

When a bot is low and has no route to a camp because of a barricade it built, it removes the board on the shortest way to the camp (the `remove` method it already uses for the frontier) and goes. If it cannot, and it carries the crates, it camps where it stands. Builder on seed 9 must finish; `walls.test.ts:215` then passes.

## 3. The rush comparison's time allowance

`sim.test.ts:177` ran past five seconds on the builder's machine and passed on the planner's. Give it the 30 second allowance the other 30-seed tests have. That changes how long it may run, not what it asks.

## Checks

`npm test` (275 of 275), `npm run bot 30` before (`a09304b`) and after with every moved line explained, as a "Fix round 1" part of BOT.md, `npm run build`. No captures: nothing visible changes. Add a short "Fix round 1" part to NOTE.md.

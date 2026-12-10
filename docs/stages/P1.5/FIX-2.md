# P1.5 fix round 2: tests green again, camps safe, rest that survives the pack

For the builder of P1.5, on the same branch (`stage/p1.5-a-place-in-the-room`), after `349bf91`. Source: the planner's [review](REVIEW.md) of fix round 1, findings 1 to 4. Two of these correct the planner's own wording in FIX-1.

## 1. The careful player stops walking between two pieces of loot

Seeds 12 and 23 never finish. On seed 12 the careful player ends in one room with a tonic on step 1 and a ribbon on step 8, walking from one to the other until the clock runs out. `equipBest` in `tools/botlib.ts` drops its worst carried piece when a wanted piece does not fit, without checking that the wanted piece fits afterwards; next time round it picks the dropped piece up again. Before positions that cost no time. Now each try is a walk.

Fix it in the policy, at its cause: drop a piece only when a trial shows the wanted one then fits, and do not go back in the same visit for a piece dropped to make that room. Keep the scores, thresholds and time limits. Both failing tests pass with their assertions untouched, and careful finishes 30 of 30.

If you find the game itself lets a player get stuck here (not only the bot), say so and stop there; do not change a rule for it.

## 2. A camp is safe, resting or not

FIX-1 said a group "that arrives starts the fight, as today". That was wrong: no group ever entered a room with a camp. Take out the exception added for the camp she rests in (`campBlocks` in `living.ts`): groups keep out of every room with a camp, as on main. Replace the test of a rest interrupted by a patrol with one that shows a group does not enter the camp while she rests.

## 3. Handling the pack does not end a rest

Only an order that makes her walk or work ends a rest. Wearing, taking off, turning, moving, pocketing, merging, drinking, leaving a piece at her feet and picking up a piece that lies on her own step all leave her resting. The bot's rule of finishing its recovery before it touches equipment can go if it is no longer needed.

## 4. The gifts capture suite passes inside the full run in software rendering

In headless Chrome with software rendering, `npm run shot` fails in the gifts suite in two full runs out of two, at the phone step that clicks the crate, presses the skip key and waits for the reveal (`shot-gifts.mjs`, the `phone-skip-full` picture). The same suite passes when run alone, and it passed in a full run of `e4de26d`. The actions suite failed once in three runs (`#inventory .piece[data-item="13"]` not found). Find out why, say whether the hover growth or the walk to the crate is involved, and make both pass in three full runs in a row under software rendering. Do not lengthen a wait to hide a slower frame; if a frame got slower, say by how much.

## Assumed by the planner (list it again in your report)

- Item 3 is the planner's reading of Gilad's "tap the tent and then enter rest mode".

## Not in this round

Everything listed under "Not in this round" in FIX-1, including the crossing of an occupied room from the ladder to the right-hand doorway.

## Checks

- `npm test`: every test passes. No assertion weakened, none skipped.
- `npm run bot 30`, all six policies, against `55117d0`, every line with signed differences.
- `npm run build`, then `npm run shot` three times under software rendering, every suite, PNGs of the last run read.

Push to the same branch, add a "Fix round 2" part to the end of NOTE.md, and report. Do not merge, do not open a pull request, do not edit STATUS or DECISIONS.

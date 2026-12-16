# P1.16 review (planner, 2026-12-16)

Branch `stage/p1.16-holes` at `eeef0d6` (rules `d1db3bd`, the game `1295c4b`, the workbench `bad0074`, four follow-up fixes to `87bae73`, results `eeef0d6`), cut from P1.15 `25fd39c` with the corrected brief of `d80a97d`. Reviewed as built by the planner; not played by the director, not accepted, not merged.

## Verdict

Built to the [brief](NOTE.md) as corrected with his three notes. Mara aims the pickaxe herself: a button and the key P show every stretch she could break, a floor or ceiling at the step she picks. A broken floor is a bare hole. From above she may drop (a fall that costs a share of her health, stuns from a storey and a half, and can knock her out) or pay a crate for a ladder; from below she can only build. Bats fly through holes both ways and strike from a ladder; other enemies come down a hole when the drop does no harm, and hounds and rats also when it hurts and they are coming for her. The part-one gate held with no limit changed.

## What was checked, and how

- `npm run build` clean. `npm test` 558 of 558 in 40 files (525 before).
- `npm run bot 30`, my own run, equal to the builder's table: careful 30 of 30 at 12.7 min with 1 knock-out, hands 11.8 with 3, tool 13.6 with 4, builder 27.2 with 5, bold 9.3 with 11; rush 8 of 30. 92 of 180 floor lines differ from `25fd39c` (my two trials moved 33 and 68).
- `npm run floors`, 200 seeds: byte for byte the P1.15 census. Nothing generated has moved.
- A build with `VITE_WORKBENCH=0` has none of the workbench's words.
- Full `npm run shot`: 26 suites. One, `p11-gifts`, timed out once on a wait in the capture script and passed when run alone. No error from the game.
- Code read against the brief: the fall table (`falls` in `src/sim/rules.ts`: nothing, a tenth, three tenths with 2 seconds, six tenths with 4, all of it), who passes a hole (`src/sim/holes.ts`), the three places enemies pick a way (`src/sim/living.ts`), the knock-out by a fall (the same routine as a lost fight), a stunned fighter neither acts nor strikes.
- **Real patrols on real floors** (my own script, seeds 1 to 200, Mara left at the start, a hole made beside a patrol's round, ten minutes each):
  - Bats, 82 floors with such a place: the patrol went through the hole on 46 and was back on its round on 45; none was hurt; nothing died of a fall.
  - Rats over a drop that would hurt, 8 floors: none went. No experience for nothing.
  - Rats over a drop that does no harm, 4 floors: one went (see finding 1).
- **By real clicks and keys on the built game**, a generated floor with its enemies, 1440 by 900 and 390 by 844, no console errors:
  - The Pickaxe button is there while she carries one. P shows the floor's free steps and only those (the five the rules allow); the mark names "Break floor"; Escape and the button leave the mode; outside it nothing is marked.
  - A press on the far step: she walks there, breaks through in 20 seconds, the pickaxe has 2 uses left, both rooms remember step 11, and the room below shows through.
  - The hole offers "Drop · hard fall" and "Build a way down". The drop takes 11 of 38, lands her on the step below, "Stunned" over her head for 2 seconds; an order in that time is answered "Stunned."
  - From below the hole offers "Build a way up": one crate, 8 seconds, a ladder she then climbs by an ordinary press.
  - At 20 health over a two-storey room the choice reads "Drop · knockout". Taking it: "Mara falls · −23 health. The fall knocks Mara out." and she comes round at her camp as after a lost fight, one knock-out counted.
  - On a phone the button fits the top bar and the two choices stay on screen.
- Looked at the builder's pictures of the wall aim, the bat rising through a hole, the hound landing stunned, and the enemy sheet with "Flies" ticked and the drop choice greyed.

Not checked by the planner: the enemy sheet by hand, an old workbench store loading with the new values, a save and reload with a hole (the builder's tests cover the three), a pass by keyboard alone, an enemy killed by a fall while she is in another room.

## Findings

1. **A patrol that cannot open doors can strand itself.** Seed 153: the rats on the round 12, 9, 7 drop through a harmless hole into room 13, whose only other way is a shut door. They stay there for good. A walker should take the side trip only when it has a way back. Small, and rare: on today's floors few rounds pass a drop that does no harm.
2. **The tool player is knocked out four times, not once.** The builder traced one cause on seed 14: a fight interrupts the ladder it starts at once, and the hole stays open. Inside every limit. Worth a look when the automated players are next touched: after an interrupted build it should try again.
3. **"Drop · short drop"** says drop twice. "Drop · no harm" would do.
4. **The capture script's wait** in `p11-gifts` (above). Not from this stage.

## For his eye

- **Most patrols stand still, and did before this stage.** With Mara at the start, 186 of 265 patrols on 60 floors never leave their room in five minutes: 157 because the next room of their round holds another group, 21 because of rubble. The same on P1.15. Since the budgets put 13 to 16 groups on a floor of about 25 rooms, rounds are mostly blocked. So a hole meets fewer wandering patrols than the rule allows, and a blocked bat with a hole beside it shuttles through it for ever (seed 4: rooms 10, 9, 10, 9).
- **On today's floors a fall alone rarely knocks her out**: the highest drop is two storeys, six tenths of her health. The danger is landing stunned beside enemies.
- **A broken floor shows the room below at once**, as a broken wall does.
- The builder's own assumptions are in the [note](NOTE.md): the ends of an overlap belong to the walls; a press between two free steps takes the nearer; the drop takes 0.4 seconds; a group that has started through a hole finishes even if a ladder is built under it.

## Known wrong

Rush still fails 22 of 30. Mara can partly hide an enemy that lands on her own step. Phone and hardware rendering unverified by anyone but in software Chrome. Carried, moved here from STATUS for space: the band under the map is mostly empty; a cracked wall beside a grey room still shows its mark.

## Next

His play. Then finding 1 with the three small ones of [P1.15](../P1.15/REVIEW.md) in one round.

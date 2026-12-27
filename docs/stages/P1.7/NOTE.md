# P1.7: A clear line of sight

Fun question: when an enemy that can see her comes for her, do where she stands, which doors she shuts and how long she lingers become decisions, and does being caught feel fair rather than arbitrary?

Builder: Codex. Branch `stage/p1.7-line-of-sight`, cut from `stage/p1.6-doors-and-hatches` once its fix round 3 is in (from `main` if P1.6 is merged by then). This stage replaces the held [P1.2](../P1.2/NOTE.md). Lines marked (his) are Gilad's; every other rule and number is the planner's, listed under "Assumed" in DECISIONS. Build them as written and say in the report where one felt wrong. Numbers live in `rules.ts`, the reach per kind in `content.ts`, words in `strings.ts`. Background and counts: [proposal](../../reference/RESEARCH-2026-12-11-line-of-sight.md).

## Scope

1. **A clear line** (his: "All line of sight dependent, we don't care about rooms"). Along a floor: she and the enemy stand on the same level with no wall, rubble, boards, sealed room or shut door between them. Up and down: through an open or broken hatch, only while she is on that ladder or on the step at its head or foot. Distance is counted in steps along the floor and rungs on a ladder. Rooms play no part, and one enemy does not hide her from another.
2. **Reach by kind** (his pick "By kind, up to four rooms"), in steps: slime 0, rat 8, armour 8, squatter 16, warden 16, imp 24, bat 24, hound 32. The gatekeeper is 0 and never leaves its room. A group uses the reach of its first living member. Every kind, whatever its reach, sees her at once within fight reach (`engage`, 3 steps).
3. **Notice builds** (his: "Notice builds over seconds"). Each group has a notice from 0 to 1. While it has a clear line to her within its reach it fills: a full rise takes 6 s plus 0.5 s for each step between them (10 s across a room, 14 s across two). While it has none it falls, a full fall taking 10 s. It fills while she fights another group, works, searches or rests. It is 0 again when a fight with that group ends, after a retreat from it, and for every group when she is knocked out.
4. **The chase** (his: enemies that see her chase). At 1 the group chases: it walks the line to her at one step every 0.5 s (she walks one every 0.375 s), through rooms and up and down ladders. Sitters and patrols chase as hunters do. While it chases, any clear line within reach updates the place it last saw her at once. This replaces fix round 3's rule that enemies in the room she is in walk to her: reach and line decide, not the room. Imps and hounds keep hunting by nearness as one more way to start a chase.
5. **Losing her** (his door rules of 2026-12-10, now for every chaser). When the line is cut it goes to the place it last saw her, picks one way on from there by the seed, never the way it came, searches that far and no further, then walks home; a patrol takes its run up again. A chaser that can open doors opens them; one that cannot attacks a shut door or boards, with the warning shown today.
6. **The fight is where they meet, and a second group joins** (his pick "It joins the fight"). A chaser that comes within fight reach of her starts the fight there. If she is already fighting, it joins: its members stand in the same fight, every living enemy in it strikes each round, and she strikes one at a time, finishing the one she is on before the nearest other. The fight is won when none is left standing; each group pays the audience, drops its loot and gives its experience as its own win when its last member falls. A retreat or a knock-out heals every enemy in the fight, as today. Groups may share a room while they chase or fight; a group that is not chasing still keeps out of a room another holds.
7. **A camp is seen like anywhere else** (his pick). No enemy is kept out of a room because it has a camp, the first room's included: chasers, searchers and patrols on their run walk in. Resting, she is noticed as she is anywhere, and a chaser that reaches her ends the rest and starts the fight, with no free strike. A tent left standing is not attacked. After a knock-out she wakes at the nearest camp as today, and every chaser has gone home.
8. **A door she opens onto enemies** still starts the fight at the door (his, fix round 3).
9. **Showing it**, quiet: nothing on an enemy at rest. An eye over an enemy she can see whose notice is above 0, its outline filling; a "!" while it chases; a "?" for about a second when it gives up. For one she cannot see, the same eye or "!" at the edge of the map on that side, saying nothing of what it is. Hovering an enemy she has identified draws how far it sees along the floor and its card says "Sees N steps". Log lines for noticed, coming and lost, naming no creature she has not identified.
10. **Automated players** (`tools/botlib.ts`): before resting, a bot shuts every door and hatch of the camp's room that it can. Nothing else in the policies changes. `npm run bot` adds per floor: groups that noticed her, chases that reached her, fights a second group joined, rests broken.

## Out of scope

Stealth as a skill, hiding places, sneaking, noise beyond today's rules. A pace or a notice time for each kind. Enemies that call others. Her own sight, which stays as it is, counted in rooms. Locks and keys. New art or sound. Tuning to rescue a bot result.

## Checks

- Tests for each numbered rule: a line along a floor and through a hatch at each kind's reach and one step past it; each thing that cuts it; the rise at 8 and 16 steps and the fall; at once within 3 steps; the chase pace; last seen, one search, home, a patrol resuming; openers and door breakers; a second group joining, the order she strikes in, each group paying on its own, retreat and knock-out; a camp entered and a rest broken; the gatekeeper staying.
- `npm run bot 30` before and after, every line and the four new counts, as `BOT.md` in this folder. Report what you get; do not tune. If careful no longer finishes every floor, say so first. The planner's estimate on today's play: about 2 notices a floor for careful and 1 for bold, about 1 of them at a camp.
- `npm run build`, then `npm run shot` on both renderers, with new pictures by real clicks at 0.62 and 1.55: the eye part filled, the "!", the "?", the eye at the edge of the map, the hover reach, a chaser at a shut door, a joined fight, a rest broken at a camp, phone width.

## Assumed by the planner (say if any is wrong)

1. The notice times, the 10 s fall and the 3 steps of instant notice.
2. One chase pace for all, slower than hers, so she can outrun what she has seen unless she is exhausted.
3. Up and down, a line exists only on the ladder or at its head or foot.
4. Sitters and patrols chase; only the gatekeeper stays.
5. No free strike on a broken rest; a standing tent is left alone; chasers go home when she is knocked out.
6. In a joined fight she finishes the enemy she is on, then takes the nearest.

## Deliver

Push the branch, fill in the section below, report. Do not merge, and do not edit STATUS or DECISIONS; list what you had to choose under "Assumed by the builder".

---

**Careful fell from 30/30 to 17/30.** All 13 stalled floors repeated open, close, rest. See [both complete runs, counts and causes](BOT.md). No policy or balance change to rescue them.

## Built

Candidate on `stage/p1.7-line-of-sight` from P1.6 `a565242`, with seven hunches per skill. The checks below keep it short of the project's built gate. Tested footer on the fresh opening floor was `Prototype build a5b6f26 (2026-12-12 10:15 UTC) · floor seed 7 · progress is kept in this browser only`. Later commits add tests and evidence only.

1. Floor steps and aligned ladder rungs across clear openings. All five blockers cut the line. Other enemies do not.
2. First survivor sets the listed reach, with three-step immediate contact for every kind. The gatekeeper stays.
3. Notice rises in 6 s plus 0.5 s per step during other activities and drains in 10 s. Fight, retreat and knockout reset it.
4. Sitters, patrols and hunters pursue every 0.5 s and update the trail on sight. The old same-room approach is gone. Nearness still starts hunts.
5. Last sighting, one seeded search, then home and patrol resumption. Openers and breakers handle barriers with the existing attack warning.
6. Joined fights keep the target and round clock, then choose nearest. Each survivor attacks and each defeated group pays viewers, loot and XP once.
7. Camps admit pursuit, searches and patrols. A catch interrupts rest without a free hit. Tents stand. Knockout sends chasers home.
8. Opening onto a group still starts contact at the threshold.
9. Filling eye, chase and lost signs, anonymous edge warnings, identified reach on hover and knowledge-aware log lines.
10. Bots close usable camp doors and hatches before resting. Four new counts in [BOT](BOT.md).

## Assumed by the builder

- Adjacent steps 8 and 0 coincide. Measure from the nearest living member using the first survivor's reach. Count fractional hero movement, the enemy's approach to an aligned shaft and clear successive rungs. Store the last sighting at the nearest step or interior rung.
- Keep the old patrol runs, nearness cadence and noise. Floor generation still excludes the entrance from new patrol runs. Camp status never blocks a run, including a run through the entrance. Search to the centre of one adjacent room excluding the incoming edge. No choice means home. Use pursuit pace through search and return. Returners wait for a free route or an obstruction they cannot open. Attackers at the same face combine damage.
- Begin on the first living member. Resolve distance ties in stored order. Across a threshold keep the simulated positions and draw combatants together at Mara. Opening during a fight keeps the existing fight. Interrupting work keeps the old hit. A retreating party cannot immediately recatch Mara during her exit walk.
- P1.6 healed survivors, leaving the dead down, and chose the nearest camp through cleared rooms ignoring shut doors, falling back to the entrance. Kept both. P1.6 paid XP per kill and kept loot on rooms. Now sum XP at the group's last death and reserve its home item list even when the empty room clears first. Drop at the last foe's step in Mara's room, otherwise at her feet. Supplies, hunches and room clears stay with rooms. Record each group's audience difficulty at engagement. Only the opening group gets a blind entry.
- One sign per group above its first survivor, constant screen size. Show the eye on partial notice, log the first rise, show ! through pursuit and search, and show ? for one game second on visible give-up. A recorded identification suffices even with an unreadable level. Use the existing name strip for hover. Count distinct groups at full notice, hunt or contact, repeat reaches, first join per fight and interruptions of actual rest.
- Updated fixtures for superseded same-room movement, camp immunity, position, timing and reward assumptions. Kept the natural progress requirements. The close order uses normal movement costs and the old decision interval.

## Results

- `npm test` passed 271/275, including 33/33 in the new file. Typecheck and production build passed. [BOT](BOT.md) includes every output line. The two new payment rematches check retreat and knockout followed by reload.
- `npm run shot` covered 17/17 suites on each renderer across attempts. Inspected sheets for 363 PNGs each, 726 total, including 24 new per renderer. Used controlled saves and time advancement with real clicks, hover and taps at 0.62 and 1.55, including 390 × 844. Both also completed fresh seed 9 in 61 clicked orders and 513.2 game seconds. Selected clocks read 1.00×. No console errors. Default RTX 3080 had zero warnings. Software warnings below.
- Fresh seed 7 at 1× through the buttons for 60.1 seconds. Open right, withdraw, rest with the door open, return to the barracks and search. The squatter caught Mara around 14 s with full health. A patrol interrupted search. One knockout and two broken rests by a minute. Try shutting the door before resting on a second run. Judge whether the warning gave enough time to choose.

## Known wrong

- Three progress checks fail on seed 2, at `tests/sim.test.ts:169` (careful), `tests/senses.test.ts:160` (no search) and `tests/walls.test.ts:215` (hands). Builder also strands itself behind its boards on seed 9. The rush comparison at `tests/sim.test.ts:177` exceeded 5 s even alone. A separate replay of the same 12 seeds gave careful 9 wins and 6 knockouts, rush 1 and 620. The timeout remains a failure.
- SwiftShader issued 68 “GPU stall due to ReadPixels” warnings. Chrome produced the same four on a blank WebGL canvas with no game loaded. No suppression added. Separate default attempts missed the gift fill phase and measured a 0.99× slot clock. Both passed unchanged on repeat. An earlier wall fixture needed its attacker placed at the boards.
- The eye made the first catch understandable. The second interruption after waking felt harsh. At 0.62 the one-second ? was easy to miss. Two rats crowded their level labels on the same step and Mara covered much of the tent. The phone at 1.55 needed panning between the warning and camp. No timing or gameplay adjustment made.

**Verdict (2026-12-28)**: accepted by Gilad with P1.6 to P1.18 together ("Accept and merge to main"), after playing the build at `ce090bb`; his six notes for what comes next are in [PLAY-1](../P1.18/PLAY-1.md).

## Fix round 1

**Careful recovered to 30/30.** In `1c13654`, rest still starts below 80% stamina and continues to 95% once underway. Health checks and closing doors first stay. Low bots cut the first board on the shortest cleared route to camp, repeating as needed before resuming building. They try to camp locally with supplies if removal fails. Builder finished seed 9 in 24.7 minutes. Only the rush test allowance changed, to 30 seconds.

All 275 tests passed. [Both bot runs and reasons](BOT.md#fix-round-1) show 30/30 for careful, bold, hands, tool and builder. Rush stayed 2/30. Production build passed with stamp `1c13654 (2026-12-12 11:56 UTC)`. No game or view edits and no new captures. The earlier play and renderer findings remain open. Director acceptance pending.

# P1.7 review (planner)

Reviewed 2026-12-12 at `a09304b` on `stage/p1.7-line-of-sight`, against the [brief](NOTE.md). Footer stamp of the published build: `a09304b (2026-12-12 10:37 UTC)`.

## What was checked, and how

- `npm run build` clean. `npm run shot` in software rendering: 17 of 17 suites, 363 pictures, 68 readback notices, no errors. The 24 new pictures were read: the eye that fills, the "!" of a chase, the mark at the edge of the map, the door under attack, a second group joining, a broken rest, at both zooms and on a phone.
- `npm test`: 272 of 275 here. The three red ones are the bots not finishing (`sim.test.ts:169`, `senses.test.ts:160`, `walls.test.ts:215`). The rush comparison that timed out for the builder passed here.
- `npm run bot 30` run here matches the builder's "after" table line for line.

## Findings

1. **The stage's rules are in as briefed.** Reach by kind, notice that builds and falls, the chase, the lost trail, joined fights, camps seen like anywhere else, the door she opens. The builder's assumptions are listed in the note and none contradicts a line marked (his).
2. **The bots stopped finishing, and that is the planner's rule, not the game.** Careful went from 30 of 30 to 17, hands to 20, tool to 19, bold to 24. Item 10 of the brief made a bot shut the camp's doors before resting. A bot stops resting at 80% stamina; the walk to the shut door takes it just under 80%; the stop at the door is a new moment to decide, and it decides to rest again: open, close, rest, for the rest of the four hours. Traced here on seed 2, careful. Tried here: resting on to 95% once a rest has begun. With that one change careful, bold, hands and tool finish 30 of 30 again (hands in 11.1 minutes, tool in 14.0) and two of the three red tests pass.
3. **The builder bot shuts itself in on seed 9.** Low on health, with its own boards between it and the camp, it stands still. It did not happen in P1.6 because nothing came for it. The third red test.
4. **For Gilad's eye when he plays** (the builder's notes, not checked by play here): a second interruption straight after waking "felt harsh"; the "?" of a lost trail shows for one second and is easy to miss from far out; two rats on one step crowd their level plates; Mara covers much of her tent.
5. Counts per floor with the trial rule: 18 to 19 groups notice her, 3.5 to 4.4 chases reach her, a second group joins 0.7 to 1.0 fights, 0.0 to 0.1 rests are broken. Bold play ends on 194 viewers against 136 for careful.

## Verdict

Not built yet: three tests are red. [FIX-1](FIX-1.md) is two changes to the automated players and no change to the game. Playable now on the play link.

## Fix round 1, reviewed (2026-12-12, at `87a28b8`)

Two commits: the automated players and one test's time allowance (`1c13654`), then the note and bot report. No file of the game changed. Checked here: build clean, footer `87a28b8 (2026-12-12 14:28 UTC)`; 275 of 275 tests; `bot 30` line for line the builder's "After" block. Careful, bold, hands, tool and builder finish 30 of 30; rush 2 of 30, unchanged. Careful ends on 135.6 viewers, bold on 194.1. No captures, as the fix note said: nothing drawn changed. Published to the play link.

**Verdict: built.** Not played by Gilad yet. Finding 4 above is still for his eye.

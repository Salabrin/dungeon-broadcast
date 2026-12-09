# P1.1: planner review

Reviewed 2026-12-09 at `ba3fa95` on `stage/p1.1-gifts` (game code `b1f1aaa`, cut from main at `6d0cb77`). The builder's results and assumptions are in that branch's NOTE.md; this file is kept on main so the builder's branch has one writer.

Re-run by the planner: 180 of 180 tests; build clean; every bot line matches the builder's report. `npm run shot`: four suites, 132 PNGs, no console errors, clock 1.00×. Read: the gift bar, a crate in a room, the Legendary opening at the glow and at the card, the surge bar, three finds resting by their containers, the search stop × in a cluttered room, a pill carrying an item's mark. The rules were read against the brief in `gifts.ts`, `viewers.ts`, `rules.ts` and `content.ts`.

| 30 floors | End viewers | Knock-outs a floor | Crates a floor | Best tiers seen | Surges | Finished |
|---|---|---|---|---|---|---|
| Careful | 153.8 | 0.2 | 1.1 | 27 Common, 6 Uncommon | 0 | 30/30 |
| Bold | 282.8 | 0.3 | 3.8 | 31 Rare, 8 Epic, 1 Legendary | 18 | 30/30 |
| Rush | 104.8 | 204.0 | 0.9 | 4 Rare | 7 | 4/30 |

The build matches the brief on all nine items: a crate at each 30%, tier by audience size with the 90-second step, the full-screen opening that waits for the flip and stops the clock, ten items each changing one row and marked where they act, the surge with its three marks and five-minute rest, the wall spike in four bands paid once per wall, loot at rest on entry and landing by its source, and the cluttered room's search marker clear of Mara. Findings:

1. **Bold is now simply better, with a price tag.** It earns three and a half times the crates of careful and the only Rare and Epic ones, for 0.1 more knock-outs a floor, and both finish every floor. The roadmap's test for P1 (risk earns clearly more and costs clearly more, and neither style is simply better) is met on reward and not on cost. The levers are the ones from the P1.0 review: make walking in blind more dangerous, make a knock-out cost more, or pay less for blind entry. P1.2 (enemies that see and chase) pushes on the first.
2. **Surges are six times more common than modelled.** 18 in 30 bold floors against about 3 expected, because bold's seven big gains a floor arrive in clusters. Each surge can add three crates. Cheapest levers: ask for four big gains, a shorter window, or a longer rest.
3. The wall spike fires only for the tool player (16 in 30 floors). Careful and bold never knock through a wall, so no bot measures what the spike does to them.
4. The gilded pickaxe pays its 5% from the pack: a usable one is taken first when work starts. The brief said "while it is her tool". Small; either keep it or say so.
5. Unworn gifts move results slightly through pack space (careful 152.0 to 152.1 viewers with every gift stowed). Harmless, and it explains a drift the brief did not expect.
6. On screen: a crate on the floor is the size of ordinary loot with a small marker, so a Legendary drop does not look like an event until it is opened. Found items are hard to tell from their containers. The gift bar, then the surge panel, stack under the chip; with the list of changes open this is a tall column. Board 11 and board 13 cover the first and last.
7. Builder's assumptions to carry at merge are listed in the stage note: the quick-gift clock starts at floor entry and exactly 90 seconds misses; the third big gain sets the surge baseline and one gain can cross several marks; bonuses add before the halberd multiplies; a prevented first knock-out shows a marked zero; bell boots keep the quiet time already run up; a crate earned in an interrupted fight stays in that room; a kill's drop lands where the last enemy fell and a bare find at Mara's feet; the search marker sits over the leftmost container.

## Fix round 1, reviewed 2026-12-09

Branch tip `07c3f14` (game `798630f`), against [FIX-1](FIX-1.md). Checked in a fresh worktree: 182 of 182 tests; `npm run bot 30` output identical to `ba3fa95` line for line; build clean; four screenshot suites, 149 PNGs, clock 1.00×, no console errors. On the play link, footer `07c3f14 (2026-12-09 14:32 UTC)`.

All three items are built as written. Read in the PNGs: the bar full at "195 / 195" in the tier colour with "Gift earned" and a small crate at its end; the crate in flight; the crate landed and the bar reset to "195 / 254"; a crate earned mid-fight waiting on the full bar; a surge crate leaving the 25% mark on phone width; the two history rows ("Gift earned · reached 195 viewers", "Gift earned · surge +25%"). The only change in `src/sim` is an optional `cause` on a crate, which nothing reads to decide anything.

Findings, none blocking: the crate that sits on the bar is about 20 px, so the hold is easy to miss if the eye is on Mara; "Gift earned" is in the bar's small label; the whole sequence runs in real time, about a second and a half, whatever the game speed. Whether that is enough of a link is for Gilad's eye.

Verdict: accepted by Gilad on 2026-12-09 after fix round 1 at `07c3f14`: "1.1 is approved, what's next?" Carried, not ruled on: findings 1 and 2 (bold play is simply better; surges are common), to revisit when the audience is next tuned. Findings 4 and 5 stand as built. Finding 6 goes to the display stage from boards 11 to 13.

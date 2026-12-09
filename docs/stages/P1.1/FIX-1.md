# P1.1 fix round 1: the bar earns the crate, in view

For the builder of P1.1, on the same branch (`stage/p1.1-gifts`). Source: Gilad's note after playing `ba3fa95` on 2026-12-09, quoted below; the planner's reading follows and its choices are under "Assumed" in [DECISIONS](../../DECISIONS.md). Display only: nothing in `src/sim` changes, and no bot figure may move.

## What is wrong today

"The cause of receiving a gift crate is unclear, we need to connect it to the widget somehow (i.e show the bar filling up before the crate drops)."

The "Next gift" bar never visibly reaches its end. On the gain that crosses the target, `rewardGain` moves the base in the same step, so the next frame draws the bar near empty with a new target, and a crate appears in Mara's room with a 0.36 s landing. The two happen in different corners of the screen and nothing joins them.

## 1. Fill, hold, release

When a crate is earned from the "Next gift" bar, the view plays this in order, while the game keeps running underneath:

1. **Fill.** The bar runs from where it stood to full, in about 400 ms. The label keeps the old target and shows it reached (for example "195 / 195").
2. **Hold.** The full bar takes the crate's tier colour and a small crate sits at its right end, for about 500 ms. The label reads "Gift earned".
3. **Release.** That small crate leaves the bar and flies in an arc to the spot where the crate will stand in the room, in about 600 ms, and the crate lands there with the landing it already has. The crate on the map is not drawn, and cannot be opened, until the flight ends.
4. **Reset.** Only then does the bar drop to the new base and show the new target.

- Earned during a fight (`pending`): steps 1 and 2 play at once and the small crate stays on the full bar, with the hover line "Arrives after the fight". Step 3 plays when the crate is released. The bar does not show the next target while one waits.
- The crate's room is off screen: the small crate flies to the map edge in that room's direction and fades there. Do not move the camera.
- Several crates in one step, or a new one while a sequence is playing: play them one after another, the later ones at double speed. Never drop one silently.
- Reduced motion: no flight. The bar shows full with "Gift earned" for one second, then the crate is simply there.
- Loading a save, or the first frame of a floor, plays nothing: crates already on the floor are just there.

The view may hold a short queue of sequences still to play. It must take every fact (which crate, which tier, which room, pending or not) from the state, and must not delay or change the crate in the rules.

## 2. The surge bar does the same

A crate paid by a surge mark (10%, 25%, 50%) lights its mark in the crate's tier colour, and the small crate flies from that mark, not from the "Next gift" bar. Same timings, same queue.

## 3. The words say why

- The crate's hover line names its cause: "Rare crate · earned at 195 viewers" or "Rare crate · surge +25%". This needs the cause on the crate; if it is not in the state today, the smallest addition is a field set where the crate is made (`earn`), which changes no outcome. Say in the report what you added.
- The viewer history gets a row at the moment a crate is earned, with the crate glyph in its tier colour in place of a number: "Gift earned · reached 195 viewers".
- New words go in `src/ui/strings.ts`.

## Checks

- Tests: the bot lines of `npm run bot 30` are identical to `ba3fa95` for careful, bold and rush (viewers, knock-outs, crates by tier, surges). If a cause field is added, a test that a save made before it still loads.
- `npm run shot`, gifts suite, PNGs read. New: the bar at full in the tier colour with the small crate on it; the flight caught mid-way; the crate landed and the bar reset to the new target; a crate earned mid-fight waiting on the bar, then released; a surge mark paying; two crates in one step; reduced motion; phone width. Zero console errors, clock 1.00×.
- A measured check that the flight ends within 2 px of where the crate is then drawn.

## Deliver

Push to `stage/p1.1-gifts`, add a "Fix round 1" part to the Built section of the branch's NOTE.md, and report. Do not merge, and do not edit STATUS or DECISIONS; list anything you had to choose under "Assumed".

# P1.4: Seen on the floor

Fun question: without reading anything, can he tell what just dropped and how good it is, that Mara is spent, and why the count moved?

Drawing and panels only. Nothing in `src/sim` changes, and the full `npm run bot 30` output must be identical to `07c3f14`.

Built from Gilad's picks on boards 11, 12 and 13 of the mock canvas (his words are in [DECISIONS](../../DECISIONS.md)) and from finding 6 of the [P1.1 review](../P1.1/REVIEW.md). The boards are in the repository: [Loot](../../reference/mocks/map-readability/Loot.dc.html), [Tired](../../reference/mocks/map-readability/Tired.dc.html), [Popout](../../reference/mocks/map-readability/Popout.dc.html). They show intent; where they and this note differ, this note wins.

## Scope

1. **Loot bursts out and lands.** When a find, a kill's drop or a crate's overflow appears, it leaves its source on a short arc (at most 450 ms), lands on the resting spot P1.1 gives it, squashes and bounces once. The item is on the floor in the rules from the first instant; a click during the flight collects it. Loot already lying in a room when she walks in does not move, as P1.1 left it.
2. **Loot at rest reads.** About the size of a container, with a soft shadow under it and a slow glint every few seconds. Draw each kind as a filled picture in its own colours, not a one-colour outline, so a helmet and a ring differ at a glance. Pointing at a piece lifts it slightly and shows its existing hover line.
3. **A beam for the good ones.** A gift item of Rare, Epic or Legendary on the floor, and an unopened crate of those tiers, stands in a thin column of light in its tier colour, wider for each tier, reaching the ceiling of its room. Common and Uncommon get a soft halo in the tier colour and no beam. Ordinary gear has no tier and gets neither.
4. **A crate looks like an event.** An unopened crate is drawn about one and a half times the size of loot, so it is never mistaken for a find.
5. **Exhausted: she shows it, and a badge says it.** At zero stamina Mara stoops, sweat flies off her, breath puffs when she stops, and her half-speed steps visibly drag. A round badge with a struck-through bolt sits over her head for as long as it lasts; its hover line lists what exhaustion costs and how to end it. The same badge sits beside her name in the side panel. Use particles and a pose on the stand-in figure; no new set of walk animations.
6. **The viewer card.** A tap on the viewer chip opens a card under it that floats over the map; nothing under it moves or resizes. It shows the count large, the peak, a graph of the floor so far with a dot on every big gain or loss (hover a dot for its reason), and the latest changes with their reasons. Tap outside or Escape closes it. The game keeps running. The gift bar and the surge stay where they are under the chip, visible with the card closed, and move with it when it opens.

## Out of scope

A "What pays" tab. Loot that collects itself. Tiers for ordinary gear. A pulsing stamina bar and any warning before exhaustion. Sound. Any rule or number.

## Depends on decisions

Board 11: "A1+@, rest are B can work". Board 12: "Let's do a combination of B+C". Board 13: "Approved" on card A. Planner's reading, to be listed again at hand-over: everything bursts and lands (A) and the beam (B) is for Rare and above; the card opens on a tap and no longer on hover; a crate is one and a half times loot; the gift bar stays visible with the card closed.

## Checks

- All existing tests pass. `npm run bot 30` identical to `07c3f14`, every line.
- `npm run shot`, every suite, PNGs read. New suite: a drop caught mid-arc and landed; a room entered with loot at rest, two frames apart, nothing moved; a Rare crate in its beam beside a Common one in its halo; a Legendary item's beam; Mara exhausted with the badge, its hover line and the panel badge; the card open with the map's measured position unchanged from before it opened; a dot's reason on hover; reduced motion (fades, no arc or bounce); phone width. Zero console errors, clock 1.00×.
- Real clicks: a piece collected mid-flight, the chip opened and closed by tap, outside tap and Escape.

## Deliver

Branch `stage/p1.4-on-the-floor`, from `origin/main` if STATUS there says P1.3 is accepted, otherwise from `origin/stage/p1.3-cut-open`. Push, fill in the part below, and report. Do not merge, do not open a pull request, and do not edit STATUS or DECISIONS; list what you had to choose under "Assumed".

---
Built: not yet
Results:
Known wrong:
Verdict: not played yet

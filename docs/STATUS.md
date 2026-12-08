# Status

Updated 2026-12-08. One screen. Replace lines; do not append history.

## Now

**P0.2 and P0.3 are built and reviewed, not accepted. Waiting for Gilad to play.** The play link shows P0.3, which contains P0.2. Briefs and the builder's results are in each stage's NOTE.md on its branch (`stage/p0.2-living-floor`, `stage/p0.3-pack`); planner reviews: [P0.2](stages/P0.2/REVIEW.md), [P0.3](stages/P0.3/REVIEW.md). P0.1 is also still unaccepted. Main holds P0 and the documents.

- Play link (always the latest delivered build): https://claude.ai/artifact/4Yg44geCvWqFroinWurRDy (currently P0.3, footer stamp `8fe8bf6 (2026-12-08 17:26 UTC)`).
- For agents republishing: artifact slug `1cb78a3d-c225-475c-a582-ed51f7bf5218`, files `index.html`, `assets/game.js`, `assets/index.css` from `dist/`.

## What to try (for Gilad)

1. Watch the edge of sight: "Movement" markers nearby, dimmed "Last seen" rooms behind you. Does a short view change where you go?
2. Find a patrol (rats, bats) and time a crossing. Deeper in, get hunted (imps, hounds) and run for a camp.
3. Follow one hunch and ignore another. Did either feel like Mara's instinct, or like a tooltip?
4. Press I. Fill the pack until loot is left on a floor, and choose what to leave.
5. Hover a two-handed weapon while holding a shield, read the card, then wear it.
6. Merge a twin. Put a draught on the belt and drink in a fight you are losing.

## Known wrong

- Draughts may make fights too safe: a belt pocket holds a stack of 3, and the careful automated player is knocked out no more often than before enemies moved.
- Items in the pack show only an icon, with no name or merge level. The figure behind the body slots is hard to read.
- Nothing in the pack can be moved during a fight; only drinking works.
- A hunch of "Nothing here" still shows the room's search chance beside it.
- Floors still share one skeleton, and nothing presses the player to skip a route: the careful automated player clears 30 of 31 rooms.
- Items cannot be turned on a touch screen. Stand-in shapes for all art. No sound.
- An older save is replaced with a fresh floor. Progress is kept in the browser.

## Next

- Gilad's verdicts on P0.1, P0.2 and P0.3. Accepted branches merge in order; fixes go back to Codex.
- P0.4, things you notice (loot on the floor, rustles, secret passages), from Gilad's notes after playing P0.3: brief ready for Codex at [stages/P0.4/NOTE.md](stages/P0.4/NOTE.md).
- Then P1 (the audience), which needs one answer first: how much the player may intervene during a fight. Drinking mid-fight is a first taste of it. See [ROADMAP](ROADMAP.md).

## Waiting on the director

- Confirm or change the "Assumed" lines in [DECISIONS](DECISIONS.md).
- How Codex receives stage briefs: GitHub issue, or a file he points Codex at.

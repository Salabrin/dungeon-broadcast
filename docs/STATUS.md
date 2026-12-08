# Status

Updated 2026-12-08. One screen. Replace lines; do not append history.

## Now

**P0 to P0.6 are accepted and on main. Two stages are briefed and waiting for the builder, in this order:** P0.7 sight lines ([brief](stages/P0.7/NOTE.md), branch `stage/p0.7-sight` from main), then P0.8 act on the thing ([brief](stages/P0.8/NOTE.md), branch `stage/p0.8-actions`). Open findings from reviews: [P0.5](stages/P0.5/REVIEW.md), [P0.6](stages/P0.6/REVIEW.md), and earlier ones beside them.

- Play link (always the latest delivered build): https://claude.ai/artifact/4Yg44geCvWqFroinWurRDy (currently P0.6, footer stamp `08667da (2026-12-08 20:21 UTC)`).
- For agents republishing: artifact slug `1cb78a3d-c225-475c-a582-ed51f7bf5218`, files `index.html`, `assets/game.js`, `assets/index.css` from `dist/`.

## What to try (for Gilad)

Nothing new until P0.7 comes back. The play link shows the accepted P0.6.

## Known wrong

- Rooms of one family look identical. Loot on the floor can cover Mara and open containers.
- Gear sockets are small and faint. The movement ripple is easy to miss.
- A room seen but not entered is a blank dark box.
- Clearing rubble by hand never pays, no automated player builds a barricade, and a pickaxe is not scarce.
- Draughts may make fights too safe: a belt pocket holds a stack of 3. Nothing in the pack can be moved during a fight.
- Floors still share one skeleton. Items cannot be turned on a touch screen. Stand-in art, no sound.
- An older save is replaced with a fresh floor. Progress is kept in the browser.

## Next

- Codex builds P0.7; the planner reviews and republishes; Gilad plays.
- Then Codex builds P0.8: Gilad picked icons on the things themselves (option A, board 6 of the [mock canvas](https://claude.ai/artifact/QHYFxLU7YKo2Gz59i1a2yE)); it removes the room buttons from the side panel and changes no rule.
- After that: bigger rooms and a second tool, then P1 (the audience), which needs one answer first: how much the player may intervene during a fight. See [ROADMAP](ROADMAP.md).

## Waiting on the director

- Viewers: the display is picked (live chip, big bumps on the map, a temporary surge; boards 7 and 7b of the mock canvas). Still needed: the surge rules on 7b, which events move viewers, and what a gift is.
- The "+N" label on pack tiles was built as the planner proposed; say if you wanted only the arrow.
- How Codex receives stage briefs: GitHub issue, or a file he points Codex at.

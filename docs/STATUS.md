# Status

Updated 2026-12-08. One screen. Replace lines; do not append history.

## Now

**P0.4 is built and reviewed, not accepted. Waiting for Gilad to play.** It is on `stage/p0.4-senses`; brief and results in its NOTE.md there, planner review: [P0.4](stages/P0.4/REVIEW.md). P0 to P0.3 are accepted and on main; their open findings: [P0.2](stages/P0.2/REVIEW.md), [P0.3](stages/P0.3/REVIEW.md).

- Play link (always the latest delivered build): https://claude.ai/artifact/4Yg44geCvWqFroinWurRDy (currently P0.4, footer stamp `b3ffc78 (2026-12-08 18:14 UTC)`).
- For agents republishing: artifact slug `1cb78a3d-c225-475c-a582-ed51f7bf5218`, files `index.html`, `assets/game.js`, `assets/index.css` from `dist/`.

## What to try (for Gilad)

1. Clear a room with loot and watch it land. Hover it, click it. Click loot in a room you have left.
2. Fill the pack, then click something on the floor: does the hop and "No room" read at once?
3. Stand still near unexplored rooms and watch the dark for a rustle. Did you notice it without looking for it?
4. Search rooms until Mara feels a draught, come back wearing the lamp cap, and search again.
5. Use a found passage. Did it change your route, or only shorten it?

## Known wrong

- Shortcuts shorten a walk and change nothing else yet: the careful automated player still clears 30 of 31 rooms in the same time.
- The rustle mark is small and may be easy to miss.
- A room with a draught can be searched again for nothing until Perception rises, and the button does not say so.
- Draughts may make fights too safe: a belt pocket holds a stack of 3.
- Nothing in the pack can be moved during a fight; only drinking works. The figure behind the body slots is hard to read.
- Floors still share one skeleton. Loot icons and labels are small on a phone. Items cannot be turned on a touch screen. Stand-in art, no sound.
- An older save is replaced with a fresh floor. Progress is kept in the browser.

## Next

- Gilad's verdict on P0.4, then merge.
- Bigger rooms, and walls or ceilings to knock down or build, as Gilad raised on 2026-12-08: a proposal is with him; no brief yet.
- Then P1 (the audience), which needs one answer first: how much the player may intervene during a fight. Drinking mid-fight is a first taste of it. See [ROADMAP](ROADMAP.md).

## Waiting on the director

- Confirm or change the "Assumed" lines in [DECISIONS](DECISIONS.md).
- How Codex receives stage briefs: GitHub issue, or a file he points Codex at.

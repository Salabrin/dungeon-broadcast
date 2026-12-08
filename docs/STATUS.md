# Status

Updated 2026-12-08. One screen. Replace lines; do not append history.

## Now

**P0.5 (walls and rubble) is built and reviewed, not accepted. Waiting for Gilad to play.** It is on `stage/p0.5-walls`; brief and results in its NOTE.md there, planner review: [P0.5](stages/P0.5/REVIEW.md). P0 to P0.4 are accepted and on main; open findings: [P0.2](stages/P0.2/REVIEW.md), [P0.3](stages/P0.3/REVIEW.md), [P0.4](stages/P0.4/REVIEW.md).

- Play link (always the latest delivered build): https://claude.ai/artifact/4Yg44geCvWqFroinWurRDy (currently P0.5, footer stamp `6c5efb5 (2026-12-08 19:14 UTC)`).
- For agents republishing: artifact slug `1cb78a3d-c225-475c-a582-ed51f7bf5218`, files `index.html`, `assets/game.js`, `assets/index.css` from `dist/`.

## What to try (for Gilad)

1. Find a door or ladder under rubble. Hover it, then decide: clear by hand, use the pickaxe, or walk round. Was that a decision?
2. With a pickaxe, look for the bolt marks on walls and knock one through, once sideways and once up or down into the dark.
3. Build a barricade (the small buttons under the room's orders, 1 crate) with a hunter nearby, and walk away. Did you notice the attack?
4. Take a barricade down again. Did you ever want one?

## Known wrong

- Clearing rubble by hand never pays: the automated players always walk round.
- No automated player found a reason to build a barricade.
- A pickaxe is not scarce: about half its uses go unspent.
- A wall mark sits at the room's corner, so which wall it opens is read from the hover line. Edge orders are small buttons.
- The rustle mark is small. Draughts may make fights too safe: a belt pocket holds a stack of 3.
- Nothing in the pack can be moved during a fight; only drinking works. The figure behind the body slots is hard to read.
- Floors still share one skeleton. Loot icons and labels are small on a phone. Items cannot be turned on a touch screen. Stand-in art, no sound.
- An older save is replaced with a fresh floor. Progress is kept in the browser.

## Next

- Gilad's verdict on P0.5, then merge.
- P0.6 (show, don't write) is briefed from his play notes and his picks on the mocks: [brief](stages/P0.6/NOTE.md), branch `stage/p0.6-show` from `stage/p0.5-walls`.
- After it: bigger rooms and a second tool, then P1 (the audience), which needs one answer first: how much the player may intervene during a fight. See [ROADMAP](ROADMAP.md).

## Waiting on the director

- Three answers the P0.6 brief assumes: how Mara knows of enemies that are not moving (card), the rule for reading a level (A or B on mock board 1b), and the "+N" label on pack tiles. Mocks: https://claude.ai/artifact/QHYFxLU7YKo2Gz59i1a2yE.
- Confirm or change the "Assumed" lines in [DECISIONS](DECISIONS.md).
- How Codex receives stage briefs: GitHub issue, or a file he points Codex at.

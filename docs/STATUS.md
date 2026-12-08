# Status

Updated 2026-12-08. One screen. Replace lines; do not append history.

## Now

**P0.5 (walls and rubble) and P0.6 (show, don't write) are built and reviewed, not accepted. Waiting for Gilad to play.** P0.6 is on `stage/p0.6-show`, which contains P0.5. Reviews: [P0.5](stages/P0.5/REVIEW.md), [P0.6](stages/P0.6/REVIEW.md). P0 to P0.4 are accepted and on main; open findings: [P0.2](stages/P0.2/REVIEW.md), [P0.3](stages/P0.3/REVIEW.md), [P0.4](stages/P0.4/REVIEW.md).

- Play link (always the latest delivered build): https://claude.ai/artifact/4Yg44geCvWqFroinWurRDy (currently P0.6, footer stamp `08667da (2026-12-08 20:21 UTC)`).
- For agents republishing: artifact slug `1cb78a3d-c225-475c-a582-ed51f7bf5218`, files `index.html`, `assets/game.js`, `assets/index.css` from `dist/`.

## What to try (for Gilad)

1. Play a few minutes without hovering anything. Can you tell what each room is, what is left in it and how dangerous it is?
2. Search a cluttered room and watch the containers open. Walk away mid-search and come back.
3. Stand next to an unscouted room with something in it, then scout it. Do the plates and the tooltip tell you enough?
4. Wait for a hunch: a glint, cobwebs, or arrows at a door. Did you notice it without the text?
5. Open the pack: are the sockets readable, and does the up-arrow point at the right items?

## Known wrong

- Rooms of one family look identical. Loot on the floor can cover Mara and open containers.
- Gear sockets are small and faint. The movement ripple is easy to miss.
- A room seen but not entered is a blank dark box.
- Clearing rubble by hand never pays, no automated player builds a barricade, and a pickaxe is not scarce.
- Draughts may make fights too safe: a belt pocket holds a stack of 3. Nothing in the pack can be moved during a fight.
- Floors still share one skeleton. Items cannot be turned on a touch screen. Stand-in art, no sound.
- An older save is replaced with a fresh floor. Progress is kept in the browser.

## Next

- Gilad's verdict on P0.5 and P0.6, then merge both.
- After that: bigger rooms and a second tool, then P1 (the audience), which needs one answer first: how much the player may intervene during a fight. See [ROADMAP](ROADMAP.md).

## Waiting on the director

- Two answers P0.6 was built on without his word: how Mara knows of enemies that are not moving (card), and the "+N" label on pack tiles. Mocks: https://claude.ai/artifact/QHYFxLU7YKo2Gz59i1a2yE.
- Confirm or change the "Assumed" lines in [DECISIONS](DECISIONS.md).
- How Codex receives stage briefs: GitHub issue, or a file he points Codex at.

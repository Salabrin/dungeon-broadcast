# Status

Updated 2026-12-08. One screen. Replace lines; do not append history.

## Now

**P0.1 is built and reviewed, not accepted. Waiting for Gilad to play it.** Brief, Codex's results and the planner's review: [stages/P0.1/NOTE.md](stages/P0.1/NOTE.md). It lives on `stage/p0.1-play-notes`; main is still P0 until Gilad accepts.

- Play link (always the latest delivered build): https://claude.ai/artifact/4Yg44geCvWqFroinWurRDy (currently P0.1, footer stamp `b279f63 (2026-12-08 14:48 UTC)`).
- For agents republishing: artifact slug `1cb78a3d-c225-475c-a582-ed51f7bf5218`, files `index.html`, `assets/game.js`, `assets/index.css` from `dist/`.

## What to try (for Gilad)

1. Take a fork on purpose: scout both ways where the route splits, then pick one. Did you want to skip the other, or did you clear both anyway?
2. Keep scouting until Mara is spotted once. Did it read as a risk you chose, or as a bug?
3. Find the pickaxe and use it up. With three cracked walls and two uses, did choosing feel like a decision?
4. Search a few rooms of each mark. Is "bare" ever worth 8 stamina?
5. Scroll to zoom all the way out and back in.

## Known wrong

- Every floor has the same skeleton: a straight corridor along the middle row, two side loops and three one-room cracked stubs. 200 seeds give 8 outlines. The forks are real, but floors will look alike after two or three.
- Nothing presses the player to skip a route. The careful automated player clears 30 of 31 rooms, so "short and hard or long and easy" may play as "do both".
- A search can hand over gear Mara already owns.
- Zoomed all the way out, room names are hidden; select a room to read it.
- On a phone the pack and the log need scrolling. Stand-in shapes for all art. No sound.
- A P0 save is replaced with a fresh floor. Progress is kept in the browser.

## Next

- Gilad's verdict on P0.1. Until he accepts it, it stays on its branch.
- P0.2, a floor that moves, is approved by Gilad and ready for Codex: [stages/P0.2/NOTE.md](stages/P0.2/NOTE.md).
- P0.3, the pack: drafted for the shape pack at [stages/P0.3/NOTE.md](stages/P0.3/NOTE.md), not approved. Gilad chose the full-card tooltip and the turning inputs; his final pick of the shape pack is asked. Mocks: https://claude.ai/artifact/6V1DC5gdfyqmo9YhVphy2Q. Research: [reference](reference/RESEARCH-2026-12-08-intuition-inventory.md).
- Then P1 (the audience), which needs one answer first: how much the player may intervene during a fight. See [ROADMAP](ROADMAP.md).

## Waiting on the director

- Confirm or change the "Assumed" lines in [DECISIONS](DECISIONS.md).
- Lock the shape pack (or not), which approves or redirects the P0.3 draft.
- How Codex receives stage briefs: GitHub issue, or a file he points Codex at.

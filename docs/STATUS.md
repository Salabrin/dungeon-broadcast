# Status

Updated 2026-12-08. One screen. Replace lines; do not append history.

## Now

**P0 has been played by Gilad (2026-12-08). He asked for changes; it is not formally accepted.** The changes are stage **P0.1**, briefed and waiting for Codex: [stages/P0.1/NOTE.md](stages/P0.1/NOTE.md).

- Play link (always the latest delivered build): https://claude.ai/artifact/4Yg44geCvWqFroinWurRDy (currently the P0 build, `44487d5`).
- For agents republishing: artifact slug `1cb78a3d-c225-475c-a582-ed51f7bf5218`, files `index.html`, `assets/game.js`, `assets/index.css` from `dist/`.
- The build stamp is in the game's footer. P0 note: [stages/P0/NOTE.md](stages/P0/NOTE.md).

## What to try (for Gilad)

1. Play one floor to the gate at 1× speed. It should take 15 to 25 minutes.
2. While playing, notice: did scouting change where you went? Did stamina make you turn back on purpose? Did you want another floor?
3. Then say what felt wrong. Pacing numbers are first guesses and are cheap to change.

## Known wrong

- Stand-in shapes for all art. No sound.
- Balance comes from automated players only; no person has finished a floor yet.
- Progress is kept in the browser. A new build may not load an old save.
- The play link has not been opened by an agent inside claude.ai; it was tested as the same files served locally.
- On a phone the map works but the panels need scrolling.

## Next

- Codex builds P0.1 on `stage/p0.1-play-notes`. Claude reviews it against the brief, then Gilad plays.
- After that, P1 (the audience) needs one answer first: how much the player may intervene during a fight. See [ROADMAP](ROADMAP.md).

## Waiting on the director

- Confirm or change the "Assumed" lines in [DECISIONS](DECISIONS.md).
- Yes or no on the "search room" action (P0.1 item 6).
- How Codex receives stage briefs: GitHub issue, or a file he points Codex at.

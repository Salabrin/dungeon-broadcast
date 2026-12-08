# Status

Updated 2026-12-08. One screen. Replace lines; do not append history.

## Now

**P0 to P0.6 are accepted and on main. P0.7 (sight lines) is built, reviewed and on the play link, waiting for Gilad to play:** branch `stage/p0.7-sight` at `53ec4ff`, [brief and builder's notes](https://github.com/Salabrin/dungeon-broadcast/blob/stage/p0.7-sight/docs/stages/P0.7/NOTE.md), [review](stages/P0.7/REVIEW.md). P0.8 (act on the thing) is briefed and next for the builder: [brief](stages/P0.8/NOTE.md), branch `stage/p0.8-actions`.

- Play link (always the latest delivered build): https://claude.ai/artifact/4Yg44geCvWqFroinWurRDy (currently P0.7, footer stamp `53ec4ff (2026-12-08 21:22 UTC)`).
- For agents republishing: artifact slug `1cb78a3d-c225-475c-a582-ed51f7bf5218`, files `index.html`, `assets/game.js`, `assets/index.css` from `dist/`.

## What to try (for Gilad)

P0.7 on the play link. An older save starts a fresh floor.

- Stand at a junction: the straight runs through open doors and ladders are lit, side branches stay dark. Clear rubble or open a door and watch the run extend.
- Look at a room you have never entered: it shows what it is and what lies in it, never who is in it.
- Walk into a room without scouting: the enemies get plates at once, some as "?".
- Open the pack: larger sockets; drag an item from the pack onto the figure and back.
- Fill a floor with loot: it stays clear of Mara and the containers, and overflow becomes a counted pile.

## Known wrong

- Rooms of one family look identical. The movement ripple is easy to miss.
- The pack and the figure use two cell sizes, so a held item shrinks as it crosses to the figure; the sockets hide most of the figure.
- A blind entry names the creature even when its level reads "?".
- Clearing rubble by hand never pays, no automated player builds a barricade, and a pickaxe is not scarce.
- Draughts may make fights too safe: a belt pocket holds a stack of 3. Nothing in the pack can be moved during a fight.
- Floors still share one skeleton. Items cannot be turned on a touch screen. Stand-in art, no sound.
- An older save is replaced with a fresh floor. Progress is kept in the browser.

## Next

- P0.7 fix round 1 ([note](stages/P0.7/FIX-1.md)): Gilad played and wants a room that is only seen to show a grey background and nothing in it until scouted. Codex fixes on the same branch; then review, republish, verdict.
- Then Codex builds P0.8: Gilad picked icons on the things themselves (option A, board 6 of the [mock canvas](https://claude.ai/artifact/QHYFxLU7YKo2Gz59i1a2yE)); it removes the room buttons from the side panel and changes no rule.
- After that: bigger rooms and a second tool, then P1 (the audience), which needs one answer first: how much the player may intervene during a fight. See [ROADMAP](ROADMAP.md).

## Waiting on the director

- Viewers and gifts: display, surge, triggers, chest tiers and the full-screen opening are approved (boards 7 to 9b of the mock canvas). Waiting on his marks on the ten audience-only items (board 10); then the planner briefs it as two stages, viewers first and gifts second.
- The "+N" label on pack tiles was built as the planner proposed; say if you wanted only the arrow.
- How Codex receives stage briefs: GitHub issue, or a file he points Codex at.

# Status

Updated 2026-12-08. One screen. Replace lines; do not append history.

## Now

**P0 to P0.6 are accepted and on main. P0.7 (sight lines) with fix round 1 is built, reviewed and on the play link, waiting for Gilad to play:** branch `stage/p0.7-sight` at `cbc4eb0`, [brief and builder's notes](https://github.com/Salabrin/dungeon-broadcast/blob/stage/p0.7-sight/docs/stages/P0.7/NOTE.md), [review](stages/P0.7/REVIEW.md). Briefed and queued for the builder, in order: P0.8 [act on the thing](stages/P0.8/NOTE.md), P1.0 [viewers](stages/P1.0/NOTE.md), P1.1 [gifts](stages/P1.1/NOTE.md).

- Play link (always the latest delivered build): https://claude.ai/artifact/4Yg44geCvWqFroinWurRDy (currently P0.7 fix round 1, footer stamp `cbc4eb0 (2026-12-08 21:51 UTC)`).
- For agents republishing: artifact slug `1cb78a3d-c225-475c-a582-ed51f7bf5218`, files `index.html`, `assets/game.js`, `assets/index.css` from `dist/`.

## What to try (for Gilad)

P0.7 with the fix, on the play link. An older save starts a fresh floor.

- Stand at a junction: rooms along the straight runs appear grey, with their fixed furniture and doors and nothing else. Hover one: only its type.
- Scout one: it turns to colour and shows containers, loot and who is in it. Walk on and look back: it stays coloured but dim, and the unscouted ones stay grey.
- Walk into a room without scouting: the enemies get plates at once, some as "?".
- Open the pack: larger sockets; drag an item from the pack onto the figure and back.

## Known wrong

- A cracked wall on the side of a grey room still shows its mark.
- Rooms of one family look identical. The movement ripple is easy to miss.
- The pack and the figure use two cell sizes, so a held item shrinks as it crosses to the figure; the sockets hide most of the figure.
- A blind entry names the creature even when its level reads "?".
- Clearing rubble by hand never pays, no automated player builds a barricade, and a pickaxe is not scarce.
- Draughts may make fights too safe: a belt pocket holds a stack of 3. Nothing in the pack can be moved during a fight.
- Floors still share one skeleton. Items cannot be turned on a touch screen. Stand-in art, no sound.
- An older save is replaced with a fresh floor. Progress is kept in the browser.

## Next

- Gilad plays P0.7 and gives a verdict; on acceptance it merges to main.
- Codex builds P0.8, then P1.0, then P1.1, one at a time, each reviewed and played before the next is accepted. P1.0 moves no rule and pays nothing; P1.1 makes the count matter.
- After that: bigger rooms and a second tool. See [ROADMAP](ROADMAP.md).

## Waiting on the director

- A verdict on P0.7 after the fix.
- The planner's choices in the two audience briefs (listed under "Assumed" in [DECISIONS](DECISIONS.md)), chiefly: a gift item works only while worn, and P1.0 adds no new control during a fight.
- The "+N" label on pack tiles was built as the planner proposed; say if you wanted only the arrow.
- How Codex receives stage briefs: GitHub issue, or a file he points Codex at.

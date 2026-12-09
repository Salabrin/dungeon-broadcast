# Status

Updated 2026-12-09. One screen. Replace lines; do not append history.

## Now

**P0 to P0.8 are accepted and on main. P1.0 (viewers) is built, reviewed and on the play link, waiting for Gilad to play:** branch `stage/p1.0-viewers` at `78e3d31` (with fix round 1), [brief and builder's notes](https://github.com/Salabrin/dungeon-broadcast/blob/stage/p1.0-viewers/docs/stages/P1.0/NOTE.md), [review](stages/P1.0/REVIEW.md). P1.1 [gifts](stages/P1.1/NOTE.md) is briefed and next for the builder.

- Play link (always the latest delivered build): https://claude.ai/artifact/4Yg44geCvWqFroinWurRDy (currently P1.0, footer stamp `78e3d31 (2026-12-09 10:32 UTC)`).
- For agents republishing: artifact slug `1cb78a3d-c225-475c-a582-ed51f7bf5218`, files `index.html`, `assets/game.js`, `assets/index.css` from `dist/`.

## What to try (for Gilad)

P1.0 on the play link. An older save starts a fresh floor. Nothing pays yet; judge whether the count moves for the right reasons.

- Watch the chip, top right of the map. Hover it for the last eight changes and why.
- Walk into a room without scouting and win: the gain is on the chip. Win with little health left, or against something a level above, and a pill with the eye rises from the room.
- Stand still, rest at camp or take a long walk: after 15 seconds the chip says "quiet" and the count leaks.
- Get knocked out, or retreat, and watch the loss. Finish the floor for the summary.
- New in fix round 1 ([review](stages/P1.0/REVIEW.md)): markers stay put behind Mara, a running job hides the others, walking shows no seconds, a search shakes the container, a pickup flies to Pack, the dead stay dead after a knock-out.
- The question: does the count make you want to take the risky option?

## Known wrong

- Viewers: playing boldly is close to simply better (never scouting earns 77% more viewers for 0.3 more knock-outs a floor). Opening the list of changes pushes the map down. The chip and its trend line are small.
- In a cluttered room the search marker and its stop × sit half behind Mara. The resting dots may be too quiet. Loose loot is drawn as one-colour line pictures.
- The band under the map is mostly empty.
- A cracked wall on the side of a grey room still shows its mark.
- Rooms of one family look identical. The movement ripple is easy to miss.
- The pack and the figure use two cell sizes, so a held item shrinks as it crosses to the figure; the sockets hide most of the figure.
- A blind entry names the creature even when its level reads "?".
- Clearing rubble by hand never pays, no automated player builds a barricade, and a pickaxe is not scarce.
- Draughts may make fights too safe: a belt pocket holds a stack of 3. Nothing in the pack can be moved during a fight.
- Floors still share one skeleton. Items cannot be turned on a touch screen. Stand-in art, no sound.
- An older save is replaced with a fresh floor. Progress is kept in the browser.

## Next

- Boards 11 to 13 on the [mock canvas](https://claude.ai/artifact/QHYFxLU7YKo2Gz59i1a2yE) give options for loot that pops, showing exhaustion and the viewer popout ([references](reference/RESEARCH-2026-12-08-map-readability.md)); brief them after Gilad picks.
- [P1.2 watchers](stages/P1.2/NOTE.md) is briefed: enemies that see Mara build up notice and chase. Codex, new branch from `stage/p1.0-viewers`.
- Codex builds P1.1 (gifts: crates by tier, the opening, ten items, the surge).
- After that: bigger rooms and a second tool. See [ROADMAP](ROADMAP.md).

## Waiting on the director

- A verdict on P1.0, and what to do about bold play being nearly free (review item 1).
- The planner's choices in the two audience briefs (under "Assumed" in [DECISIONS](DECISIONS.md)), chiefly: a gift item works only while worn. The six assumptions at the foot of the P1.2 brief.
- A pick on each of boards 11, 12 and 13.
- The "+N" label on pack tiles; how Codex receives stage briefs.

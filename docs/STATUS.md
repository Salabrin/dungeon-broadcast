# Status

Updated 2026-12-08. One screen. Replace lines; do not append history.

## Now

**P0 to P0.6 are accepted and on main. P0.7 (sight lines, with fix round 1) and P0.8 (act on the thing) are built, reviewed and on the play link together, waiting for Gilad to play:** `stage/p0.7-sight` at `cbc4eb0` ([review](stages/P0.7/REVIEW.md)) and, on top of it, `stage/p0.8-actions` at `2f2c777` ([builder's notes](https://github.com/Salabrin/dungeon-broadcast/blob/stage/p0.8-actions/docs/stages/P0.8/NOTE.md), [review](stages/P0.8/REVIEW.md)). Briefed and queued for the builder: P1.0 [viewers](stages/P1.0/NOTE.md), then P1.1 [gifts](stages/P1.1/NOTE.md).

- Play link (always the latest delivered build): https://claude.ai/artifact/4Yg44geCvWqFroinWurRDy (currently P0.8, footer stamp `2f2c777 (2026-12-08 22:25 UTC)`).
- For agents republishing: artifact slug `1cb78a3d-c225-475c-a582-ed51f7bf5218`, files `index.html`, `assets/game.js`, `assets/index.css` from `dist/`.

## What to try (for Gilad)

P0.8 on the play link; it includes P0.7 and its fix, so one play judges both. An older save starts a fresh floor.

- Every action is on the thing: the search icon over the containers, an icon on each door, wall or rubble pile, camp on the floor. Time is under the icon; hover for the full cost. There is no room panel.
- Click another room: go and scout appear on it and nothing is ordered until you click one.
- Rubble with a pickaxe in hand asks which way. Try 1 to 9 and Tab with Enter.
- Start a search and press its ×: it does not stop, it starts the order named on its card.
- Fog: rooms along a straight run are grey until scouted or entered; a scouted room you walk away from stays coloured but dim.

## Known wrong

- The × on a running job starts another order instead of stopping. The band under the map is mostly empty. Icons and cost cards can cover what they describe.
- The older capture scripts do not run on P0.8, so earlier screens were checked only by hand.
- A cracked wall on the side of a grey room still shows its mark.
- Rooms of one family look identical. The movement ripple is easy to miss.
- The pack and the figure use two cell sizes, so a held item shrinks as it crosses to the figure; the sockets hide most of the figure.
- A blind entry names the creature even when its level reads "?".
- Clearing rubble by hand never pays, no automated player builds a barricade, and a pickaxe is not scarce.
- Draughts may make fights too safe: a belt pocket holds a stack of 3. Nothing in the pack can be moved during a fight.
- Floors still share one skeleton. Items cannot be turned on a touch screen. Stand-in art, no sound.
- An older save is replaced with a fresh floor. Progress is kept in the browser.

## Next

- Gilad plays and gives verdicts on P0.7 and P0.8; accepted stages merge to main in order.
- A small fix round on P0.8 once he rules on the ×: the ×, and one capture command that runs every earlier capture again.
- Codex builds P1.0, then P1.1, one at a time. P1.0 pays nothing; P1.1 makes the count matter. Then bigger rooms and a second tool. See [ROADMAP](ROADMAP.md).

## Waiting on the director

- Verdicts on P0.7 and P0.8, and what the × should do: a real stop order (the planner's pick), no × at all, or as built.
- The planner's choices in the two audience briefs (under "Assumed" in [DECISIONS](DECISIONS.md)), chiefly: a gift item works only while worn, and P1.0 adds no new control during a fight.
- The "+N" label on pack tiles; how Codex receives stage briefs.

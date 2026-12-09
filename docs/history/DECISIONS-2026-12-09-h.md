# Decisions moved out of the live file on 2026-12-09 (h)

Settled by the acceptance of P1.3 on 2026-12-09 ("1.3 is approved"). Kept word for word.

## Decided by Gilad

- 2026-12-09: P1.1 (gifts) is accepted and on main ("1.1 is approved, what's next?"). His notes that it was built from, and its assumptions, are in [history](history/DECISIONS-2026-12-09-g.md). Still his to rule on: bold play is simply better, and surges are common ([review](stages/P1.1/REVIEW.md), findings 1 and 2).
- 2026-12-09 (after boards 14c and 15b to 17b): "Let's go with the suggested. For ladder/stairs we can do both types, ladder and hatch and stairs in different places. For breaking through floors/ceiling, we should have a break through action and build action (if you want you can just drop through a hole but depending on distance it can do damage/daze)". So: doorways are open arches and a door is one more thing that can stand in one (15b C); hatch-and-ladder and stairs both exist, in different places, with a shaft for long drops (16b); breaking through shows every blow and ends in one burst, on walls and floors (17b). Brief for the drawing-only part: [P1.3](stages/P1.3/NOTE.md).
- 2026-12-09 (comment on board 14b): "I like this direction. How does movement work in this type of map? You tap to move anywhere? I think that's probably better than the tile-based movement approach we have now. Tap on a thing to move to it and perform an action, tap on the floor to move to that space. That also allows range based perception triggers rather than room based, giving us better resolution. Same goes for line of sights. This will also require some change to the combat system, how does combat work in Oxygen for instance?" The cut-open look of 14b is the direction. Tap to move and ranges are his lean, not yet a brief; answer and references: [movement and combat](reference/RESEARCH-2026-12-09-movement-combat.md), drawn on board 14c ([Moves](reference/mocks/map-readability/Moves.dc.html)).

## Assumed for P1.3, standing as built

- Planner, in the brief: the action marker and its countdown stay on a knock-through; a broken floor still gets its ladder at once; the three steps of the crack follow elapsed job time.
- Builder: the 16 px gap between rooms is kept, with room centres, ladder columns, walking positions and marker geometry where they were; crack steps are equal thirds of job time; the finish lasts 300 ms with at most 3.5 px of shake, and a still fade under reduced motion; the brace of a barricade stays on Mara's side during play, and a reloaded one faces away from a known attacker or toward her side of the map; only the broken-through mark is saved.
- Builder, fix round 1: the ladder column and the resting spots of P1.1 are kept; the hatch lid is thrown inward; the arch frame is narrower; the stone is a page background under a transparent canvas, moved and scaled with the camera.

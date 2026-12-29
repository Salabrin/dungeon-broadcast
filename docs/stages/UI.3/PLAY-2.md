# UI.3 play notes 2 (Gilad, 2026-12-29, after `51f29ee`, fix round 1)

His words, complete:

> * What I expected was to make the window smaller not to stretch some things all the way to the bottom
> * We need to make the pack grid way bigger
> * The way the numbers were laid out is really inefficient
>
> Are we working off a reference here? I think we should find some references for games that have these types of grids.

Read by the planner as "not there yet". The answer to his question was no: the first mock and both briefs were written without looking at games that have a shape-grid pack. The references and a second mock are in [RESEARCH-2026-12-29-grid-packs](../../reference/RESEARCH-2026-12-29-grid-packs.md). No prompt goes to the builder until he has picked from that mock.

Planner's errors, for the record: FIX-1 line 1 told the builder to grow the content to fill the height, where he had asked for the dead space to go, which a smaller window does; and it made the body larger at the pack's cost.

# UI.3 play notes 2 (Gilad, 2026-12-29, after `51f29ee`, fix round 1)

His words, complete:

> * What I expected was to make the window smaller not to stretch some things all the way to the bottom
> * We need to make the pack grid way bigger
> * The way the numbers were laid out is really inefficient
>
> Are we working off a reference here? I think we should find some references for games that have these types of grids.

Read by the planner as "not there yet". The answer to his question was no: the first mock and both briefs were written without looking at games that have a shape-grid pack. The references and a second mock are in [RESEARCH-2026-12-29-grid-packs](../../reference/RESEARCH-2026-12-29-grid-packs.md). No prompt goes to the builder until he has picked from that mock.

Planner's errors, for the record: FIX-1 line 1 told the builder to grow the content to fill the height, where he had asked for the dead space to go, which a smaller window does; and it made the body larger at the pack's cost.

## On the second mock, the same day

> Give me a mock that's more Last epoch style with the grid at the bottom and the player loadout at the top in an assemlby resembling a character (i.e. helmet at the top, etc.)
> I'm also missing details on hover on each item
> Also I think we can move stats to a separate tab, right?

Done in the mock the same hour: the worn slots are assembled like a person (helm on top with the neck beside it; main hand, body, off hand; ring, belt, ring; hands, legs, feet), the pack is below, a thing's details and what changes if she wears it show on hover, and the numbers are a tab of their own.

Then:

> * Instead of "numbers" let's call it something like "Stats" or "Character" or something (what's typical?)
> * Don't change the size of the window when switching tabs

Done in the mock: the tab is "Stats" (planner's pick; from memory, "Character" is the usual name for a whole sheet and "Stats" for the numbers inside it), and the window keeps the Gear tab's size on both tabs.

Then, on the mock as updated (artifact version `1798549195-81d6`):

> Approved

The build note is [FIX-2](FIX-2.md).

After playing fix round 2 (`d25797e`, footer `4d08b92`), on the verdict card: "Accepted".

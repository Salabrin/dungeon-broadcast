# P1.9 play notes 1 (Gilad, 2026-12-13, on the build `a388e4b`)

His words, in full:

> * Code numbers for find doesn't help me at all, we need a better way to show that in the overview
> * The color coding is confusing, let's just do icons in the map key
> * A long list of drop down filled with text boxes is bad DX, let's split it up into tabs by category and do some more research and thinking on the right UI component for each param
> * Tapping a room in the overview should open the room settings and should allow me to further tap into an equipment type and edit that equipment type
> * Should we do the next chunk before doing more work on this so we have the full feature set?

Before that, the same day: "How do I open the dev menu?" The Dev button at the end of the footer line was too small to find.

## How the planner read them

1. The Finds layer writes "1F 0S 3C" on a room. Show what a room holds in a way that reads at a glance.
2. The key shows coloured squares while the map draws icons, and rooms take colours from layers. Put the map's own icons in the key and stop making colour carry meaning by itself.
3. The folding list of number boxes goes. Categories become tabs, and each kind of value gets a control that fits it. Research first.
4. Pressing a room opens that room's settings (its kind), and from there a thing it holds can be opened and edited. That needs the equipment table in the tool.
5. Read "the next chunk" as the second half of the workbench (enemies, equipment, character). Recommended to him: one mock with every category, then one build of the redesign and the tables together, then "what is in a room".

Notes 2 and 3 were in the planner's first mock; the builder copied it faithfully.

## What happens with them

The [research note](../../reference/RESEARCH-2026-12-13-workbench-controls.md) and a [second working mock](https://claude.ai/artifact/3wzYnsy155ikGdgbPxHKPV) (source in `docs/reference/mocks/dev-workbench-2/`) were made the same day. He comments on the mock; the brief follows his answers. Nothing is briefed from these notes yet.

Later the same day: "For the references I want visual references, let's do an interactive mock and plan this out properly before hooking it up and executing". Read as: yes to the mock first, pictures of the real tools instead of quotes, and a written plan before any build. Answered with the [plan](../../reference/PLAN-2026-12-13-workbench.md) and its picture page.

At 1:36 PM, on that plan and mock: "This is a step in the right direction but I want more references from actual game editors rather than data editor to improve the overall DX. I also don't see any ways to create new types (room,enemies,floors,etc.), save/delete types, browse, etc." Read as: lay the tool out like a game editor, and make every sort of thing something he can create, copy, rename, delete, find and keep. Answered with a [third mock](https://claude.ai/artifact/YWdkDyeZ6pn26CzRdvUjWC) (source in `docs/reference/mocks/dev-workbench-3/`) and the second pass of the [plan](../../reference/PLAN-2026-12-13-workbench.md), which now recommends three builds. Still nothing briefed.

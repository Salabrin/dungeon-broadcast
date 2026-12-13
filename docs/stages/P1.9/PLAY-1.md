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

At 2:28 PM, on the third mock, six notes in his words:

1. "The 'What it holds' section needs UI/UX work. These also need to be saved configs rather than per-room (i.e., I want to create a 'common_equipment_floor1' and use it across multiple floors, then create variants and save them as their own types so I can reuse them). Also the 'add' doesn't need to show every type at the top level, tapping the 'add' should open an 'add' menu where you can select equipment with filters"
2. "When I say 'save' I mean save archtype for the respective category I'm working on"
3. "What you did with the left bar here doesn't make sense to me. This left bar should be the current context inspector (i.e. if I'm working on a floor all the rooms in that floor, if I'm working on a room all the items in that room, etc.) rather than database for all the things in the game, that should be a dedicated browser. Does that make sense?"
4. "Double tapping a room in the floor map should open that room in the inspector so I can visually edit a room. I want this to be a heirarchy; dungeon map, floor map, room map, with the ability to move between them in context"
5. "Let's have a better stat sheet for characters (enemies and the player character), I want to be able to clearly see the enemy stats in a standard character sheet way"
6. "Let's add a loot table for enemies so they can drop items"

Read as (told to him, his to overrule): everything is an instance of a saved archetype in five categories (floor types, room kinds, enemies, equipment, and loot tables as a new one); edits show at once and are unsaved until Save (the archetype changes for everything that uses it) or Save as new (a variant; the original is put back); the room map edits the layout of the room kind, because floors are generated; the dungeon is the list of floors, each built from a floor type; Export stays a separate step. Answered with a [fourth mock](https://claude.ai/artifact/3gZsrfDn4V3KbgMzL4p2bW) (source in `docs/reference/mocks/dev-workbench-4/`) and the third pass of the [plan](../../reference/PLAN-2026-12-13-workbench.md). Loot tables, room layouts, enemy drops and floors 2 and 3 are made up in the mock; none is in the game. Still nothing briefed.

At 3:11 PM, on the fourth mock and the plan's third pass: "I want you to do one more, extremely thorough review. Again, find similar products, map generators, development tools. Find common UX/UI guidelines. DX guidelines. Think about this from both the perspective of a lead game designer, a tool developer, and a UI/UX lead. Tighten it up. What works? What doesn't? Where can we simplify? Where are we missing logical heirarchy connections? Do the extra due diligence."

Read as (told to him, his to overrule): permission to change the model under the screens, not only the look; and every link of the hierarchy should be something he can follow both ways. Answered with the [review](../../reference/RESEARCH-2026-12-13-workbench-review.md), a [fifth mock](https://claude.ai/artifact/BQEkXzHyZupt3kYwDVaSL7) (`docs/reference/mocks/dev-workbench-5/`) and the fourth pass of the [plan](../../reference/PLAN-2026-12-13-workbench.md) on the same picture page. Seven choices are put to him there. Nothing is briefed.

At 5:12 PM, on the fifth mock and the review: "This looks good overall, what I want to do now is a design review from Codex. Give me a prompt, doc, and a way to share this interactive mock with Codex so it does its own design research, finds references, and gives feedback on the design". Read as: an independent second opinion before anything is built, not approval of the seven choices. The brief is [DESIGN-REVIEW](DESIGN-REVIEW.md); the builder's report will be `DESIGN-REVIEW-CODEX.md` on the branch `review/workbench-design`.

At 5:41 PM he passed on the builder's [report](DESIGN-REVIEW-CODEX.md) (branch `review/workbench-design`, `77e6240`; the file is copied to main). The planner reproduced its experiments in the mock and checked six of its sources. What is adopted, the planner's own error it found (Dead Cells), and the questions it adds for him are in the fifth pass of the [plan](../../reference/PLAN-2026-12-13-workbench.md).

At 5:59 PM, on the card "Choose what happens next with the workbench after Codex's review", he picked "Brief build A1 now". The brief is [P1.10](../P1.10/NOTE.md).

At 7:06 PM, after P1.10 was delivered and before playing it: "Let's keep going, I'll do a full review with the full feature set". Read as: go on to the next builds without waiting for his play of each; he reviews the whole workbench once it is complete. The planner's four findings on P1.10 go into the next brief, [P1.11](../P1.11/NOTE.md). Rules that change play still go to him as cards before they are briefed.

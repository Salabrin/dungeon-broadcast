# How eight games lay out this kind of screen

2026-12-28, step 4 of [the process](RESEARCH-2026-12-28-ui-process.md) for [the player's screen](PLAN-2026-12-28-player-screen.md). The pictures are on a page for Gilad: https://claude.ai/artifact/VNQknHDYRM8Zf2kiHef4sK (the publishers' own Steam store screenshots; not kept in this repository; the page's source is in the project's files under mocks/player-screen-refs/). Everything below is read off those pictures, not recalled.

Games: This War of Mine, Craft The World, Oxygen Not Included, Sheltered (side-cut); Loop Hero (a hero who acts by himself); RimWorld; Darkest Dungeon; Melvor Idle (for coming back).

## Zone by zone

| Zone | Ours today (0595752) | In these games | Standard? |
|---|---|---|---|
| How much is scene | 59% of a 1440 by 900 window, boxed in on four sides | All four side-cut games run the scene to every edge and float small groups over it | No |
| Time and pause | Middle of the top bar among twelve buttons | Together in one top corner (This War of Mine, Craft The World, Oxygen Not Included, Sheltered) | No |
| The hero | A full-height column | A compact card in a corner or along the bottom, in all five games that select a person | No |
| What she is doing | A small grey line | Written on the card in four of five ("Doing nothing", "Standing.", "Feeling Okay", "Slept poorly") | Too quiet |
| Actions about her | Top bar | Beside her card (Craft The World, RimWorld) or beside her in the scene (This War of Mine) | No |
| Actions about a place | On the place | On the place | Yes |
| Alerts | Lines in the log | A short ranked stack at an edge, urgent ones red (Oxygen Not Included, RimWorld) | No |
| The log | Seven lines always on | None of the eight pictures shows one on the main screen; RimWorld keeps it behind a tab | No |
| Detail about her | Always on | One click from the card, or a window | No |
| The pack | A window | A window in Craft The World; always open only in Loop Hero | Yes |
| Words on the scene | None | None in Darkest Dungeon and Loop Hero; icons on things in This War of Mine | Yes, quieter than most |
| Speed for the player | Decided: Pause only | Speeds in Oxygen Not Included, RimWorld, Loop Hero, Sheltered; pause alone in Craft The World | A chosen departure |
| Coming back | Nothing | Melvor Idle's "Welcome Back!" list | Missing |

## What it changes in the plan's table (proposed, not ruled on)

No row changes tier. Her state in words joins "what she is doing" and the tired badge folds into it. The log leaves the main screen entirely (the plan kept one line): alerts carry what needs him and the history is one click away. A "while you were away" summary is added. Zoom is a player control beside pause.

## Layouts to mock in step 5

- **A. Corners** (This War of Mine, Sheltered): scene to every edge; floor, pause and viewers in the top corners; Mara's card and her actions in a bottom corner; alerts on an edge.
- **B. Bottom strip** (Craft The World, RimWorld): her card, what she is doing and her actions along the bottom; alerts on the right edge.
- **C. Slim column** (Loop Hero, closest to today): one narrow column for Mara and whatever is selected; no top bar.

Not used: Fallout Shelter (its store pictures hide the interface) and Dwarf Fortress (adds nothing the others do not show).

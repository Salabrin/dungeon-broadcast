# End-of-level screens in other games, and the floor's end mocked from them (2026-12-29)

Why: after UI.3 he chose "The floor's end screen" as the next piece of the player's screen work (card, 2026-12-29). It is the third of the windows he picked on 2026-12-28. The earlier idea of a floor that closes on a clock is separate and waits for floors in a row ([PLAN-2026-12-28-floor-clock](PLAN-2026-12-28-floor-clock.md)).

Page with the pictures and a working mock: https://claude.ai/artifact/8gugdc4bEUWJ7pDzinaKq2. Source without third-party pictures: [mocks/floor-end](mocks/floor-end/). The pictures are store screenshots (Steam store API) and are on the page and in the project files, never in this repository.

## Today

`showWin` in `src/main.ts` shows final viewers, peak and "Biggest changes" (`floorViewers`), then one paragraph from `winText`: level, rooms cleared of the total, minutes, rooms scouted, blind entries, knockouts, and "Floor 2 is not built yet.", plus one plain button per unopened crate. The state already holds more: `stats` (kills, draughts drunk, notices, lost chases and others), every viewer change with its reason, the peak, the crates and what she wears.

## What was looked at

Store screenshots of twenty games were listed. Few stores show an end screen; these four pictures do and were read at full size.

| Picture | What it does |
|---|---|
| Halls of Torment (store app 2218750), run complete | One large title for the outcome. Nine rows of name and value, the total last and largest. Detail in two side columns. One button. |
| Darkest Dungeon (262060), quest complete | A narrow panel in the centre with the place dimmed behind. Rewards first, as pictures with counts; then what was collected; "Next". |
| Darkest Dungeon (262060), after a fight | A small panel beside the scene, which stays visible. Loot as pictures. "Take All". |
| Peglin (1296610), rewards | A board over the level, detail on hover, "Continue", the floor's name in a corner. |

Looked for and not found among store screenshots, so nothing is claimed about them: Hades, Dead Cells, Slay the Spire, Balatro, Vampire Survivors, Deep Rock Galactic, Loop Hero, Brotato, Monster Train, Dome Keeper, Into the Breach, Rogue Legacy 2, Risk of Rain 2, FTL, Cult of the Lamb, Crypt of the NecroDancer, Luck be a Landlord.

Common to the four: the outcome is named in a title; what was gained is shown as pictures; numbers are short aligned rows, not prose; there is one main button.

## The mock (proposal, not approved)

- Title "Floor 1 cleared", the floor's name and time.
- Three headline figures: viewers with the peak, rooms of the total, Mara's level.
- The broadcast: the floor's viewer line and the three changes that moved it most, with their reasons (all recorded today).
- She carries out: what she wears and holds, as pictures, gifts marked by tier.
- Unopened crates: one line and one button.
- The floor: seven aligned rows.
- "Look around" hides the summary to see the map; one main button for what comes next ("New floor" until a second floor exists).
- Arrival: rows come in one after another and the viewers count up; a press skips it.
- Two layouts to choose from: A in the centre over a dimmed map (Darkest Dungeon's quest screen, Halls of Torment); B beside the map like Mara's window (Darkest Dungeon after a fight).

Mock-only inventions: every number, the moments, the item symbols, the timing of the arrival. "Hidden passages found" and "Fights won" are not counters today; they can be read from the viewer changes and `stats.kills`.

## Open, his to decide

Layout A or B; whether the broadcast leads; whether the arrival counts up.

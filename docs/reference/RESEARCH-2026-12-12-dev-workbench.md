# Research: a dev workbench for seeing and tuning the game (2026-12-12)

Source material for a decision. It is not a brief and not permission to build. Quotes are from pages fetched on 2026-12-12; anything marked (memory) was not checked.

## His words (play note on P1.8)

"I need a proper tool to evaluate and tune map generation. I need a way to see the full generated map, and be able to zoom in and out, and I need a properly ui/ux'd dev menu for tuning the various values, do some research into these types of menus and let's build this up properly. Same goes for tools to view and tune enemy types and properties, equipment types and properties, character starting and additional stats, etc. Let's just make a good dev menu here for me."

## Short answer

Build one workbench inside the game, opened only on purpose, with four parts that every good tool of this kind shares:

1. **See the whole thing.** The full floor, zoomed and dragged freely, with layers and a way to ask "why is this room here".
2. **Change a number and see the result at once**, with no rebuild.
3. **Never lose track of what was changed.** Every changed value is marked, shows its default, and resets with one press; the changes travel as a small text.
4. **Judge by many floors, not one.** A census over hundreds of seeds beside the same seeds at the defaults.

A working mock: https://claude.ai/artifact/HfeC2UUhxQtHv5WJ19ugK1 (copy of the page: [mocks/dev-workbench](mocks/dev-workbench/index.html)). Its floors come from the planner's sketch generator; its enemy, equipment and character numbers are the game's.

## What good tools do

| Tool or game | What it does | In its own words |
|---|---|---|
| MotoGP (Climax, Shawn Hargreaves) | Every tunable is declared in code with a default and a path name such as `sun/rays`; a separate window of buttons and sliders changes the running game. Over three thousand by the time it shipped. They kept the panel off the game screen because an in-game console "covers up part of the game". | "It would take far too long if we had to recompile, redeploy, and reload the game every time we wanted to tweak a constant!" ([blog](https://www.shawnhargreaves.com/blog/motogp-tweakables.html)) |
| Tweakable constants (gamedev.net) | Values reload while the game runs. | "the key to getting good gameplay is iteration, and the faster you can iterate, the better" ([article](https://www.gamedev.net/articles/programming/general-and-gameplay-programming/tweakable-constants-r2731/)) |
| Shovel Knight (Yacht Club) | A dev menu, a free camera, speed control, an AI display, totals of gold and more. | "Most of them only take a day or two to implement and the payoff can be years worth of work saved!" and, on the camera, "We created a way to manipulate the camera as needed so you can figure out how certain elements interact." ([blog](https://www.yachtclubgames.com/blog/shovel-knight-debug-features)) |
| Unreal Engine, Details panel | Values sit in named categories with a search box; a changed value is marked and can be reset. | "As you type, the properties are automatically filtered to display only those properties matching the text." "When a property is modified to a value other than its default value, an indicator is displayed." ([docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/level-editor-details-panel-in-unreal-engine)) |
| Unity, ScriptableObjects | Game data lives apart from code so that it can be edited without a programmer. | Designers "can use ScriptableObjects to configure and apply game logic in a project without having to edit the code"; they "help promote clean coding practices by separating data from logic". ([Unity blog](https://unity.com/blog/engine-platform/6-ways-scriptableobjects-can-benefit-your-team-and-your-code)) |
| Factorio, map generator screen | Sliders beside a live preview of the map, a seed, presets, and the settings shared as one string. This is the nearest thing to what he asked for that players themselves use. | "It is possible experiment with different settings by opening the map preview"; "A preset may be chosen in the top left dropdown"; "The map exchange string can be used to share all map generation settings between different players." ([wiki](https://wiki.factorio.com/Map_generator)) |
| A roguelike devlog (nuzcraft) | The generator keeps a copy of the map after each step, and a debug view zooms out to the whole map and steps through them. | The generator "is configured to save and append a Map at each discrete step" and "the arrow keys allow me to toggle between them". ([devlog](https://nuzcraft.neocities.org/blog/20241129-mimic-proc-gen.html)) |
| Cogmind (Grid Sage Games) | Tuning by watching the fully revealed map. | The map was shown "with the map fully revealed for observation/debugging purposes"; "I spent a couple hours just watching attacks, repeatedly tweaking various parameters to get the desired results." ([article](https://www.gamedeveloper.com/design/complete-level-design-processes-shaping-a-cogmind-experience)) |
| Code Tuning (a Unity tool) | A warning: its tuned values "may be lost on Play/Stop and recompile", so the author tells users to write good values down. A tool that cannot carry values back loses work. | ([page](https://hsandt.github.io/portfolio/code-tuning)) |

Panel libraries for a browser game, in case the builder wants one in place of plain controls:

- Tweakpane: "A compact pane for fine-tuning parameters and monitoring value changes"; folders, read-only monitors with a graph, and `exportState()` ([docs](https://tweakpane.github.io/docs/quick-tour)).
- lil-gui: "Makes a floating panel for controllers on the web." ([readme](https://cdn.jsdelivr.net/npm/lil-gui@0.17.0/README.md)).
- Dear ImGui (native games, for reference): "designed to enable fast iterations" and to "empower programmers to create content creation tools and visualization / debug tools"; it "favors simplicity and productivity" and "lacks certain features commonly found in more high-level libraries" ([readme](https://raw.githubusercontent.com/ocornut/imgui/master/docs/README.md)).

These libraries give a column of sliders. They do not give a table of enemies, a change list against defaults, or a map. The recommendation is plain controls of our own in the game's existing interface code, with no new dependency; AGENTS asks for a dependency only for a need that exists today.

From memory, not checked: Unity's Inspector shows an overridden value in bold with a revert entry; Godot's inspector shows a revert arrow beside a changed value; Slay the Spire and Hades have developer consoles for jumping to a fight and granting items.

## What this means for our game

What already exists and can be reused: every tuning number is in `src/sim/rules.ts`; room kinds, neighbour rules and building plans are tables in `src/sim/plans.ts`; enemies and equipment are tables in `src/sim/content.ts`; `generateFloor` takes its tables as arguments; `npm run floors` prints a census and `npm run sheet` draws twelve floors; the sim is plain TypeScript and runs in a browser.

The pieces to add:

- **A description of every tunable** (label, group, unit, least, most, step, one line of help), kept beside the number. The panel is drawn from it, so a new number appears in the tool by being described.
- **A layer of changes over the defaults**, named and saved in the browser. The defaults stay what the repository says. Tests and automated players always run on the defaults.
- **Copy changes** as text and **Paste changes** back. The director sends the text to the planner, who turns it into numbers on main through the builder. A page in the browser cannot write the repository, and the published page cannot start a download, so text is the way out today.
- **The floor viewer**, drawn by the game's own view code so that what he sees is the real floor: free zoom and drag, fit, layers (room kinds, levels, enemies, finds, the route and the walk to the gate), a room inspector with the weights the cast used, a seed stepper, twelve floors at once, a step through the passes, and the reasons a try was thrown away.
- **The census in the tool**, over 200 seeds in the background, beside the defaults.
- **Play this floor with these values**, with the footer saying the run is tuned so that it is never mistaken for the real game.
- Later, in the second part: the same panel over enemies, equipment, the character and every other rule, with level-by-level tables, and a run of the automated players on 30 seeds (finish rate, minutes, knock-outs), which is the number difficulty is judged by today.

## Staging and risks

- Two stages are recommended: the floor first (viewer, generation tuning, census, sets, play a tuned floor), then the tables and the bot run. Put to him as a card on 2026-12-12.
- It starts when P1.8 fix round 2 is back, on a branch cut from that tip: the generator exists only there, and one builder conversation at a time is the rule.
- It is a fourth stage on top of three that are not accepted (P1.6, P1.7, P1.8). It changes no play rule, so it does not make those harder to judge, and it makes their tuning faster.
- The workbench must never be reachable by accident and must be left out of the Steam build. AGENTS says tools "never ship in the game or act for the player".
- A tuned run must not overwrite the normal save.

## Assumed by the planner (say if any is wrong)

1. The workbench is part of the same play link, opened with a small "Dev" button beside the build stamp or by adding `#dev` to the link, and it is a full screen of its own while the game waits.
2. It is made for a desktop screen first. On a phone it works but is cramped.
3. Tuned values reach the game through Copy changes and the planner, not directly.
4. Changing a generation value redraws the same seed at once, so the effect of one value on one floor is visible.

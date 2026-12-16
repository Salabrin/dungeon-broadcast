# Assessment: UI/UX Pro Max skill

2026-12-16. Side branch only; nothing here is on main and nothing is a decision. Asked for by the director: "Install, use it, and keep it as a side branch for assessment purposes."

## What was installed

- Source: github.com/nextlevelbuilder/ui-ux-pro-max-skill at commit `9488abe` (version 2.15.0, MIT).
- Installed: `.claude/skills/ui-ux-pro-max/` (SKILL.md, two reference files, CSV data, five Python scripts), 3.5 MB, almost all of it CSV.
- How: copied from the repository's own `.claude/skills/ui-ux-pro-max/` folder, which is what its installer writes for Claude Code. The `npx ui-ux-pro-max-cli init` installer was read but not run: it also copies six sibling skills (banners, slides, brand, shadcn styling and others, another 7 MB) that have no use here, and its `update` command downloads from GitHub.
- Left out: the six sibling skills and the skill's own unit tests.
- What the scripts do: plain Python standard library, a keyword search (BM25) over the CSV files. No network calls, no shell calls. They write files only with `--persist` or `--preview`, into the folder you name.
- It is a Claude Code skill. Codex, the builder, does not read `.claude/skills/`; it would need the installer's separate `--ai codex` layout.

## What it is

A lookup table, not a reviewer. It never looks at the game. You type keywords, it returns rows: styles, palettes, font pairs, landing page layouts, chart types, 141 UX rules, and rules for 23 stacks (React, Next.js, Flutter and so on; Phaser and plain TypeScript are not among them). SKILL.md tells the agent to run a "design system" query first for any new page, then follow a checklist.

## What it produced for this game

**Design system generator** ([output](design-system/dungeon-broadcast/MASTER.md), [with density dials](design-system-dense-dials.md)). Query: "idle RPG dungeon crawl game dark fantasy".

- Layout: "Feature-Rich Showcase": hero, feature cards, social proof, repeated call-to-action buttons. That is a marketing page.
- Colours: a cream light background (`#FFFBEB`) with amber and purple. The game is dark.
- Fonts: Russo One with Chakra Petch, tagged "esports, competitive".
- Avoid list: "Muted colors, Low energy". The director prefers a quiet UI.
- With the density dial up (the closest it has to a HUD or an editor): "Sidebar, filterable data table, detail panel", Swiss minimalism, and a GSAP scroll-reveal snippet.

**Targeted searches** ([output](searches.txt)).

- "game HUD dark" in styles: Cyberpunk neon and Sci-Fi HUD.
- "fantasy medieval game" in typography: 0 results.
- "inventory grid tooltip": 0 results. "phaser canvas pixel art game": one result, about web maps.
- Stack "threejs" (nearest to a canvas game): raycaster and render loop rules for Three.js, not applicable.
- Generic UX queries (touch targets, drag alternatives, focus, reduced motion, unsaved changes, colour alone) returned correct, standard WCAG-level rules.

**Its checklist applied to the real build** (branch `stage/p1.17-patrols` at `dced4aa`, built here, measured in a browser at 1440x900 and 390x844; play page and workbench).

| Checklist item | Play page | Workbench |
| --- | --- | --- |
| Text contrast 4.5:1 | passes, lowest 7.8:1 | passes, lowest 5.9:1 |
| Visible keyboard focus | passes | passes |
| Reduced motion honoured | passes | passes |
| Every control has a name | passes | passes |
| No sideways scroll at 390 px | passes | passes |
| Touch targets 44 px | fails: all 11 buttons are 32 px high | fails: most are 30 px |
| Web minimum 24 px | passes | fails on desktop: 26 controls (inline links 15 px high, sliders 16 px, a 13 px checkbox) |
| Body text 16 px on a phone | fails: mostly 13 px; "LIVE" is 10 px | fails: mostly 12 to 13 px |
| No emoji as icons | passes | fails: magnifier and backpack emoji in 20 places |
| Nothing by hover alone | conflicts with the house rule "names on hover" | same |
| Main canvas has a text alternative | fails (expected for a game canvas) | same |

## Useful

- The checklist surfaced four real, small things: 32 px buttons on a phone, emoji used as icons in the workbench, 10 to 11 px labels, and a reminder that hover-only names do not exist on touch (STATUS already lists "Items cannot be turned on touch").
- None of these needed the skill. They are standard rules, and the measuring was done by a script written for this assessment, not by the skill.

## Noise

- Everything it generates: layout pattern, palette, fonts, effects, motion snippets. It is built for web products and landing pages and has no knowledge of game HUDs, inventories, tooltips or canvas games.
- Its "idle game" row describes how to market an idle game, not how to build its screen.
- The 44 px and 16 px rules are phone app rules. For a desktop game heading to Steam, and for a dense dev tool, they are the wrong yardstick.
- SKILL.md is 18 KB and declares itself applicable to any task that touches how something "looks, feels, moves, or is interacted with", with the design system step marked REQUIRED. Left installed, it would pull UI work toward web defaults and against decisions already made here.

## Recommendation

Do not keep it. It answers a question this project does not have (what should a new web product look like) and adds 3.5 MB of third-party data to the repository. If the four findings matter, they are better handled as one line in a future fix round than by installing a skill.

## Second round, 2026-12-16: skills with potential, and mocks

The director: "Let's install any with potential and use them to generate mocks for how using them will actually look as UI/UX for both the game and the dev tool."

Installed on this branch, each read in full first; none has scripts of its own:

| Skill | Source | What it is |
| --- | --- | --- |
| `game-ui-ux` | gamedev-skills/awesome-gamedev-agent-skills at `70affc7`, Apache-2.0 | Layout, scaling, focus, text size and contrast floors for game screens. Godot and Unity samples. |
| `game-feel` | same | Feedback tiers, shake, pops, flashes, and the player options to turn them down. |
| `ux-design` | Donchitos/Claude-Code-Game-Studios at `abc0de7`, MIT | A question-by-question method for a HUD or a screen spec. Its first line runs a helper script from that project's `hooks/` folder, which is not installed here, so the skill was applied by reading it, not by invoking it. Its sibling `ux-review` checks documents that this project does not have and was left out. |

Not installed because it is already here: the 28 official Phaser 4 skills in `node_modules/phaser/skills/`.

The mocks are one page built from a capture of the real P1.17 build, with a switch per skill and the rule behind each change listed: source in [docs/reference/mocks/skill-trial](../../reference/mocks/skill-trial/) (`snap.cjs` captures, `build.cjs` adds the layers). Everything the `ux-design` layer shows is the planner's guess at answers the method asks the director for. Nothing in the mocks is a decision.

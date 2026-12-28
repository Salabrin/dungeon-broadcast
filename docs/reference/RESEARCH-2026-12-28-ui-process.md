# How to design the player's screen: methods, and a proposed process

2026-12-28, for Gilad. Written by the planner of the player's screen work. This is a proposal: nothing here is approved, and nothing here is a design of the screen yet.

His words: "the top bar shouldn't be the first piece, wider planning should be first. Do some research into UI/UX work methodolgies, how would a director approach designing this screen? Start from there."

Sources: every quote below came from a page fetched on 2026-12-27 or 28. Anything marked "(memory)" was not fetched and should be treated as my recollection.

## The short answer

A UI director does not start from a widget. The order found in every source is: decide what the screen is for, list what the player has to do and know, rank it, look at how the genre does it, block out the whole screen in grey, play it, and only then style it. The top bar overflowed because each stage added a button where there was room; no rule ever said where a new thing belongs. The process below ends with that rule.

## What the sources say

**1. Decide early, before features pile up, and write the rules down.**
- A 2026 study interviewed 15 lead, senior and director-level UX and UI people at large studios (Randelshofer and others, "Theory, Experience, and Instinct", https://arxiv.org/pdf/2608.00313). In pre-production they check existing research, adapt known frameworks (Nielsen's heuristics, Gestalt principles, Fitts's law), and write internal guidelines: style guides, "interaction bibles" and design pillars. One of them: "You need those types of information [research] at the start to guide quick decisions in the future."
- Ivana Randelshofer, UX Supervisor at Ubisoft Düsseldorf (Anno 1800, The Settlers): "user experience and the functionality of features has to come first, ideally no later than in early pre-production." She asks "what do our players/users expect and feel most familiar with?", which is his "is this the standard way" question (https://news.ubisoft.com/en-us/article/3FpgxppxEUmS0dciV2vsY7/create-the-unknown-communicating-information-in-games-is-more-complicated-than-you-think).

**2. A few pillars that every later choice is tested against.**
- Victoria 3's UX designer listed three for a dense management screen: "The right information at the right time", "Clear feedback about cause and effect", "Clearly separate Actions from Information" (dev diary 29, https://forum.paradoxplaza.com/forum/developer-diary/victoria-3-dev-diary-29-user-experience.1506484/page-5; I read the pillars but could not load the page that explains them).
- Subset Games on Into the Breach: "we would sacrifice cool ideas for the sake of clarity every time" (https://gamedeveloper.com/design/-i-into-the-breach-i-dev-on-ui-design-sacrifice-cool-ideas-for-the-sake-of-clarity-every-time-).

**3. Start from what the player is doing, then rank.**
- Dirk Knemeyer, "Design Axioms for Game UI's, Part I: Data": "You need to figure out what the most important data in your game is and put the focus on it", "Each of those use cases requires different information", and "by making everything important, nothing is important." He also bans placeholder content: "You can't make good design decisions without seeing real data in your interface." (https://www.gamedeveloper.com/design/design-axioms-for-game-ui-s-part-i-data)
- Josh Bycer on strategy screens: do not split commands and information across many areas; "Important events should never just happen off screen without the player realizing it"; and the opposite warning, "a minimalist UI is not a good thing" when it hides what the player needs (https://www.gamedeveloper.com/design/ui-strategy-game-design-dos-and-don-ts).
- Show a thing only where it is needed: a HUD that "changes state as per the needs of a user" (https://uxdesign.cc/how-to-not-overwhelm-players-c0e1d14c6b4c). The general name for this is progressive disclosure: the common things first, the rare ones one step away (memory; the Nielsen Norman page would not load).

**4. Know where a thing can live.**
- Fagerholt and Lorentzon, "Beyond the HUD" (Chalmers, 2009, with EA DICE, https://publications.lib.chalmers.se/records/fulltext/111921.pdf) treat the interface as a design space, guideline one being "Know Your Design Space". Their four places (memory, the definitions were past what I could read): in the world and seen by the characters; drawn on the world for the player only; flat on the screen; and screen effects. His rule "show, do not write" already chooses among these for the map.

**5. Grey boxes, played, before any styling.**
- Alexandria Neonakis, UI designer on The Last of Us: wireframe, implement, iterate, then style. "If you can get something to feel right, then you can dress it up however you want later." "The overall UI has to feel cool the next hundred times." "If it ever feels clunky, annoying or frustrating, then it's the wrong solution." (https://kotaku.com/how-we-made-the-last-of-uss-interface-work-so-well-1571841317)
- Working designers asked by Adobe: "research your genre, test on your audience, and refine"; block out the layout as plain rectangles over a real screenshot; map the flow through screens before prototyping; a prototype "shouldn't just be a series of screens with hotspot links"; test on the real device (https://blog.adobe.com/en/publish/2019/07/09/game-ui-how-to-prototype-test-designs).
- The general frame is the Design Council's Double Diamond: Discover (understand "rather than simply assume, what the problem is"), Define, Develop ("different answers to the clearly defined problem"), Deliver (test small, keep what works) (https://designcouncil.org.uk/our-resources/framework-for-innovation).

## What I saw on our screen (build 0595752, main, 1440 wide and 390 wide)

- The top bar holds three readouts and thirteen controls in one row, all the same weight: the floor's name, the clock, rooms cleared; Pause, 1×, 2×, 4×; Pack, Camp, Find Mara, New floor; Dev, Fog, Free camera, Whole floor (and Pickaxe once she has one). Player actions, testing aids and dev tools sit side by side.
- At 390 wide the bar wraps to four rows and takes about a sixth of the height. Mara's panel is pushed below the fold.
- Information is in four places (bar, the viewer chip, the side panel, the log) and actions in three (bar, on the map, the pack window). Nothing says which place a new thing goes to.
- The side panel shows the same weight for health (changes every second) and Searching skill (changes a few times a floor).

## The proposed process

Six steps. Steps 1 to 3 are words and tables, 4 and 5 are pictures and an operable mock, 6 is Codex. His checkpoints are marked.

1. **Pillars for the screen.** Three or four sentences every later choice is tested against, drawn from what he has already said (quiet at rest, show do not write, words in panels, every manual action can be delegated later) plus what is missing (for example: the map is the show; what needs him now is never missed). **Checkpoint: he rules on the pillars.**
2. **Moments and jobs.** The handful of situations the player is in (watching her walk, a choice at a door, a fight, a camp, the pack, a gift arrives, the floor ends, coming back after being away) and for each: what he must know, what he can do, how often, how urgent. Today's and the ones already wanted (delegation, parties, the audience).
3. **Inventory and ranking.** Every readout and every action that exists or is planned, in one table, sorted into: always on screen, shown when its moment comes, one click away, testing aid, dev only, removed. Information is kept apart from actions. This is where the top bar is solved, as one result of the table. Open decisions that surface here (the speed buttons are recorded as a testing aid, undecided) go to him as cards. **Checkpoint: he reads the table and the cards.**
4. **How the genre does it.** Real pictures of named games beside ours, compared zone by zone (what sits in each corner, where selection details go, where alerts go, how speed and menus are shown), with an answer to "is this the standard way" for each zone. Candidates: Oxygen Not Included, RimWorld, Dwarf Fortress (Steam), Fallout Shelter, Darkest Dungeon, Loop Hero, Melvor Idle (memory; the list will change with what I find).
5. **The whole screen in grey.** Two or three layouts of the entire screen as one operable mock at game size with our real content, a switch between layouts, at 1440 and at 390. Then the chosen layout with each moment working in it (door choice, camp, gift, floor end). No styling: the art thread owns the look. **Checkpoint: he picks a layout, then plays the moments.**
6. **Rules and stages.** One page of placement rules (where each kind of thing goes, how dev controls are hidden, button weights, keys, the 390 behaviour) so the next feature has a home, then stage briefs UI.1, UI.2 and so on for Codex, each ending in a build he plays. Each stage is checked with tasks ("find how many supplies she has", "make camp") and his play, since he is the only tester.

## Assumptions, to be corrected

- The player is one person at a desk with a mouse; phone width must work but is second.
- The game stays one screen with windows over it (the pack), not several pages.
- Room and floor scale is changing in the main thread, so I design zones around the map and how the camera is controlled, never around today's room sizes.
- Steps 1 to 3 are done in one sitting and reach him as one document with a few cards, not as three rounds.
- The dev workbench's own screens stay out; only how the player's screen shows or hides the door to it is in.

## Not done

- No reference pictures of other games yet (step 4).
- Two pages would not load (the Nielsen Norman page on progressive disclosure, the first page of the Victoria 3 diary); the lines that lean on them are marked.

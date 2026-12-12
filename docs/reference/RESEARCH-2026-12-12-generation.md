# How games generate rooms and floors, and a system for ours

Written 2026-12-12 by the planner. This is research and a proposal with two questions for Gilad. It is not a brief and not permission to build. Text in quotation marks was returned by a page fetched that day; "(paraphrase)" means the page was fetched but the wording here is mine; "(memory)" means it was not checked.

## What he asked for

"For the map generator, do thorough research on how similar games handle generation. I think we're looking for 2 main things here: 1. Room generation. Taking a room archtype, populating it with different permutations of items, hidden items, etc. 2. Map generation, interconnecting archtypes in a sensible manner. For these to work well we need weighted randoms for a lot of things and clear rules on blacklisting types of room from connecting to each other, making some connection rare, making some inner-room population rare or common, etc. This requires a robust system that can be easily modified, expanded, and balanced."

And then: "I gave an example and I'm open to alternative approaches, just stating what we need capability wise - if there's another way to approach this that makes more sense let me know".

## The short answer

1. **His two layers are the standard split.** Every game read here decides what is in a room separately from how rooms join. Weighted tables with rules on top is what they all use. No better approach turned up; what turned up are four ways to order the work, and three things the good ones add to weights and blacklists.
2. **Recommended order of work: pack the building first, then cast the rooms, then fill them** (the way The Binding of Isaac, Brogue and Cogmind work). Reasons under "Four ways to build the map".
3. **Three additions to weights and blacklists**, each standard:
   - **Counts a floor**, not only odds. "At most one armoury", "always one camp store". Odds alone cannot promise either.
   - **A budget for the whole floor** for enemies and finds, handed out to rooms, so a floor of 20 rooms and a floor of 34 are worth about the same. Odds rolled room by room swing with the number of rooms.
   - **Check and try again, and a census.** A floor that breaks a rule is thrown away and made again from the same seed. One command makes 200 floors and prints how often every room kind, pairing, enemy and find turned up. That printout is how the tables get balanced. Without it nobody can tell what a changed weight did.
4. **Scope: this is two stages, not one.** The map (pack, join, cast) is P1.8. What is inside a room (slots, hidden things, budgets) is a stage of its own after it. Both use the same table format from the first day.

## What exists today (checked in the code at `a09304b`)

- `src/sim/floorgen.ts` builds one fixed skeleton. What goes in a room is a roll written into the code: under 0.12 a find, under 0.24 supplies, otherwise a group of enemies; then "half the time a find", "one time in five a supply crate". A room is bare, ordinary or cluttered by an even three-way pick.
- The only random helpers are `pick` (every entry equally likely), `chance` and `int`. There are no weights, no table format and no rules between rooms.
- Enemy kinds are filtered by level and picked evenly. First gear, the pickaxe and the two store rooms are placed by hand-written lines after the rolls.
- To change any of this today means editing the generator's code, and nothing reports what a change did except the bots.

## How named games do it

### What is in a room

| Game | How a room gets its contents | Source |
|---|---|---|
| Spelunky | Hand-made patterns with random parts. "Each room type has typically 8 to 16 **templates** that it chooses from." Inside one, some squares are dice: "there is a 50/50 chance of empty space or a solid block here." Enemies and traps come after, by rules about the spot: "check to see if we have a two by two block of empty tile spaces below this brick", "then there is a 1 in 40 chance that we generate a Giant Spider", and a count for the floor: "If we do generate a Giant Spider, make sure not to generate another one in this level." | tinysubversions.com/spelunkyGen2, tinysubversions.com/2009/09/spelunkys-procedural-space |
| The Binding of Isaac | Whole hand-made rooms. "Rooms are randomly picked from a pool." "Rooms include both the layout (pits, fires, boulders etc) and the monsters." Each room carries a difficulty number and the floor asks for a range of it (paraphrase). | boristhebrave.com, "Dungeon Generation in Binding of Isaac"; bindingofisaacrebirth.wiki.gg, "Level Generation" |
| Dungeon Crawl Stone Soup | A room ("vault") is a small text map plus a header. `WEIGHT`: "(number with 10 being default)". `CHANCE` "allows you to control the probability that your map is used". `DEPTH` "specifies the range of levels where the vault may be placed". Things in it are weighted lists written inline: "ITEM: cloak / w:5 hat / w:5 helmet". Tags limit repeats: "Vaults are normally used only once per game." | github.com/crawl/crawl, docs/develop/levels/syntax.txt |
| Brogue | A special room ("machine") is a list of features, each with its own rules: "generate this range of instances of this feature", "abort if fewer than this". One feature of several can be marked so that only one is built; a feature can be made to sit near or far from the door, or not in a corridor (paraphrase of the flag comments). The machine itself has "machine must be built between these dungeon depths", "machine must be generated in a room of this size", and a frequency that is its number of tickets in the draw (paraphrase). | Brogue CE source, Rogue.h |
| Cogmind | A room's contents are an "encounter" with a small map. "a definition file is simply a list explaining what object each ASCII character in the prefab represents." A character can stand for a class and not a thing: "the game will select an entity appropriate for the depth at which the prefab is placed." | moddb.com/news/map-prefabs-in-depth |
| Minecraft | The cleanest table format found. A chest's contents are pools; "Specifies the number of rolls on the pool."; "One loot entry is chosen per roll as a weighted random selection from all loot entries in the pool."; an entry has a weight ("Determines how often this singleton entry is chosen out of all the singleton entries in the pool."), can carry a condition ("If the predicate is not satisfied, the singleton entry is removed from the pool before rolling."), can be another table ("Drops the loot from another loot table.") or nothing ("Drops nothing."). | minecraft.wiki/w/Loot_table |
| Dead Cells | Enemies come from a budget for the level, not from each room: the count follows the length of the fighting stretches, a dangerous kind counts for several, some kinds are once a level and some refuse company (paraphrase). | deepnight.net, "The Level Design of Dead Cells: a hybrid approach" |

### How rooms are joined into a floor

| Game | How the map is made | Source |
|---|---|---|
| The Binding of Isaac | Space first. Rooms grow out from the start on a grid: "If the neighbour cell itself has more than one filled neighbour, give up.", "Random 50% chance, give up". Dead ends are collected, and the special rooms are cast onto them afterwards: "Boss rooms are placed by reading the last item from the end rooms list.", "Nearly all other special rooms are placed at a random end room." Each special room has its own odds and conditions, and a secret room is never put beside a boss room or another secret room (paraphrase of the wiki). Then: "The floorplan is then checked for consistency." "Otherwise, we retry from the start." | as above |
| Cogmind | Space first, then encounters are cast into rooms by rules. "Encounters are also not given equal weight--some are common while others are quite rare.", with the weights written as words because they "are easier than numbers to read and compare". Limits: "Depth limits: An encounter may only be allowed within a certain depth range."; "up to a maximum number of times in a single map"; "Some encounters may not be allowed to appear in the same map as others."; "Encounters can require that they only be placed in a room connected to a certain number of doors/corridors." Fit by size: "A random available room is selected, then compared against the size of each possible prefab for the current encounter." The balance is watched as a share by purpose: "25% of encounters are categorized as "fluff," 15% as "risk vs. reward," 14% as "danger," and 46% as "rewards."" | as above |
| Enter the Gungeon | Route first. A hand-drawn plan of the floor: "It's a graph data structure, meaning it stores the relationships between rooms, but nothing about their positioning." "There's a handful of these layouts, called flows, per stage in Gungeon." Rooms are then cast onto it: "There's a huge list of rooms – nearly 300 for the first stage, but it'll avoid picking the same room twice." Extras are rules of their own: "secret rooms usually spawn at dead ends, but have a 1/5 chance of being attached to any room."; "They have a 90% chance of appearing, and have no pre-requisites." | boristhebrave.com, "Dungeon Generation in Enter The Gungeon" |
| Dead Cells | Route first, with hand-made rooms: for each place in the plan the generator tries a room and "tests to see if it complies with the instructions given by the graph". | as above |
| Unexplored | Route first, by rewriting: start from a loop and apply find-and-replace rules. "Each one has many modules and about 5000 individual find-replace rules." The article's verdict: "it still represents a lot of design work that procedural generation does not shortcut." | boristhebrave.com, "Dungeon Generation in Unexplored" |
| Minecraft (villages, bastions) | Grow from openings. Each piece has openings, and each opening names the list it draws from: "The template pool is used to select the connecting structure piece." Entries are weighted ("How likely this element is to be chosen when using this pool. Value between 1 and 150 (inclusive)."), and there is a list to fall back on when "All the elements in this structure pool can not be successfully generated." | minecraft.wiki/w/Jigsaw_block; minecraft.fandom.com, "Custom world generation/template pool" |
| Slay the Spire | Rules between neighbours on a path, with a re-roll: an elite, a shop and a rest site may not follow one of their own kind; two ways out of one room must lead to different kinds; some kinds are fixed to certain rows; a pick that breaks a rule is rolled again (paraphrase of a player guide on kosgames.com). | kosgames.com guide |
| Wave function collapse (Bad North, Townscaper and others, (memory) for the games) | A solver fills a grid from rules about what may touch what. Its known weak points: "The key difficulty is WFC doesn't have any global structure to it"; a large map "starts to look very samey"; "nailing down the exact details you want for your game can be very hard." | boristhebrave.com, "Wave Function Collapse tips and tricks" |

General advice that fits (Darius Kazemi quoting Brian Reynolds): "start as simple as you can, test it to see if works, and if it doesn't, go ahead and complicate things from there." (gamedeveloper.com, "How to effectively use procedural generation in games")

## Four ways to build the map

| Way | Who | Good at | Costs | For us |
|---|---|---|---|---|
| **A. Pack the space, then cast rooms onto it by rules** | Isaac, Brogue, Cogmind, Spelunky | Any outline, every floor different, rules are plain data, cheap to add a room kind | Pacing is only as good as the rules; needs a check and a retry | **Recommended** |
| B. Draw the route first, then fit rooms to it | Gungeon, Dead Cells, Unexplored | Authored pacing: this fight, then this reward, then the boss | Someone draws the plans by hand (Gungeon's "handful" a stage, Unexplored's thousands of rules), and a second program has to fold the plan into space | Take one idea from it |
| C. Grow from openings | Minecraft | Each opening carries its own weighted list, so "what may connect to what" is built in | Grows outward with no promise about the whole; our floor must fill one cut-open building with a route to the gate | Take one idea from it |
| D. Hand the rules to a solver | Wave function collapse | Local "what may touch what" rules | Weak on whole-floor structure, samey, hard to steer, and when it fails it does not say why | No |

Why A for this game (my judgement, not from a source):

- Our floor is a cut-open building in which rooms share walls, floors and ceilings and everything hangs on gravity. Packing that tightly is the hard part, and the layout sketch already does it. Folding a drawn route (B) into such a packing is a second hard problem that A does not have.
- He asked that "each run feels new and unique" and for no fixed layout. B's strength is the opposite: a few authored shapes.
- He asked for something "easily modified, expanded, and balanced". In A a new room kind is one entry in a table; in B it may mean new plans, in D new adjacency rules for every existing kind.

What to take from the others: from B, **placements** (Gungeon's "injections"): a short list of lines such as "a sealed vault: 1 floor in 10, at a dead end at least 40 steps from the start", kept apart from the ordinary room weights. From C, a **fallback**: when nothing in a list is allowed, a named plain choice is used, so the generator never stalls on an awkward spot.

## What all of them share

1. **One weighted table, used for everything.** Entries with weights, a "nothing" entry, a condition on an entry, tables inside tables, a number of rolls.
2. **Weights for taste, hard rules for must and must not.** A weight makes something common or rare. A hard rule ("never beside", "only at a dead end", "not before level 3") removes the entry before the roll. The two are kept apart, so turning a weight never breaks a promise.
3. **Counts a floor.** At least, at most, once a floor, once a run.
4. **Things that must exist go first.** Boss room, then the guaranteed rooms, then the ones with odds, then everything else.
5. **Check, and make it again.** Isaac retries the whole floor. Nobody tries to write rules that cannot fail.
6. **Rooms are told apart by purpose and size, and contents fit the room.** Brogue and Cogmind both test a room's size before putting something in it.
7. **Weights people can read.** Cogmind writes them as words. Crawl uses 10 as the plain value.

## A system for this game

### The passes

One loop, five passes, each reading its own table. All of it runs from the floor's seed and replays exactly.

1. **Pack.** The seed draws a plan (long, deep, block, warren) from a weighted table, a building size, and packs boxes and solid rock on the grid. Already in the P1.8 brief.
2. **Join.** Every place two boxes could be joined is found, and openings are chosen: enough to reach every room, then a share of loops. Which sort of opening (doorway, stairs, hatch and ladder, ladder up a wall) follows from the two boxes' heights; where two sorts are possible a weighted table picks.
3. **Cast.** Every box gets a **room kind**. The kinds a floor must have go first, each on a spot that suits it; then every other box, walking out from the start, by weight and rules.
4. **Fill.** Every room is filled from its kind's slots, inside the floor's budgets.
5. **Check.** Every room reachable; a way to the gate that needs no tool; the gate far enough; every "at least" met; no blacklisted pair. A floor that fails is made again from the same seed's next try. The number of tries is capped and reported.

### The tables (all names are stand-ins)

**A room kind** says what it is, what box it fits, how common it is, how many a floor may hold, and where it may sit:

```
dining hall   size 4-6 wide, 2-3 high    weight uncommon   at most 1 a floor
armoury       size 2-3 wide, 2 high      weight rare       at most 1    where: 4 rooms or more from the start
vault         size 2-3 wide, 1-2 high    weight very rare  at most 1    where: a dead end, 5 rooms or more from the start
camp store    size 2-4 wide, 2 high      weight common     exactly 1    where: 3 to 9 rooms from the start
plain room    any size                   weight common     (the fallback: fits anywhere)
```

**A pair rule** is between two kinds joined by an opening. `never` is the blacklist. A number multiplies the weight: under 1 makes the pairing rare, over 1 makes it liked.

```
kitchen + dining hall    x6        pantry + kitchen       x6
bunk room + bunk room    x0.3      crawlspace + crawlspace x0.2
cells + dining hall      never     vault + entrance        never
```

**Weights are five words** with one number behind each, in one place: common 10, uncommon 4, rare 1.5, very rare 0.4, never 0. A table may still use a plain number where a word is too coarse.

**A slot** is a place in a room kind where something may be, with a table for what:

```
dining hall
  along the floor: 1 table for every 8 steps    each: a container, table "kitchen scraps"
  one sideboard: uncommon                       a container, table "household goods"
  hidden: a loose flagstone: rare               table "small valuables"
  enemies: appetite high                        table "hall dwellers"
```

**A contents table** is the Minecraft shape: rolls, weighted entries, a `nothing` entry, a condition on an entry (her level, the floor's depth, the room kind), and an entry may be another table.

```
kitchen scraps: 1 roll
  nothing          common
  supplies 1       common
  health draught   uncommon
  (table) cutlery  rare        when: floor level 2 or more
```

**A placement** is a single promise or extra, apart from the weights: "cleaver, pot and vest within 3 rooms of the start", "the pickaxe in the first half of the way to the gate", "a second camp store: 1 floor in 4".

**A budget** is a total for the floor: so many points of enemies and so many finds for every 100 steps of route, handed to rooms by their kind's appetite. An enemy kind costs points by its danger (Dead Cells counts a dangerous monster as several).

### What keeps it robust

- **The data is checked before a floor is made**: a name that does not exist, a kind that fits no box the packer makes, a required kind with nowhere to go, a table whose every entry is conditional. The builder's test run fails with the line at fault.
- **Hard rules are tests.** On 200 seeds: no blacklisted pair, every "at most" and "at least" held, every room reachable. A broken rule is a red test, not a surprise in play.
- **A census, `npm run floors`.** 200 floors, and for each room kind: on what share of floors, how many a floor (average, least, most); every pairing; every enemy kind and find; totals of enemies, experience on offer, containers and hidden things; how many floors were made again and which rule threw them away; how often the fallback was used. This is the balancing tool. It is a script in `tools/`, never part of the game.
- **A sheet of floors** from the running game with the room kinds named on it, for his eye.
- **To add a room kind**: one entry, its slots, its pair rules if any. No generator code. To make something rarer: one word.

### Counted on a sketch

`cast.mjs` beside the layout sketch (throwaway; `node cast.mjs 200`) casts 17 stand-in room kinds onto the floors `layout.mjs` packs, with the rules above. On 200 floors of about 23 rooms and 26 openings:

- **The rules held on packed floors.** No blacklisted pair in any result. 6 casts were thrown away and done again, and 1 floor had to be packed again. Every one of those was the same rule: no spot for the camp store. The fallback was never needed.
- **Pair weights did what they say.** Liked: pantry beside kitchen 69 times, guard post beside cells 67. Made rare: two bunk rooms 5 times, against 98 for bunk room beside store room with no rule.
- **The census showed at once what a guess at the weights got wrong**: the vault turned up on 2% of floors and the shrine on 12%, the dining hall on only 40%, and 7 of 23 rooms were plain rooms. These are the stand-in numbers' faults, and the point is that one printout shows them.
- What the sketch did not do: fill rooms, budgets, the tool-free route, rubble and sealed rooms.

## Scope and order (the planner's staging)

- **P1.8, the map**: pack, join, cast, the check and retry, the one table format with word weights, the room kind and pair tables, the census, and the sheet of floors. Rooms are filled with today's odds, moved out of the code into tables unchanged, so the stage can be compared with today's bots.
- **The stage after it, what is in a room**: slots by room kind, hidden things, contents tables by kind, budgets, placements. It needs his answers on what kinds of room there are and what belongs in each; those go to him as cards before it is briefed.
- Hand-made room patterns (Spelunky, Isaac, Dead Cells) are not proposed. In those games the room's shape is the challenge. Ours is a side view with things along a floor, and slots from a table cover it. A room kind can carry a fixed arrangement later, for a set piece.

## Two questions for him

1. **How the map is built**: pack the building and cast rooms by rules (recommended), draw the route first, or grow from openings.
2. **How much goes on a floor**: a budget for the whole floor (recommended), or odds rolled room by room as today.

## Assumed by the planner (he may correct)

- "Connecting" in his message means joined by an opening. Two blacklisted kinds may still share a wall with no way through it.
- Five weight words, with numbers allowed.
- A floor that breaks a rule is silently made again; the player never sees a rejected floor.
- The room kinds named here are examples to show the tables. Which kinds exist, and what is in them, is his to decide and has not been asked yet.
- The census and the sheet are how he and the planner judge balance; no in-game editor.

## Sources

Fetched 2026-12-12 unless marked.

- boristhebrave.com/2019/07/28/dungeon-generation-in-enter-the-gungeon
- boristhebrave.com/2020/09/12/dungeon-generation-in-binding-of-isaac
- bindingofisaacrebirth.wiki.gg/wiki/Level_Generation
- boristhebrave.com/?p=798 (Unexplored)
- boristhebrave.com/2020/02/08/wave-function-collapse-tips-and-tricks
- tinysubversions.com/spelunkyGen2 and tinysubversions.com/2009/09/spelunkys-procedural-space
- deepnight.net/tutorial/the-level-design-of-dead-cells-a-hybrid-approach
- github.com/crawl/crawl/blob/master/crawl-ref/docs/develop/levels/syntax.txt (the page was cut short; `SUBST`, `KMONS` and `KITEM` were not read)
- grok.dragonflybsd.org/xref/dports/games/brogue/BrogueCE-1.10.1/src/brogue/Rogue.h
- moddb.com/news/map-prefabs-in-depth (Cogmind)
- minecraft.wiki/w/Loot_table, minecraft.wiki/w/Jigsaw_block, minecraft.fandom.com/wiki/Custom_world_generation/template_pool
- gamedeveloper.com/design/how-to-effectively-use-procedural-generation-in-games
- A player guide to the Slay the Spire map on kosgames.com (its table was a picture; paraphrased)
- Read and found too thin to quote: two Brogue wiki pages, two Starbound modding pages, a Kotaku piece on Hades, the Hades wiki page on chambers, a Caves of Qud interview.

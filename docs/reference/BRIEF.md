# Project brief: LitRPG dungeon-broadcast management game

Written 8 December 2026 as a handoff from a research and brainstorming conversation. No working title yet. Nothing has been built, and no engine, platform, team size, art style, price or timeline has been chosen.

## The concept in one paragraph

A party-management game with idle progression that follows the LitRPG arc: start very small, gain strength and means, and grow in scale from one character to a party to a settlement. The setting is a televised dungeon in the spirit of Dungeon Crawler Carl (setting only, not its story, characters or terminology). You enter at the top floor with a group, explore zones drawn from a random pool, claim the floor to generate resources, find the exit, and descend. An audience watches, and playing dangerously or absurdly earns viewers, who pay out in loot you cannot get any other way.

## Decided

These came from the project owner and should be treated as fixed unless they say otherwise.

**Dungeon loop**
- Enter the dungeon at the top floor with a group.
- Each floor has random encounters and areas drawn from a pool.
- You take over the floor to generate resources, then find the exit to the next floor.
- Each floor provides resources to upgrade the group, the characters and yourself.

**Dispatch and viewers**
- The player picks a zone, sees its level range, and assigns a specific party to it.
- Sending an under-levelled party into a harder zone earns more viewers.
- Viewers grant loot boxes with a separate item pool: items that cannot be obtained in the dungeon at the player's current depth.
- Odd builds (a mage in plate, a warrior in underwear) earn extra viewers. The game leans into humour.

**Builds**
- Odd gear means less class synergy and therefore less power, or actively harms some skills.
- The best gear looks very odd.
- Classes and skills adapt to the build: a mage in a plate top and underwear gets a matching class or matching skills.
- Adaptation happens at level milestones and never restarts the build (reference: The Primal Hunter). Every set number of levels grants a new skill. Skills also upgrade in rarity through use and can transform as they do, for example Shoot Arrow (inferior) becoming Ice Arrow (common).
- The main character and named companions get the full adaptive system. Ordinary recruits follow build templates.

**Settlement**
- Pylons, city-leader professions, and assignments for exploring and settlement work are wanted. Details are not yet designed.

## Proposed, not yet confirmed

These were suggested during brainstorming. The owner built on some of them but did not explicitly approve them.

- **Handicap measured on party power, not level,** so a low-level party in top gear does not farm the viewer bonus.
- **Two viewer bonuses:** a small "spectacle" bonus for how a party looks, and a large "underdog" bonus for how underpowered it is.
- **Audience boredom:** repeating the same party, zone or handicap earns fewer viewers each time.
- **Sponsors:** each has tastes (explosions, stealth and so on) and posts requests such as "clear zone X with a party under level Y".
- **Conditional sponsor gear:** powerful items that only work under an odd requirement, so players end up in absurd outfits by optimising.
- **Compositional classes and skills:** names and effects assembled from tags (about four gear slots and six to eight tags), plus a few hand-written secret combinations.
- **Skill evolution choice:** the System offers the top two branches from the usage record and the player picks.
- **Evolution as broadcast event:** rarity upgrades and new class titles cause viewer spikes; first discoveries earn an achievement and a box.
- **Humour delivery:** achievement and item text in an announcer voice, a scrolling viewer chat that reacts to events, and equipment visible on characters.
- **Failure cost:** injuries and downtime for a wiped party, permanent death for recruits only.
- **One assignment board:** every character holds exactly one job (exploring, garrisoning a pylon, working a building, leading).
- **City leader:** gives settlement-wide bonuses only while at home. Professions use the same milestone and evolve-through-use rules as combat skills.
- **Travelling settlement:** the pylon core moves down with you and buildings return quickly from blueprints.
- **Asynchronous leaderboard:** players' parties compete for viewers without real-time netcode.
- **Rollout:** introduce one major system per floor, and prototype dispatch plus viewers first.

## Open questions

1. Do floors collapse when you descend (travelling settlement) or stay claimed as a growing chain?
2. How harsh is failure: a short setback, or losing characters?
3. How active is the player during a run: assign and watch, or make calls at key encounters?
4. Scope and schedule: a two-to-four-month build, or longer?
5. Engine, platform, team size, art style, price point, and solo versus any multiplayer.
6. An original name and setting vocabulary that keeps clear of Dungeon Crawler Carl.

## Constraints

- **Licensing.** Dungeon Crawler Carl is an actively licensed property. A televised death-game dungeon is a generic trope; its characters, announcer voice, terminology and signature images (including the hero fighting in his underwear as a centrepiece) are not available. The same applies to The Primal Hunter: skill rarity and evolution are genre conventions, but its specific names are not.
- **Scope.** Four major systems are on the table: dispatch, adaptive builds, viewers and settlement. The core has to be fun with the first two or three before the rest is built.
- **Art cost.** Visible equipment on characters is needed for the odd-build jokes to land.

## Market context

From a research pass on Steam trends dated 6 December 2026. Sales figures are third-party estimates, mostly GameDiscoverCo and HowToMarketAGame. Direct SteamDB data was not reached, so treat these as medium confidence.

- **Solo idle and incremental games are saturated:** 1,087 idle releases by late July 2026, releases up 150% year over year, hit counts flat. Do not position this as a pure idler.
- **PvE autobattler roguelites are a possible emerging niche** (Guildrun, Slotbound, Dungeonbound), with weak evidence so far.
- **Management genres have better odds:** 13.7% of colony sims and 10.5% of city builders reached 1,000 reviews, against 4.2% for Steam overall.
- **Two price poles work:** $5 to $10 games for an evening or two, and $13 to $27 sims or RPGs with 10 to 20 hours of play.
- **China matters:** Simplified Chinese was 21.9% of Steam users in November 2026, so plan localisation and regional pricing early.
- **Calendar:** the February 2027 Steam Next Fest was reported cancelled (confirm on Steamworks); the next is 14 to 21 June 2027. January to April 2027 is crowded with large releases.
- **Cloning:** cheap single-mechanic hooks are copied within weeks. Systems-heavy designs hold their lead longer.

## Comparable games

No game found plays the full LitRPG arc straight with deep systems. Each of these covers part of it. The list comes from quick searches and general knowledge; sales and reviews were not checked.

- **Explicitly LitRPG-branded:** IsekaIdle, System Ascension: Idle Core, and Erenshor (single-player simulated MMO).
- **Deep incrementals:** NGU Idle, Idling to Rule the Gods, Wizard and Minion Idle, Melvor Idle, IdleOn, Increlution, Idle Loops, Progress Knight, Your Chronicle.
- **Cultivation:** Tale of Immortal, Amazing Cultivation Simulator, Seeking Immortality.
- **Nobody-to-empire sandboxes:** Kenshi, Mount & Blade II, Elin, Starsector.
- **Unfolding scale:** A Dark Room, Universal Paperclips, Spore.

## Parked idea

An earlier concept was a junkyard company game where collected junk is unidentified until cleaned, with rarities. It was set aside. Its reveal hook overlaps with the loot boxes here.

## Suggested first steps

1. Resolve the open questions, starting with floor persistence, failure cost and schedule.
2. Write a one-page design for the dispatch and viewer loop alone.
3. Define the tag set for gear, classes and skills.
4. Build a prototype of dispatch plus viewers to test whether the risk dial is fun.
5. Do a teardown of the closest comparables (systems, price, reviews, sales) before committing to scope.

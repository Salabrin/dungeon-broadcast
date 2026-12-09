# Movement, perception and combat on a cut-open map: references

Gathered 2026-12-09 after Gilad's comment on board 14b (quoted in [DECISIONS](../DECISIONS.md)). Text in quotation marks was returned by a page fetched that day; everything marked (memory) is the planner's recollection and was not checked. It explains intent; it is not permission to build.

## How named games do it

| Game | Where a character is | How the player moves it | Seeing and hearing | Fights |
|---|---|---|---|---|
| This War of Mine | Anywhere along a floor of a cut-open building; stairs and ladders join floors (memory). | "players click around to move characters and on icons to assign tasks such as making food, building" | "Everything outside line of sight is enveloped in a fog". "Walking is silent but slow, while running comes at the risk of making noise, denoted by emanating circles of sound." "NPCs that hear the sounds or spot you in their line of sight will investigate," | Real time, where the two people stand; sneaking up from behind or from a hiding spot is rewarded (memory). "Your characters are fragile and ranged weapons difficult to come by". |
| Oxygen Not Included | A tile on one continuous grid (memory). | Not directly: the player places errands and duplicants find their own path; a Move To order exists (memory). | No stealth. | Almost none. "select the attack tool (press T) and drag a rectangle over the critter(s) you want to be attacked". "Only Pokeshell are hostile to the player." "other critters will ignore the dupes unless attacked." "you can attack across a 1 tile gap without being hurt in turn". |
| Fallout Shelter | A room. Where a dweller stands inside it "is a purely aesthetic animation and doesn't affect anything." | Drag a dweller to a room (memory). | None. | By room, automatic: "the damage of both your dwellers and the incident is added up and applied as a gradual damage over time effect". "When an incident spreads from a room, basically it does so to all of its neighbouring rooms." |
| Mark of the Ninja | Free position, side-on (memory). | Direct control (memory). | Sound drawn as circles that pass through walls, sight as cones that walls stop (memory). | Stealth kills from unseen; open fights are punished (memory). |

Sources fetched: PC Gamer review of This War of Mine (pcgamer.com/this-war-of-mine-review); the Combat page of the Oxygen Not Included wiki (oxygennotincluded.wiki.gg/wiki/Combat); The Fallout Shelter FAQ, section 6, Incidents (github.com/therabidsquirel/The-Fallout-Shelter-FAQ/wiki/Section-6:-Incidents).

## What it means here (planner's recommendation, not decided)

1. **Position.** Mara and every enemy stand on a step along a floor, in whole steps, about one figure wide. Whole steps keep the rules exact and replayable; on screen a tap snaps to the nearest step and nobody can tell. Doors, hatches and ladders join the floors.
2. **Orders.** Tap a thing: she walks to it and does it (this is already how P0.8 orders work; what is new is that the walk inside the room takes time). Tap the floor: she walks there. The second is direct steering, which DESIGN says the player never does, so it must be something she can later do by herself, like every other manual action.
3. **Perception.** Sight is a reach in steps along a line that walls, rubble and barricades stop. Noise is a circle in steps that passes through walls. P1.2's notice that fills and its chase carry over; its reach in rooms does not.
4. **Fights.** Still automatic, but they happen where the two meet: melee reaches the next step. Enemies that noticed her walk to her; a doorway lets one reach her at a time; striking one that has not seen her is free, as in P1.2; a retreat is walking away while they chase. Weapon reach and ranged weapons are a later stage.
5. **Order of work.** The redraw (equal rooms as one cut-open building) is view only and can go first. A place inside the room is the biggest rules change since P0, since walking time, stamina, scouting, sight, dead air, the bots and saves are all counted in rooms today, so it is a stage of its own. Watchers follow on range, then rooms of different sizes, then weapon reach.

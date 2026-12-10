# Doors that open, hold and break: what other games do, and a proposal

2026-12-10, planner. Asked by Gilad: "depending on enemy, some can some can't. Also, when chasing, enemies attack doors (those that can't open) to destroy them (so doors have HP). Do some research for how other games with similar systems handle this type of thing, hatches should have similar logic. This also applies to the player not only enemies".

Quotes are from pages fetched today. Anything marked (memory) is not checked.

## What other games do

| Game | Who opens a door | Who breaks one, and how strong it is | The player |
|---|---|---|---|
| RimWorld ([wiki](https://rimworldwiki.com/wiki/Door)) | "Doors can be opened by colonists, slaves, friendly mechanoids, revenants and prisoners during prison breaks." "Doors cannot be opened by raiders, manhunter animals". | "In general, humanoid and mechanoid raiders treat a closed door like a wall." "Most raiders will only try and break one if there are no other paths to their target." "Manhunter animals will only try and break doors if they see something go inside it." Hit points by material: wood 104, steel 160, granite 272, plasteel 448. | Doors can be held open or forbidden. Opening takes "a small amount of time, dependent on the material". |
| NetHack ([wiki](https://nethackwiki.com/wiki/Door)) | "Monsters can unlock locked doors if they are larger than tiny, have hands, and have a key." | "Giants can bust down doors." "Tunneling monsters can bore through doors." "Amoeboids and fog clouds can flow beneath locked doors." "Phasing monsters pass right through doors." | "A doorway may have no door, a broken door, an open door, or a closed door." A locked one is opened with a key or pick, or by "Kicking", which "creates noise", or by an axe or pick-axe. |
| Dwarf Fortress ([door](https://dwarffortresswiki.org/index.php/DF2014:Door), [building destroyer](https://dwarffortresswiki.org/Building_destroyer)) | "Most wild animals do not have [CANOPENDOORS], so they can't open doors at all". A locked door stops "(most) all creatures". | "thieves can pick the locks of locked doors, and building destroyers such as trolls will simply smash them down." "doors, hatch covers, and floodgates will be damaged until destroyed, not deconstructed". | Each door can be locked or made passable to pets. "Any item on the same tile as a door will cause the door to be propped open". |
| Cataclysm: Dark Days Ahead ([monster data](https://docs.cataclysmdda.org/JSON/MONSTERS.html)) | A per-kind setting: "Monster knows how to open doors", "Monster knows how to unlock doors". | A per-kind number: "Monster strength when bashing through an obstacle". | The player can smash or pry doors (memory). |
| Project Zomboid ([barricade](https://pzwiki.net/wiki/Barricade)) | Zombies do not open doors; they beat on them (memory). | "Barricading a door will add 10 health." Up to four planks. "a non barricaded door will fall in about 2 hours from a dozen Zombies", a well barricaded one lasts "almost a day and a half". "barricading a door will prevent anyone (NPCs/Players) from opening it". | Barricades come off with a hammer and give the planks back. |
| Stoneshard ([wiki](https://stoneshard.com/wiki/Lockpicking_%26_Trap_Mechanics)) | | | "You may choose to attack a locked object instead." "Destroying a door will simply open the path", while destroying a chest loses what was inside. Lockpicks can fail; a crowbar always works and wears out. |
| This War of Mine ([guide](https://www.gamepressure.com/thiswarofmine/good-picker-tactic-searching-through-location/z16d3d)) | | | "you should watch through the keyhole to see if there isn't anyone on the other side of the door." Noise "works both ways, so try not to make too much noise." |
| Oxygen Not Included ([wiki](https://oxygennotincluded.wiki.gg/wiki/Pneumatic_Door)) | Access is set per colonist. "Wild Critters cannot pass through doors." | Nothing breaks a door. | Doors are a routing tool, not a defence. |

What they agree on:

1. **Opening is a trait of the kind of creature**, not of the door: hands and wits open, beasts do not (RimWorld, Dwarf Fortress, NetHack, Cataclysm).
2. **A creature that cannot open a door treats it as a wall until it has a reason**, and then attacks it. The reason is always the chase: no other path to the target, or having seen the target go in (RimWorld).
3. **A door's strength is a number that boards add to** (Project Zomboid), and a broken door stays broken (NetHack, Dwarf Fortress).
4. **The player's loud way through a locked door always exists** beside the quiet one: kick or axe against key or pick (NetHack), attack against lockpick or crowbar (Stoneshard). The loud way costs noise or time.
5. A few kinds get past in their own way: under the door, or through it (NetHack). Flavour, not a system.

## What the game has today

Doorways are open arches. Groups walk through them on a timer. A barricade costs 1 crate of supplies and 8 seconds, comes down in 4, and holds a hunting group for 20 seconds while it is "clearly indicated" as under attack. Rats and bats patrol. Imps and hounds hunt within 2 rooms. Squatters, slimes, living armour, wardens and the gatekeeper stay where they are.

## Proposal

One model for doors and hatches.

1. **A door or hatch is open, shut or broken.** Every hatch and about half the doors start shut (his pick). A shut one hides the room behind it and stops walking: a tap beyond it walks Mara up to it (his board 19 comment).
2. **Mara at a shut one:** open, peep (the instant look with its two ways to fail), board up. At an open one: close, board up. A hatch is its own thing to hover and click, apart from its ladder (his note).
3. **Each kind of enemy either opens doors or does not.** Opens: squatter, living armour, imp, warden, gatekeeper. Does not: rat, bat, slime, hound. An enemy that opens a door leaves it open.
4. **An enemy that cannot open a door turns back at it, unless it is chasing her.** So rats and bats on patrol turn round at a shut door, and closing doors shapes where they go.
5. **A chasing enemy that cannot open a door attacks it.** Doors have strength: 10 points, and each attacker takes 1 point a second, so a hound is through in 10 seconds and the door is broken for good. A door under attack shows it as a barricade does today.
6. **Boards add strength and stop openers.** A barricade adds 20 points (today's 20 seconds) and nothing opens a boarded door: an imp has to break the boards, then opens the door; a hound has to break boards and door, 30 seconds.
7. **Mara can break one down too**, which matters once a door can be locked: by hand slowly, with a pickaxe or an axe quickly, and loudly either way, so hunters within earshot come. This keeps his rule that there is always a way forward that needs no tool.
8. Shown, not written: a door's damage is drawn in three steps of splintering, like a wall being knocked through. No numbers on the map.

Not proposed now: kinds that slip under a door (a slime) or through a keyhole (a bat). Easy to add to the table later.

## Scope, and one push back

Items 1 to 6 are one stage. Item 7 only earns its place with locked doors, and locked doors want keys, which he marked "For later". Recommended: Mara's breaking, locked doors and keys together as the stage after, so this one stays small enough to play in a day.

## Numbers, all the planner's

Door 10 points; barricade 20 more; 1 point a second for each attacker; opening and closing take no time once she stands at the door; an enemy opening a door loses no time. For the later stage: breaking a door by hand 12 seconds and 12 stamina, with a pickaxe or axe 4 seconds, heard 3 rooms away like digging.

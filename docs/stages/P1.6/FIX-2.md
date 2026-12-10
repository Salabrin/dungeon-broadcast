# P1.6 fix round 2: Gilad's play notes

For the builder of P1.6, on the same branch (`stage/p1.6-doors-and-hatches`), after `2d2dbed`. Source: his seven [play notes](PLAY-1.md), each reproduced by the planner on that build. The notes are his; how each is read, and every rule and number below, is the planner's unless marked (his).

## 1. Equipment on the floor never piles (his)

Two Rusty cleavers on one step are drawn as one piece with a "2", named "Rusty cleaver · 2 items in pile". Every piece of equipment lying on the floor is its own thing: its own picture, hover and click. Only what stacks in the pack (draughts) may pile with a count. Pieces that share a step sit side by side or in rows so that each can be hovered and clicked, as different kinds on one step do today.

## 2. The search ring is per container (his)

Today one ring fills over the whole search and sits on Mara's chest. The ring fills once for each container, over the container she is opening, and starts empty at the next. A search with no containers keeps one ring. Display only: `searchTime` and its even split stay. Place the ring clear of her figure.

## 3. A shut door reads as shut (his)

On seed 7: open the first door and walk into the second room. The shut door on the right of that room has a wedge of light lying past it, onto the wall of a room she has never seen, as an open door has. No light passes a shut door or hatch. Find the cause (it looks like a light drawing left over from the first door); do not cover it.

Then make the shut leaf unmistakable at both zooms: it fills the whole arch, is darker than the lit room, and carries a plain mark of being shut (bands or a bar), so that an open and a shut door side by side cannot be confused at 0.62.

## 4. Making camp asks first, and can be stopped (his: "a double confirmation", "a cancel button"; the form is the planner's pick and is on a card with him)

Today one tap on a camp spot walks her there and spends 2 crates and 10 stamina as the work starts; walking away loses both.

- A tap on a camp spot walks her to it and shows two round buttons at the spot, as a door shows its choices: make camp, and not now. The name of the first, on hover or long press, says what it costs ("Make camp · 2 crates"). Nothing is spent until she chooses it. Any tap elsewhere is "not now".
- While the camp goes up, the spot shows one button: stop. Stopping, walking off, or an enemy arriving before it is done gives the 2 crates back. The stamina is not given back. This is a rule change in `src/sim`.
- Resting at a finished camp is unchanged: one tap on the tent.

If the card comes back with another pick, a correction follows for this item only.

## 5. The exhausted figure holds together (his)

At 0 stamina the head sits off the neck, the body leans away from the legs, and the arm and staff hang apart from the body. Draw the tired pose so that every part stays joined: standing, walking, on a ladder, working and fighting. The stoop may stay, as one figure.

## 6. Hatches: nothing past a shut one, and an open one looks open (his, in the planner's reading)

- A shut hatch shows a stub of shaft and ladder past its lid: a dark notch above the ceiling, rungs and side lines below the floor. Past a shut lid nothing is drawn. The lid sits in the line of her room's ceiling or floor.
- An open hatch's lid leans part of the way and can be taken for shut. Open reads as open at a glance at both zooms: the lid swung right back, the opening dark and clear.
- Through an open hatch she sees the room's shape and not who is in it, as today.

## 7. The "Next gift" bar leaves the map (his)

The bar under the viewer chip is not shown. The surge bar appears and leaves as it does today. No rule, threshold or crate changes; the hype train itself is a later stage.

## Checks

- `npm test`, with tests for item 4 (nothing spent before the choice; crates back on stop, on walking off and on an enemy arriving; stamina kept spent) and for anything else that touches `src/sim`.
- `npm run bot 30` before (`2d2dbed`) and after, every line, as a new section of [BOT.md](BOT.md). Expect no line to move; explain any that does.
- `npm run build`, then `npm run shot` on the default renderer and once in software rendering: all suites, plus new pictures by real clicks for every item. For 3: an open and a shut door in one frame at both zooms, with a seen and an unseen room beyond, and the seed 7 case. For 5: the tired figure in each of the five poses at 1.55. For 6: a shut hatch above and below with unseen rooms beyond, and an open one. For 1: two like pieces and two like draughts on one step.
- Add a short "Fix round 2" part to Built, Results and Known wrong in [NOTE.md](NOTE.md).

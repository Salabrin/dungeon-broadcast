# P0.8: Act on the thing

Fun question: when every action is taken on the thing itself, with no side panel of buttons, does the floor feel like a place Mara works in, and can the player still weigh time and stamina before committing, or do the costs get lost?

Builder: Codex. Branch: `stage/p0.8-actions`, cut from `main` if P0.7 is accepted and merged by then, otherwise from `stage/p0.7-sight`. Source: Gilad picked option A on board 6 of the mock canvas on 2026-12-08 ("A. Icons on the things themselves"); the mock is [Actions.dc.html](../../reference/mocks/map-readability/Actions.dc.html), the references are in the [research note](../../reference/RESEARCH-2026-12-08-map-readability.md). The mock is a direction, not a specification: this brief is. Details chosen by the planner are in [DECISIONS](../../DECISIONS.md) under "Assumed".

**This stage changes no rule.** Every order, cost, refusal and outcome stays as it is in `src/sim`. Only where the player gives the order changes.

## Scope

**1. Action icons on things.** In the room Mara stands in, everything she can act on carries a round icon where it stands:
- the containers still closed: one search icon over them (it opens them one by one, as today; the same icon retries a draught);
- every side of her room with something to do: rubble (clear), a cracked or solid wall (knock through), an open door or ladder (barricade), a barricade (remove). These are the edge marks of P0.5: the mark becomes the button, one style everywhere;
- a clear patch of floor: make camp, when the room allows a camp.

**2. Icons on a selected room.** Clicking any other known room selects it, as today, and puts its icons on it: go there, and scout when scouting is possible. Nothing is ordered by the selecting click. Clicking empty map clears the selection.

**3. Cost where the eye is.** The time sits under each icon. Hover or keyboard focus opens a small card beside it with the full cost in the words used today: time, stamina, tool uses, supplies, the trip for a go order, the risk for a scout, the odds for a search, and the danger line when a route passes known enemies. A thing with two ways of doing it (rubble by hand or with the pickaxe) lists both on the card.

**4. One click does it.** A click on an icon issues the order. Where two ways are both possible, the click opens the two as small icons beside the thing and the player picks one; the game never spends a tool use without being told to.

**5. States, by shape and not only colour.**
- Can do: solid ring.
- Possible only the slow way because a tool is missing: dashed amber ring; the card names the tool.
- Refused (too tired, no supplies, fight first): dimmed, not clickable; the card gives the reason in today's refusal words.
- Running: the icon becomes a progress ring. If a new order can interrupt that job today, the ring has an × that does exactly that; if not, no ×.

**6. Touch and keyboard.** On a touch screen the first tap opens the card with a button to confirm, the second does it. Icons are at least 40 px touch targets. With a keyboard, Tab walks the icons of the current room in reading order, Enter does the focused one, and 1 to 9 do them directly; each icon shows its number once any key has been used.

**7. The room section of the side panel is removed.** No room title, text rows, buttons or edge chips. Mara's own figures and the log stay. A room's name appears on hover and in the log only. Every fact the panel showed has a home in items 3 and 5 or is already drawn in the room since P0.6; list any that ends up with no home under "Known wrong".

## Out of scope

An order list or queue, a toolbar of tools (option C). Any new action, cost, rule or number. The pack and equipment screens. Art beyond simple line icons that will survive a change of graphics. Bigger rooms. The audience.

## Checks

- A plain function in `src/ui` (no browser) returns the action points for a state: thing, order, costs, state from item 5, card lines. Tests: Mara's room with a half-done search, rubble west, an open door east and a wall below gives exactly those points; no pickaxe turns the wall's point into "refused" and the rubble's into "slow way"; a point's order passes `check` exactly when its state is "can do" or "slow way"; a selected distant room gives go and scout only; a fight gives no points but retreat.
- `npm test` all green; replay still exact. `npm run bot 30`: every summary line identical to the base branch, since no rule changed. Say so plainly if any differs.
- `npm run shot`, read the PNGs: the moment in the mock; a hover card open on rubble with both ways listed; the two-way choice open; a running search ring; a refused camp; a selected distant room with go and scout; a barricade under attack with its warning; a phone-width view with a card open after one tap; the same room driven by keyboard with numbers showing. The side panel without its room section. Zero console errors, clock 1.00×.
- A full floor played by clicks alone in a capture script, start to gatekeeper, with no order given from a panel.

## Deliver

Push the branch, fill in the section below, report. Do not merge, and do not edit STATUS or DECISIONS; list anything you had to choose under "Assumed by the builder", and which running jobs got an ×. The planner reviews, republishes and tells Gilad what to try.

---

## Built

Not built yet.

Verdict: not played yet.

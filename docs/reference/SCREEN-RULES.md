# The player's screen: where things go

2026-12-28. The rules a new readout or control is placed by, so the screen does not fill up again. They follow from Gilad's picks of that day ([DECISIONS](../DECISIONS.md)): the four pillars, "Pause only", "One switch, one strip" and the layout "A · Corners". Background: [the plan](PLAN-2026-12-28-player-screen.md), [the references](RESEARCH-2026-12-28-ui-references.md), [the mock](mocks/player-screen-layouts/index.html) (live: https://claude.ai/artifact/BiCgKyMJrLMR8P8Ufpjy3h). The mock shows the layout; its rules of play are fake.

## The pillars (his)

1. The map is the show.
2. Quiet at rest, loud when it matters.
3. He can always tell what she is doing and why.
4. Everything has one home, and the home says what it is about.

## The layout: Corners

The scene fills the window. Small groups float over it, and nothing is docked to an edge.

| Place | Holds | Never holds |
|---|---|---|
| Top left | The floor: number, name, rooms cleared. Under it the session group: Pause, camera (follow; later zoom), Menu | Actions about Mara or a room |
| Top right | The audience: the viewer chip. Under it, alerts | Anything permanent besides the chip |
| Bottom right | Mara's card: portrait (opens the pack), name, level, power, what she is doing with Stop beside it, health, stamina and experience bars, supplies, the tool she holds, Pack, Sheet | Things about the floor or the session |
| On the place | Every action about a room, door, wall or thing, as choices where it is pressed | Costs or timers at rest |
| Windows | The pack, her sheet, the menu (clock, history, notes about saving), a gift, the floor's end | |
| Bottom edge, only when switched on | The strip: testing aids, then dev tools | Anything a player needs |

## Placing a new thing

1. **Whose is it?** A place: it is a choice on the place. Mara: her card, or her sheet if it changes a few times a floor or less. The audience: the chip or its window. The floor or the session: top left or the menu. Testing or dev: the strip.
2. **How often does it change, and does it need him?** Changes every second or decides a risk: always on. Needs him now: an alert, gone when dealt with. Otherwise one click away.
3. **Information or action?** They are kept apart. A readout is not a button unless pressing it acts on exactly that thing (her tool aims it; her portrait opens her pack).
4. **Could she do it herself later?** Then its switch for "do this for me" will sit beside the manual control, so leave room there.
5. **Nothing gets a new always-on place without the director.** If a thing fits none of the homes, that is a design question for him, not a spare corner.

## Loudness

- At rest: no text on the map, no numbers on bars (hover shows them), one line of words about her.
- Her line reads as the action, then her state if something is wrong: "Searching a crate · 4 s", then "Tired".
- An alert is words, with at most one button. Urgent ones (she is caught, knocked out, something off camera) are red and stay until dismissed; the rest fade.
- The strip is visibly not the game: one colour, labelled TESTING and DEV.

## Stages

1. [UI.1](../stages/UI.1/NOTE.md): the frame. Corners with today's content, the strip, simple alerts, history in the menu.
2. UI.2: alerts that take him there ("Show me"), ranked; the summary on coming back.
3. UI.3: the player's camera (zoom, a far view that keeps the fog). Waits for the room and floor scale from the space work.
4. UI.4: the phone and touch pass.

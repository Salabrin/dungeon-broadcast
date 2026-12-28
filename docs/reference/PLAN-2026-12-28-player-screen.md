# The player's screen: pillars, moments and what goes where

2026-12-28, for Gilad. Steps 1 to 3 of [the process he approved](RESEARCH-2026-12-28-ui-process.md) ("Run it as proposed"). Everything here is a proposal until he rules; three choices are his and were sent as cards. This document decides **what** is on the screen and how loud it is. It does not decide **where** anything sits: that is step 5, the grey layouts.

Taken from main at 0595752. The raw list of what exists is in the project's files (planning/player-screen/inventory-raw.md).

## 1. Pillars

**Adopted by Gilad on 2026-12-28 ("Adopt all four").**

Four sentences that every later choice is tested against. The first three come from what he has already said; the fourth is the one the top bar was missing.

1. **The map is the show.** She is what he came to watch. The frame around the map shrinks before the map does, and nothing covers her unless he asked for it.
2. **Quiet at rest, loud when it matters.** Nothing sits on a thing at rest; names on hover; words in panels (his rule of 2026-12-08). The other half: what needs him now is never missed, even when it happens off camera.
3. **He can always tell what she is doing and why.** In a game that plays itself, "what is happening and what caused it" is the main readout, ahead of any number.
4. **Everything has one home, and the home says what it is about.** An action about a place is given on the place. An action about Mara is given on Mara. An action about the session (pause, save, a new floor) lives apart from both. A manual action sits where its automation will later sit, so delegating it is a switch beside it and never a new button somewhere else.

Three layers follow from pillar 4: the **player's** screen, **testing aids** (kept while the game is a prototype), and **dev tools**. A control belongs to exactly one layer, and a layer that is switched off leaves no trace.

## 2. Moments

What he is doing at the screen, what he must know and what he can do. "Later" marks what is wanted but not built, so the layout leaves room for it.

| Moment | He must know | He can do | How often | Urgent |
|---|---|---|---|---|
| Watching her work | What she is doing and how long is left; health and stamina; viewers | Nothing, or stop her | Most of the time | No |
| Choosing where next | What each reachable room and door is, as far as scouted; what it will cost her | Go, scout, search, a choice at a door or wall | Every minute or so | No |
| A fight | Who is winning; whether to pull out | Retreat | Several a floor | Yes |
| She is tired or hurt | That she is slowing; supplies against the cost of a camp | Rest, camp | A few a floor | Soon |
| The pack | What she wears and carries; what a change would do | Wear, move, drink, merge, drop | A few a floor | No |
| A gift arrives | That it came, why, what is in it | Open it, place it | 1 to 4 a floor | No |
| Something off camera | That it happened and where (a breach, a hunter at a barricade) | Jump there | Rare | Yes |
| Knocked out | That she is down, what it cost | Wait | Rare | No |
| The floor ends | How it went; what the audience made of it | Go on | Once a floor | No |
| Coming back after being away | What happened meanwhile; what waits for him | Read, then choose | Once a sitting | No |
| Later: delegating | What she will do by herself, and when she will ask | Set a standing order | Rising over the game | No |
| Later: several parties | Which party needs him | Switch party | Later | Yes |

Two moments have no place on today's screen: **something off camera** (the breach notice exists, but nothing takes him there) and **coming back** (the log keeps seven lines).

## 3. What goes where

Tiers: **Always** (on screen at rest), **In its moment** (appears when it applies, gone after), **One click** (in a panel, window or menu), **Testing** (testing layer), **Dev** (dev layer), **Gone**.

### Readouts

| Readout | Today | Proposed tier | Why |
|---|---|---|---|
| What she is doing now, with time left | Small grey line under her name | **Always, and the most prominent line about her** | Pillar 3 |
| Health, stamina | Bars with numbers, side panel | Always (bars; numbers on hover) | Watched every second |
| Level and title | Side panel | Always | Compared with the plates on enemies |
| Experience | Bar with numbers | Always, thin | Slow, but it is the growth he plays for |
| Power | Side panel | Always, one number | Decides whether a room is a risk |
| Attack, armour, sight | Side panel | One click (her sheet) | Change only with gear or a level |
| Supplies | "Carried" list | Always | Gates camp and barricades |
| Tools and uses left | "Carried" list | Always while she holds one | It is also the button that aims it |
| Scouting skill, searching skill, intuition | "Carried" list | One click (her sheet) | Change a few times a floor; they are not carried |
| Tired badge | By her name | In its moment | Already right |
| Viewer count and trend | Chip over the map | Always | The broadcast is the game's idea |
| Viewer history | Opens from the chip | One click | Already right |
| Floor number and name | Top bar, largest text on screen | Always, small | Changes once a floor |
| Rooms cleared | Top bar | Always, small, beside the floor's name | The floor's progress |
| Time on the floor | Top bar | One click, and on the end screen | A running clock on a thing at rest; nothing depends on it |
| Events that need him (caught, breach, knocked out, gift) | Lines in the log | In its moment, as an alert that can take him there | Pillar 2; the moment "off camera" |
| The rest of the log | Seven lines under the map | One line always, the history one click | Pillar 1: it holds a seventh of the height for chatter |
| Build stamp | Footer | Always, tiny (reviews need it) | [AGENTS](../../AGENTS.md) |
| Floor seed | Footer | Testing | Only used to reproduce a floor |
| "Progress is kept in this browser only" | Footer | One click (menu) | Read once |
| Names and hover lines on the map | Hover | Stays | His rule |

### Actions

| Action | Today | Proposed tier and home | Why |
|---|---|---|---|
| Go, scout, search, door and wall choices, rest | On the map | Stays on the place | Pillar 4 |
| Camp | Top bar, then a question over the map | **On the place**: one of the choices of the room she is in; key C stays | It is about a room, and the choice set already exists there |
| Stop what she is doing | Only as "Stop" on the camp button | In its moment, beside "what she is doing now" | The line that says what she does is where to stop it |
| Retreat | By pressing a cleared room during a fight | Stays on the place | It is a choice of where to go |
| Pickaxe aim | Top bar | **On Mara**: pressing the tool she holds aims it; key P stays | It is her tool; the readout and the button become one |
| Pack | Top bar | Always, on Mara; key I stays | Her portrait and gear are the door to the pack |
| Find Mara | Top bar | Always, in a small camera group | See assumptions |
| Pan by dragging | Map | Stays | |
| Open a gift | Over the map | In its moment | Already right |
| Pause | Top bar | Always, for the player (his pick "Pause only", 2026-12-28) | He ruled |
| 1×, 2×, 4× | Top bar | Testing (his pick "Pause only") | He ruled |
| New floor | Top bar and the end screen | Testing on the bar; stays on the end screen for the player | Recorded as a testing aid |
| Dev (workbench) | Top bar | Dev | |
| Fog, Free camera, Whole floor | Top bar | Dev | Whole floor may get a player's version, see assumptions |

**What this does to the top bar:** of its sixteen parts, two stay as small readouts (floor, rooms cleared), four move onto Mara or the place (Pack, Pickaxe, Camp, Find Mara), one goes behind a click (time), and nine leave the player's screen for the testing and dev layers (Pause and the three speeds, New floor, Dev, Fog, Free camera, Whole floor), fewer if he keeps Pause or the speeds. Whether a "top bar" remains at all is a layout question for step 5.

## His three choices (answered 2026-12-28: "Adopt all four", "Pause only", "One switch, one strip")

1. Whether these four pillars are the pillars.
2. Whether the real game has Pause and speed buttons. Recommended: Pause for the player, speeds as a testing aid. Colony games give the player pause and three speeds (Oxygen Not Included, RimWorld: from memory, to be checked with pictures in step 4), but there time is the player's tool for building. Here his rule is that crossing a floor "should take time", and idle games usually sell speed as a reward. A speed the player can press freely gives that away.
3. How testing aids and dev tools are shown. Recommended: one switch (the backquote key and a small mark in a corner of dev builds) that shows or hides a separate strip holding both layers; switched off, the screen is exactly what a player gets.

## Assumed, loudly

- **Camp moves from the bar to the room's choices.** It changes how a thing he uses is reached. It is in the table as a proposal and he will try it in the mock before any brief.
- **The player gets camera controls of his own** once floors are much bigger: follow her, zoom, and a far view that keeps the fog. Fog off and the free camera stay dev. Board 18 (the far view) is still his open pick and is not decided here.
- **A character sheet exists**: one click from Mara, holding attack, armour, sight and the three skills. Whether it is a tab of the pack window or its own panel is step 5.
- **Alerts are new**: a short-lived notice for the four events that need him, which can move the camera. How loud is tested in the mock against pillar 2.
- **Nothing here needs a change to the rules of the game.** Every action in the table already exists as an order.
- Later features (standing orders, parties, an audience panel) get room reserved in the layouts, not designs.

## Not done

- Step 4, named games with real pictures, comes next and may move rows in the table.
- No layout, no mock, no stage brief yet.

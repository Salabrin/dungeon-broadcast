# P0.7: Sight lines

Fun question: when Mara sees only down straight runs of open doors and ladders, and never knows who is in a room until she scouts it or walks in, does choosing where to look and what to scout feel like exploring, or does every door become a coin flip?

Builder: Codex. Branch: `stage/p0.7-sight`, cut from `main`, which holds the accepted P0.6. Source: Gilad's notes of 2026-12-08 after playing P0.6, quoted under each item and recorded in [DECISIONS](../../DECISIONS.md). Small rules and numbers are the planner's, listed there under "Assumed". The room-actions interface is being redesigned separately; do not rework the room panel in this stage.

## Scope

**1. Fog is pierced only along a straight line.** *"You can only pierce the fog of war for rooms that have a direct line of sight from your room (connected in a straight series of openings, not bends)."*
- A sight line runs from Mara's room along her row through doors, and along her column through ladders, one opening after another, for as many rooms as her Perception. It never turns a corner.
- It stops at anything that is not open: a wall, rubble, a barricade, an unfound passage, a cracked wall.
- A room on a sight line is in sight: it shows what it is (its family look), its containers and their state, loot on its floor and its marks, whether or not she has ever entered it. This also fixes the blank dark box for rooms seen but not entered (P0.6 review).
- A room that was in sight and no longer is stays remembered and dimmed, as today. Rooms never in sight stay dark.
- Hearing, hunches, route finding and the reach of hunters are unchanged.

**2. Enemies are not seen before they are scouted.** *"Why do I see that there's an enemy in the next room before I scouted? That shouldn't be a thing."*
- Being in sight never shows who is in a room: no figures, no plates, no hint that it is occupied. Enemies become known by scouting the room, by entering it, or by a group walking into the room Mara stands in.
- Movement within hearing still shows as the brief ripple and nothing more.
- A scouted room keeps its figures and plates, dimmed when out of sight, as today. If a scouted group is seen to leave, the memory goes with it.
- Route warnings and the automated players use only what Mara knows by these rules.

**3. Entering a room scouts it.** *"When you enter a room the game should attempt to auto-scout the enemies."*
- On entering a room with enemies she has not scouted, Mara reads them at once by the P0.6 reading rule, as if she had scouted the room: Perception plus scouting skill against each creature's number. So some may still show "?".
- This attempt cannot be noticed, since she is already seen, and it does not train the scouting skill. Walking in blind keeps whatever it costs today.
- The enemy tooltip never tells her to scout a room she is standing in. For an enemy she cannot read it says it is too hard to read.

**4. Gear sockets at a usable size.** *"The inventory slots should be bigger and the size of the equipment you're dragging to the slot should fit in scale."*
- Sockets are drawn at least twice their P0.6 size, with the figure and panel resized to hold them. Empty sockets are clearly visible against the body.
- A dragged item is always drawn at the scale of what is under it: pack scale over the pack, socket scale over the figure. Over a socket it can enter, it lines up with that socket's cells, so the player sees that it fits before letting go.
- On a phone the equipment panel may scroll, but sockets do not shrink below a comfortable touch size.

**5. Loot does not cover things** (P0.6 review). Items on a room's floor are laid out so they do not sit on Mara, on enemies or on containers; when there is no free floor they stack with a count.

## Out of scope

The room-actions interface and the edge buttons in the room panel. Changing the reading rule or its numbers. Changing scouting's cost or risk. Variation between rooms of one family. Bigger rooms. The audience.

## Checks

- Rules tests: a room three doors along a straight run is in sight at Perception 3 and not at 2; a room round a corner is never in sight; a sight line stops at rubble, a barricade, a wall and an unfound passage, and resumes when the way is opened; a room in sight exposes its look, containers and loot and nothing about occupants; an unscouted group next door is unknown and its movement within hearing still ripples; entering reads enemies by the reading rule with no notice roll and no skill gain; route warnings never use unseen enemies; replay is exact.
- `npm run bot 30` before and after for the careful players. They will know less, so expect more scouting or more blind entries: report minutes, knock-outs, rooms cleared, rooms scouted and blind entries, and say plainly if the careful player stops finishing every floor.
- `npm run shot`: Mara at a junction with a long straight run in sight and a side branch dark; the same with rubble cutting the run short; a never-entered room in sight showing its family look and containers; an occupied unscouted room in sight showing no enemies; the moment of entering unscouted, with plates and the tooltip; the pack with the larger sockets, an item held over the pack and the same item held over its socket; a crowded floor with loot clear of Mara and the containers. Read the PNGs. Zero console errors, clock 1.00×.
- A P0.6 save is refused cleanly.

## Deliver

Push the branch, fill in the section below, report. Do not merge, and do not edit STATUS or DECISIONS; list any rule you had to choose under "Assumed by the builder" in the Built section. The planner reviews, republishes and tells Gilad what to try.

---

## Built

Game commit `616497f` on `stage/p0.7-sight`, from `a655606` on main. The tested footer reads `Prototype build 616497f (2026-12-08 21:09 UTC)`.

Mara sees the family art, containers, loose items and marks down each open run. A bend or a blocked opening ends that view. Occupants first appear on a successful scout or an encounter. A blind entry reads the group in time for the first frame of the fight. Pack and body drags use the destination's cell size. Crowded rooms keep overflow loot in a counted pile.

**Checks**

- 76/76 rule tests across eight files, including straight range at Perception 2 and 3, the dark corner and each obstruction, reopening a hidden passage, equal player information in occupied and empty rooms, audible movement, reading on entry and walk-in, route danger and exact replay. The older P0.6 neighbour, hearing and noticed-scout assertions were updated for the new rules. Scout cost, first strike on notice, lack of training and retreat remain covered.
- Production TypeScript and Vite build passed. Documentation size and link checks passed. The browser rejected a real format-7 save with 22 seconds played and one room cleared. It wrote a fresh format-8 floor with 32 rooms at time zero.
- `npm run shot` on the production build produced 63 PNGs in `artifacts/shots/p07-2026-12-08T21-10-06-599Z/` (local, ignored by Git). Clock 1.00×, zero page or console errors. The controlled junction pair shows all three doors to the tank room, then rubble hiding the last two rooms. The occupied holding room shows containers and a loose helm. Blind entry reveals the warden, its “?” plate and “Too hard to read” tooltip.
- I inspected the pack and socket previews of the same cleaver and the counted pile of eight beside Mara, the warden and five opened containers. Browser checks compared the preview and equipped cells for both the cleaver and a four-cell-tall halberd. A touch drag on a 390-pixel emulated phone scrolled from the pack to the head socket and equipped a helm. Physical phone feel and the exploration fun question await Gilad's playtest.

**30-seed bots before P0.7**

```text
hands: 30/30 finished | minutes 10.3 | knockouts 0.1 | cleared 25.9/31.0 | scouted 23.8 | blind 0.8 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
tool: 30/30 finished | minutes 13.2 | knockouts 0.1 | cleared 28.0/31.0 | scouted 26.1 | blind 0.8 | hand 0.0 | pick 0.9 | knock-throughs 1.0 | barricades 0.0
rush: 5/30 finished | minutes 209.1 | knockouts 209.5 | cleared 19.3/31.0 | scouted 0.0 | blind 13.0 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
```

**30-seed bots after P0.7**

```text
hands: 30/30 finished | minutes 10.4 | knockouts 0.2 | cleared 26.0/31.0 | scouted 23.8 | blind 0.9 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
tool: 30/30 finished | minutes 13.0 | knockouts 0.2 | cleared 27.7/31.0 | scouted 25.5 | blind 0.8 | hand 0.0 | pick 0.7 | knock-throughs 1.3 | barricades 0.0
rush: 5/30 finished | minutes 209.1 | knockouts 209.5 | cleared 19.3/31.0 | scouted 0.0 | blind 13.0 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
```

Both careful players still finish 30/30. Hands went from 0.8 to 0.9 blind entries per floor. The tool player stayed at 0.8 and completed 0.6 fewer scouts per floor. Both averaged 0.2 knock-outs, up from 0.1. These are per-seed means. “Scouted” counts completed scouting orders, including repeat scouts. Forced entry after a notice and automatic contact reads do not increment that counter.

**Known limitations**

The hearing ripple is still brief. Rooms in the same family still use identical stand-in art. One auxiliary capture, `10-floor-card.png`, caught the floor after the hover card disappeared. `11a-equipment-card.png` shows a floor-item card. The room-actions redesign and planner publication are pending. The public play link still serves P0.6.

### Assumed by the builder

- Recognition follows a group. An unfamiliar group entering a previously scouted room stays unidentified until scouted or met. An observed departure clears the old position. Outside sight, the last observed position stays in memory. A known group moving in sight has figures; an unidentified moving group can ripple even on visible terrain. A group arriving at Mara uses the existing encounter cue. A patrol turning against a barrier is named in the log only if identified and visible. A barricade under attack keeps its existing alarm.
- Record a blind entry before reading its occupants. A scout who is spotted and pulled inside also reads the enemies on contact and takes the existing first strike. Neither entry nor walk-in earns scout training. The careful tool player estimates detour length through discovered rooms; an undiscovered detour gives it no known route around the blockage.
- Equipment uses 44 CSS pixels per cell on desktop and phone. A legal wear preview uses the held orientation and the equipped item keeps that turn. The equipment panel scrolls for large footprints. Dragging near the top or bottom of the phone panel scrolls it under the held item.
- Loose loot takes 24-unit floor spaces from right to left, with clearance for actors, props and edge markers. Overflow joins the last free space. If all spaces are occupied, one smaller stack sits on the front lip. Its count sums item quantities. A map click collects the represented item first; the pack's floor strip still offers individual items.

Verdict: accepted by Gilad on 2026-12-09, after playing it with its fix round and with P0.8 on top ("You can merge both to main").

### Fix round 1

Game commit `aa771d2`. The running build displayed `Prototype build aa771d2 (2026-12-08 21:46 UTC)`.

**Checks.** All 79 tests passed across eight files, including exact replay, both reveal paths, room memory after losing sight, and careful bots choosing between rooms with hidden contents. The production build and document checks passed. Loading a pre-fix P0.7 save started a fresh version 9 floor at time zero with zero rooms cleared.

**Browser evidence.** Inspected the 66 PNGs in `artifacts/shots/p07-fix1-2026-12-08T21-46-50-377Z/`. The browser reported zero console errors and a 1.00× clock. Compare `sight-junction-open.png` with `sight-junction-scouted.png`. The holding room starts as grey bars and openings. After Mara scouts, the same room shows two containers, floor loot and a warden. In `sight-remembered-beside-seen-only.png` its dim colour and contents remain visible beside a grey room. In `sight-unentered-occupied.png` the warden is hidden. In `sight-seen-only-hover-panel.png` the hover and selection panel identify only the room family.

**30-seed bots before the fix**

```text
hands: 30/30 finished | minutes 10.4 | knockouts 0.2 | cleared 26.0/31.0 | scouted 23.8 | blind 0.9 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
tool: 30/30 finished | minutes 13.0 | knockouts 0.2 | cleared 27.7/31.0 | scouted 25.5 | blind 0.8 | hand 0.0 | pick 0.7 | knock-throughs 1.3 | barricades 0.0
rush: 5/30 finished | minutes 209.1 | knockouts 209.5 | cleared 19.3/31.0 | scouted 0.0 | blind 13.0 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
```

**30-seed bots after the fix**

```text
hands: 30/30 finished | minutes 10.5 | knockouts 0.2 | cleared 26.0/31.0 | scouted 23.9 | blind 0.9 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
tool: 30/30 finished | minutes 13.0 | knockouts 0.2 | cleared 27.7/31.0 | scouted 25.6 | blind 0.9 | hand 0.0 | pick 0.7 | knock-throughs 1.2 | barricades 0.0
rush: 5/30 finished | minutes 209.1 | knockouts 209.5 | cleared 19.3/31.0 | scouted 0.0 | blind 13.0 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
```

Both careful players finished all 30 seeds and each averaged 0.1 more scouting orders per floor. Hands took 0.1 minute longer. The tool player averaged 0.1 more blind entries and 0.1 fewer knock-throughs. Knock-outs and rooms cleared held steady for both. Rush again finished 5/30.

**Known limitations.** No new defect observed in the requested cases. Old P0.7 saves start a new floor. Gilad's playtest of the revised fog is pending.

#### Assumed by the builder

- Fixed furniture includes bars and bare shelving. Boxes, even on shelves, count as contents. Grey rooms keep the same neutral tone after leaving sight.
- Openings keep their existing map colours. At the dark boundary only the discovered end of a door or ladder is drawn.
- The room family is sufficient identification on hover and in the selection panel until a scout or entry. The specific room name waits for that reveal.
- Following a previously identified patrol into a seen-only room does not reveal the room or show its occupants. Anonymous hearing cues and existing barricade alarms retain their prior rules.
- Refuse version 8 saves. Their scouting flag could also be set by a known patrol walking through a room, so it cannot reliably prove a scout or entry.

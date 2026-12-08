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

Not built yet.

Verdict: not played yet.

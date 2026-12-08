# Design: the first playable floor

One page. It describes the game as it is built today, not the whole vision. The wider concept is in the [brief](reference/BRIEF.md); the order in which the rest arrives is in the [roadmap](ROADMAP.md).

## What the player does

You send one character, Mara, through one floor of a dungeon, from the lift on the left to the gate on the right. You never steer her directly. You pick a room and tell her what to do there, then watch her do it. Each trip out from a camp is a small bet: how far to push, what to walk into, and when to turn back.

## The screen

The floor is shown in cross-section, like a building with the front wall removed. It is a **wide, shallow band**: 14 rooms across and 3 storeys deep, with about 32 rooms on it. Only part of it fits on screen; you drag to look along it. Doors join rooms on the same storey and a few ladders join storeys. Going *down* is kept for what matters: leaving the floor. Mara and her gear are drawn in the rooms, so what she wears is what you see.

## Knowing and not knowing

A room is in one of four states:

| State | What you see | How it gets there |
|---|---|---|
| Unknown | Nothing. Plain rock. | Every room starts here. |
| Detected | A dark room with a door. No details. | You cleared the room next to it. |
| Scouted | Its name, what is in it, and a level estimate. | Mara spent time and stamina listening at the door. |
| Cleared | Lit, safe to walk through. | Mara went in and won, or it was empty. |

The level estimate is a range that always contains the truth. It starts wide ("level 1 to 4") and narrows as Mara's scouting skill grows with use. You may always walk in blind. Some dead ends are behind **cracked walls** and need a pickaxe, found elsewhere on the floor.

## Stamina, time and camps

Everything takes time, and nearly everything costs stamina: walking, scouting, digging, each round of a fight. Stamina and health come back **only while Mara waits in a camp**. She starts with one camp at the lift. A new camp can be set up in any cleared room for 2 crates of supplies, and supplies are scarce, so where the camps go is the main long-term decision.

At zero stamina Mara is exhausted: she walks at half speed, each step costs health, she hits for half, and she cannot scout, dig or camp. The walk home costs stamina too, so the real question on every trip is where the point of no return is.

## Fights, gear and levels

Fights run by themselves, one exchange every second and a half. You can retreat to a cleared room at any time; the enemies then recover fully. If Mara's health reaches zero she is knocked out, wakes at the nearest camp after a delay with half her health, and the room resets.

Cleared rooms can hold gear for four slots (head, body, hands, weapon). Found gear goes to the pack and you choose what she wears. Experience from fights raises her level, which raises health and attack. Rooms get harder with distance from the lift, and the gate hall holds the Gatekeeper.

## Why this shape

- Partial information plus a limited budget is what makes "which room next?" a decision. Without scouting it is a guess; without stamina it is free.
- It grows into the full game without a redesign: picking a room becomes dispatching a party to a zone, walking in under-powered or blind becomes what the audience pays for, and camps become the settlement.

## Not in this build

No audience, no parties or recruits, no second floor, no class or skill changes, no settlement, no real art or sound. Progress is kept in the browser only.

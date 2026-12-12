# P1.7 and P1.8, his play notes (2026-12-12, 10:29 PM, at `ac2f88b`)

His words, in full:

- "There are a lot of container in every room and doing a dice animation for each of them feels excessive, also the fail/success state of this animation is not clear enough at all, do some research and bring me a solution for how to solve this (including a mock for the animation)"
- "Clicking "open hatch" causes the player to appear at the bottom of the ladder without animating down. Same goes for opening any room that has an enemy in it, the player doesn't walk in he just appears inside"
- "Enemies don't all follow proper geometry, for instance they float down a room instead of using stairs, they float up a ceiling instead of using the hatch, etc. Let's use proper pathfinding"
- "I need a proper tool to evaluate and tune map generation. I need a way to see the full generated map, and be able to zoom in and out, and I need a properly ui/ux'd dev menu for tuning the various values, do some research into these types of menus and let's build this up properly. Same goes for tools to view and tune enemy types and properties, equipment types and properties, character starting and additional stats, etc. Let's just make a good dev menu here for me."
- "There's an eye indicator that appears on the left most side of the screen to indicate perception of... something? This is only a thing if you can see the enemy before he sees you so you get a chance to move out of detection range, you shouldn't be able to see that "something" is going to detect you soon"

## Where each goes

| Note | Goes to |
|---|---|
| Appearing without walking | [FIX-2](FIX-2.md), item 1. Traced: the planner's own detail in P1.6 FIX-3 ("she is put on the doorway step of their room") moves her in one instant, and at a hatch that step is the foot of the ladder. |
| Floating enemies | [FIX-2](FIX-2.md), item 2. Traced: a patrol or a roaming hunter changes room in one instant and the picture glides it in a straight line between the two rooms. On the old floor of equal rooms that looked like walking. Chasers already walk step by step. |
| The eye at the edge | [FIX-2](FIX-2.md), item 3. The planner's rule in the P1.7 brief (item 9), now removed. |
| Dice for every container | Research and a mock first, then his pick, then a fix. |
| A dev menu and a map viewer | Research and a proposal first; a stage of its own. |

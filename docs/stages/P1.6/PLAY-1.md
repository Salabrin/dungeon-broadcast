# P1.6 play notes 1 (Gilad, 2026-12-10, 6:30 PM)

On the build `2d2dbed` (fix round 1). His words in full, then what the planner saw when reproducing each, and where it went.

1. "For some reason equipment items are stacked, that shouldn't be a thing"
   Reproduced: two Rusty cleavers on one step of the floor are drawn as one piece with a "2" and the name "Rusty cleaver · 2 items in pile". The pack never stacks equipment, so this is read as loot on the floor. [FIX-2](FIX-2.md) item 1.
2. "The search timer should be per container not overall"
   The ring fills once over the whole search (6 s shared by all containers) and sits on Mara. Read as display: one fill per container, over that container; the times stay. FIX-2 item 2.
3. "Closed doors look visually open, let's add a visual closed state"
   Reproduced on seed 7: open the first door, walk into the second room. The shut door on its right has a wedge of light lying past it, as an open door has. FIX-2 item 3, with a plainer shut leaf.
4. "Let's add a double confirmation for creating a camp and add a cancel button (look for references)"
   Today one tap on a camp spot walks her there and spends 2 crates and 10 stamina when the work starts; walking away loses them. References and three options went to him as a card. He answered in words at 7:16 PM, in place of the card: "I think rather than a dedicated camping spot it should just be a hotkey and the camp can be anywhere (except where excluded by the system, then the button is disabled)". FIX-2 item 4 is rewritten to that.
5. "The "exhausted" state is vroken visually, limbs are detached and such"
   Reproduced at 0 stamina: the head sits off the neck, the body leans away from the legs, the arm and staff hang apart. From P1.4. FIX-2 item 5.
6. "You can see slightly above and below closed hatches, you should be able to see anything (except for an empty room)"
   Read as "should not be able to see anything". Two things fit, and both are in FIX-2 item 6: a shut hatch shows a stub of shaft and ladder past its lid, above the ceiling and below the floor; and an open hatch, which shows the room beyond in grey, has a lid that leans only part of the way and can be taken for shut. "Except for an empty room" is read as: through an open hatch she sees the room's shape and not who is in it, as today.
7. "The "next gift" UI shouldn't be there unless there's a hype train triggered (i.e. a lot of new viewers in a short time)"
   Read for now as: the "Next gift" bar goes from the map; the surge bar, today's nearest thing to a hype train, shows as it does today. Gifts and their numbers do not change. The hype train itself is the audience stage. FIX-2 item 7.

Pictures from the reproduction are in the project files under `stages/P1.6/` (`play1-shut-door-light.png`, `play1-exhausted.png`, `play1-shut-hatches.png`).

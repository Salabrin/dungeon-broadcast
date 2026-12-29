# ART.A2 FIX-3: the director's notes

**Verdict (2026-12-29, 10:12 PM): not accepted.** Twelve notes after looking at the bench (build `1fe02e5`).

## His notes, word for word

Given with ten pictures (project files, `art-anim/a2-fix3-notes/note-01.png` to `note-10.png`).

* I don't have an issue with draw and stow hiding his face
* A whole bunch of issues when he's turning - shoulder i nthe wrong place, stick holster doesn't rotate, legs placed awkwardly and wrong to the torso, head placed wrong on the neck
* When holding the stick the hand clips into the sleeve
* Back hand facing the wrong way when swinging (we should be seeing the palm not the back of the hand)
* Seems like there's a second face texture at the peak of the swing
* Not sure what's going on with the shoe sprite, it's like it smears at the back
* Center of gravity issue on flinch
* Seeing the back of hand instead of palm of the back hand at the start of ladder
* Hand is layered on top of ladder rung and then in a single frame clips to the right position instead of gripping it correctly
* Some issues in the turn around, right shoulder out of socket, left shoulder out of socker, bottom of the body misalinged with the torso, stick holder not moving with the body. Also frame jumps from semi turned around to full turned around in one frame
* Sometimes there's a layering issue between the vest and the legs
* Feet aren't always pointing in the direction that the legs are walking in

"For the stick holster, find references and give me options that are executable with our workflow and usable for a wide variety of weapon types"

"Also, how are going to handle facial expressions?"

## Decided by him here

- **A move may hide his face.** The planner's rule P5 is withdrawn, and with it the planner's reason for moving the stick to the hip.
- **The carry: on his back, lying against it.** He asked for options that work with generated art and for many kinds of weapon ([CARRY-OPTIONS](CARRY-OPTIONS.md)) and chose this one on the card at 10:24 PM: one anchor on the chest carries every kind of weapon.

## Read by the planner, not said by him

His turn notes ask for the drawn turn to be mended (shoulders, hips under the chest, the holder turning with the body, no jump from half turned to fully turned). The planner reads that as: **the turn stays a drawn turn, not a one-frame flip**, and closed its own card that way. He can overrule this in a word.

## What the planner's review missed, a third time

Of the twelve, the planner's review had found only the turn faults and the holder. It missed the hand in the cuff, the far hand showing its back, the doubled face at the top of the swing, the boot's smear, the flinch's balance, the ladder hand snapping into place, the vest against the legs and the feet's direction. Cause: it read its own whole-figure sheets, where a hand is about 25 pixels wide, instead of the builder's three-times crops of head, hands, hips and feet, which is what it had promised after FIX-2. From FIX-4 on the review reads the part crops, part by part, with each of these notes as a named thing to look for, and says which crops it did not read.

## Turned into rules

[DRAWING-RULES](DRAWING-RULES.md): sharpened 1 (head on its neck, hips under the chest, feet point the way the leg travels), 3 (vest over the trousers), 4 (a holding hand is wholly out of its cuff), 5 (shoulders in their sockets in turned views), 7 (the carrier turns with the body), 8 (no smear, no part drawn twice), 12 (a grip is arrived at, a turn passes through its in-betweens); new 13 (each part shows the side the viewer would see) and 14 (the drawn body balances).

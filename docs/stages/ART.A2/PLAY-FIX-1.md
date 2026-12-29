# ART.A2 FIX-1: the director's notes, and the frame-by-frame pass

**Verdict (2026-12-29): not accepted.** The painted veteran at `18c9535` goes back for another round. The method (painted parts on the accepted skeleton) stands; the construction does not.

## His notes, word for word

Given with fourteen pictures (kept with the planner's sheets in project files, `art-anim/a2-fix1-notes/`).

* The angle of the body doesn't make sense with the angle of the leges, it's like the torso is pointing in the opposite direction of the legs
* When the coat is on the vest underneath sticks out of it in a way that doesn't make sense
* Not sure what's happening with the groin/butt area but the proportions are all off
* The way the stick is attched to the back looks bad and overlaps the hair, you can also see the loop the stick is meant to go through is layered on top of the stick instead of the stick going through it
* The hands don't stick out of the shirt but are layered under it, they're also too small
* The shoulder is angled incorrectly in a lot of poses
* The legs don't go into the shoes but are layered under, the shoes are too big in proportion
* The attachment between the forearm and the arm is off, clearly layered incorrectly and doesn't look anatomical
* The shoe sprite breaks in some angles
* There's a clear sheet between the head and the neck
* When moving from walking to running suddenly the hands get a lot bigger in one frame and the back hand is layered on top of the body instead of being in the right layer
* Layering issues between the back hand and the stick
* Angle and layering issues between the hand and the forearm in run
* Both hands layered on top when running (one arm needs to be in the back)
* Wrong attachment point between the shoulder and the body, wrong proportions

"There are a lot more of these issues but I think the thrust is clear, do another frame by frame pass and look for these layering, proportions, attachment, joint, angles, issues."

Each note is now a general rule in [DRAWING-RULES](DRAWING-RULES.md).

## What the planner's review missed, and why

[REVIEW-FIX-1](REVIEW-FIX-1.md) called the coat mended and named four smaller faults. It missed all fifteen of these. Two causes, both the planner's: the frames were read in grids where the figure was about 200 px tall, a third of the size he plays at; and the checks trusted were the skeleton's joints and one standing pose compared with the approved picture, not the drawn figure in motion. The same mistake was made once before on the head turn (LEARNINGS: a check must measure what is drawn).

## The pass

268 frames rendered at twice the bench's size from the bench's own drawing code, all ten moves and the joins of the Sequence, coat on and off. Twelve sheets (about 100 frames) and ten close-ups were read at full size; the approved side picture was put beside the standing frame. The drawing code (`parts()`, 165 lines) was read for causes.

**Finding: these are not stray frames.** Every one of his notes is true, and each shows in most frames of most moves, because they come from how the figure is built:

| Cause in the build | What it does on screen | Rules |
| --- | --- | --- |
| The parts were generated as separate part sheets and stamped at sizes typed into the code, not cut from the approved pictures. | Hands, boots, breeches and seat are not the approved man's. A pocketed hand is drawn 34 to 46 units long, a fist 56, an open hand 78: the hand roughly doubles in one frame when it leaves the pocket (Sequence between F232 and F234, Idle F118, Draw F7). Boots measure about a tenth larger against his height than in the approved picture (planner's rough measure). | 2 |
| The side-view chest is a strict profile; hips, breeches and boots are the approved picture's three-quarter. At rest the arm is posed hand on hip with the elbow behind him. | The chest reads as turned away from the legs in Idle, Walk, Draw, Stow and Flinch. | 1 |
| One fixed drawing order with a switch: when the chest turns past a set amount the far arm is drawn over the body. | The far arm jumps in front for 3 frames of Run (F18 to F20), 16 of Swing (F49 to F64), 59 of Look behind, 9 of Turn around; when both hands leave the pockets both are drawn over the body (Sequence F234 on). In turned views a dark arm sits on top of the chest. | 3 |
| No part passes through another: the cuff, the boot top, the collar and the loop are closed shapes drawn wholly over or under. | Hand slid under a closed cuff; shin behind the boot; head pasted over a pale wedge of neck with a hard line; the loop over the stick; stick and hair tangled. | 4, 7 |
| The shoulder is recomputed from the turning chest every frame, so the arm's root wanders across the body. | Arm grows from the back edge (Idle, Walk), from the collar (Draw F12 to F28, Run F12 on, Flinch F24 on), from a hump behind the neck (Swing F54 to F66). Upper arm and forearm meet in a Z. | 5 |
| The boot is bent by cutting one picture at the ball and turning the halves; a different boot picture is swapped in past a set width. | The rear boot breaks at steep angles (Run F0 to F8, Walk F6 to F18); boots point two ways in Turn around F24. | 8 |
| The vest picture is wider than the coat's opening and is not clipped to it. | A green strip with buttons outside the coat's front edge in every side-view frame with the coat on. | 6 |

Also seen, beyond his list: a boot through the floor leaving the ladder (Sequence F1626); the head lifts off the neck in Flinch F16; in turned views the legs gather to one point under a wide coat and the stick stands like a pole behind the shoulder (Turn around F15 to F21, Look behind F40 to F96); after Turn around the far arm stays the dark one although it is now the near arm (F21).

## How professionals avoid this (fetched 2026-12-29)

- Toon Boom Harmony, "How to Rig a Cut-out Character": "a character rig is basically a template based on your character's model"; "The main breakdown technique shown here is to trace your model." https://docs.toonboom.com/help/harmony-22/advanced/getting-started/character-building.html
- Toon Boom Harmony, "Creating Classical Articulations": "make sure the joint overlaps the other part in a half-circle shape"; "When placing rotation pivots later on, make sure they are positioned at the centre of the articulation." https://docs.toonboom.com/help/harmony-20/premium/rigging/create-classical-articulation.html
- Godot, "Cutout animation": "We want the left arm to appear *behind* the hip and the torso."; "When planning your rig, think about the movements it will need to perform and give some thought to how you'll use "Behind Parent"". https://docs.godotengine.org/en/stable/tutorials/animation/cutout_animation.html (text read from the project's source file on GitHub)

Applying these to a figure made with generative tools and code is the planner's step: cut the parts from the approved pictures, give every joint a rounded overlap and one pivot, and write the depth order down as a table.

The fix round is [FIX-2](FIX-2.md).

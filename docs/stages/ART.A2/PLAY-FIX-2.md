# ART.A2 FIX-2: the director's notes

**Verdict (2026-12-29, 6:46 PM): not accepted.** "Still loads of layering, angles, clipping issues."

## His notes, word for word

Given with eleven pictures (project files, `art-anim/a2-fix2-notes/`).

* Pockets appear and disappear on the coat and aren't fixed in position
* Wrong hand orientation when gripping the stick
* Still layering issues with the boots
* Layering issues when swinging, head over arm
* Back coat flap is fixed and clips through legs
* Hand doesn't pivot with the stick when swinging
* Head layered over hand when putting back stick
* Still angle issues between hand and forearm
* Hand layered incorrectly, angled incorrectly, when gripping ladder
* Head/neck clipping through coat
* Lots of turning issues, clipping, incorrect arm angle, head angle, neck doesn't follow torso, etc.
* Following a turn the pocket is in an incorrect spot and then shift over a single frame to the right position
* The holster for the stick and the stick are awkward. I'm wondering if we can introduce physics based movements on it to make it feel better.

A minute later: "The physics based movement also applies to the coat. Might be better to not have pockets and that type of interaction with it for now", and "And hair".

## Decided by him here

- **No pockets and no hand-in-pocket interaction for now.** He rests and walks with his arms free.
- **Loose things move by physics:** the stick and its holder, the coat, the hair.

## What the planner's review missed, again

[REVIEW-FIX-2](REVIEW-FIX-2.md) said nearly all fifteen earlier notes were mended in profile. That held for those fifteen, but the planner read about 50 enlarged frames of 2,900 and did not open the builder's 165 joint strips. Swing, Draw, Stow and Climb were sampled thinly, and that is where most of these thirteen are. Rule 9 says every frame; sampling is not that. From FIX-3 on the planner reads every joint strip of every move before the director is asked to look.

## Where each note goes

| Note | Rule (see [DRAWING-RULES](DRAWING-RULES.md)) |
| --- | --- |
| Pockets appear, disappear, move | 10 (new): details belong to the thing they are on. Pockets are dropped for now by his word. |
| Hand orientation on the stick; hand does not pivot with it; hand to forearm angle; hand on the ladder | 5, sharpened: a hand turns with what it holds and stays in line with its forearm |
| Boots layering; head over arm in the swing; head over hand when stowing | 3, sharpened: the near arm passes in front of the head; the nearer foot is in front |
| Back coat flap fixed, clips through legs; head and neck through the coat | 11 (new): nothing passes through anything |
| Turning: clipping, arm angle, head angle, neck | 1, sharpened: turned views obey every rule; a neck follows its chest |
| Pocket shifts in one frame after a turn | 12 (new): nothing jumps |
| Holster and stick awkward; physics; coat; hair | 7, sharpened: loose things have weight and move by physics |

## The physics question (fetched 2026-12-29)

Yes, and it is the standard way. Spine's guide: "A physics constraint simulates how physics and secondary motion would affect the movement of a bone."; "Physics constraints can be used to animate secondary motion for hair, clothing, and other items." https://esotericsoftware.com/spine-physics-constraints

In the bench today nothing is simulated. The slung stick sits at a fixed angle plus a small lean, and coat and hair are offset by a formula from his recent speed, so nothing swings past and settles. Doing it in the bench's own player (a damped pendulum per loose thing, stepped once per frame so it replays exactly) is the planner's step, not something the source says.

The fix round is [FIX-3](FIX-3.md).

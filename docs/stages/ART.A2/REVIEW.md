# ART.A2 review · the veteran drawn, two ways

Planner's review of `stage/art.a2-drawn` at `8f06958` (bench build `0518a29`), 2026-12-29. **Built. Not accepted.** The director chose the method on 2026-12-29 (card: "Painted parts, fix the joins first"); the fix round is [FIX-1.md](FIX-1.md). The brief is [NOTE.md](NOTE.md); the builder's own results are appended to NOTE.md on its branch.

Bench (same link as before, now with the drawn veteran): https://claude.ai/artifact/W1ArYaatL7VxRZhdKHFoGY

## What I checked myself

| Check | How | Result |
| --- | --- | --- |
| Scope | `git diff --stat` against the A1 base | Only `art/anim/` and the stage note. No `src/`. |
| A1 motion checks | `node art/anim/measure.mjs` | Exit 0. 176,232 joint checks, 0 failures. Drawn head to chest 59° at most, 0 reversals. 306 joins, peak speed 1.45 of 1.5, slide 0. |
| Network and storage | Full bench diff read (486 lines); every long line is picture data; search for fetch, storage, external addresses | None. 54 embedded pictures decoded and looked at: all are his parts and frames. |
| Switches | Every pair of switches, all four drawing modes, Sequence and ten moves, paused and playing | 2,002 cases, 0 errors, 0 network requests. 220 random presses while playing and the keyboard: 0 errors. |
| Pictures | All 14 generated originals, the gear-window cutout, and 242 captured frames in 12 grids | See below. Grids in `/mnt/project-files/art-anim/a2/`. |

Not rechecked by me: the builder's reassembly, height, palette and foot-slide figures (taken from its report), and anything at 12 px (my captures at that size are too small to judge).

## What I see

**The man is right.** Both neutral pictures (side and front) are the approved veteran with a weary face, arms free and open hands. The front one, cut to 200 × 330, is ready for the worn-gear window.

**Parts (Way B) work everywhere but look assembled.** All ten moves, the Sequence, armed and unarmed, coat on and off play with no motion change. Faults, most visible first:

1. The long coat is cut into a jacket and a separate skirt with a hard line at the waist. In the neutral picture it is one garment that hangs; in motion it reads as a short jacket over a skirt (every move, worst at Swing F52 where a gap opens).
2. Seen from the front (Turn around F17 to F22) there is a dark hollow under his chin between the lapels, and both arms sit as two tubes beside the body.
3. The trouser folds are painted on both thigh and shin, so two "puffs" stack on each leg and slide against each other.
4. Hands: the open hand reads as a hook on the ladder exit (Sequence F1616 to F1640); the grip on the club is a mitten.
5. With the coat off he reads cleanest of all, which says the fault is the coat's cutting and not the method.

**Frames (Way A) look better as pictures and worse as motion.** The coat hangs as one garment and Swing F52 is the best single image in the stage. But each drawing is held for about a fifth of a second, the weapon changes colour and the cuffs change between sheets, the return step after the swing is missing (the foot jumps: 14.4 px at 60 px against a limit of 2, the builder's figure), and the coat is painted in, so every other coat or weapon needs every frame again.

**Three carried motion fixes.** Walk passing leg: better, boots still merge for about four frames at F34 and F82. Ladder exit: he now steps across and brings the other foot up; the reach above the rail still looks odd because of the hook hand. Armed idle: he tests the weight in his palm twice (F57 to F100); small but present.

## Checks the stage did not meet (builder's figures)

- Reassembly against the neutral picture: 27.75% silhouette difference (hands hang higher, hem flares, waist seam).
- Height outside 5% of the neutral pose in Walk (331 to 360 against 342 to 378) and Flinch (up to 383).
- Way A foot slide in Swing: 14.4 px at 60 px, limit 2.
- Palette: 98.66 to 99.99% inside the model sheet; misses are warm trim.

## My recommendation

Build characters with **painted parts**, after one fix round on the joins. It is the only one of the two that carries gear changes, weapon kinds, interrupts and joins without redrawing, which is what the game needs. The fix round bends one whole coat picture along the spine instead of cutting it at the waist. That is the usual answer to this fault in cut-out animation: Spine's guide says "Weights allow bones to deform attachments automatically as the bones are manipulated" (https://esotericsoftware.com/spine-weights, fetched 2026-12-29), and Juan Linietsky's Godot article says splitting into parts stays the convenient way while deforming parts gives "a more organic animation feel" (https://godotengine.org/article/godot-gets-2d-skeletal-deform, fetched 2026-12-29). Whether our own player can bend a picture well enough, or we need a tool such as Spine, is something that round answers; it is my step, not something either page says about our game.

Drawn frames stay useful as pose references and possibly for a few showpiece moments; that is the director's call.

## Assumed, not decided

Side view in play; the coat is a swappable item; a plain one-handed stand-in weapon; the weapon carried on the back; the bench keeps its own player.

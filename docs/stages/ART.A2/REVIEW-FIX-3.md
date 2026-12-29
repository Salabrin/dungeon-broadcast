# ART.A2 FIX-3: planner review

Commit `1fe02e5` on `stage/art.a2-drawn`. **Built. Not accepted;** the director decides after looking. The builder itself says the profile still breaks on some frames and that Draw and Stow are the worst.

## Checked by the planner

- Scope: the work commit touches only `art/anim/` and the stage note.
- `measure.mjs` rerun, exit 0: 176,232 joint checks, 0 failures. The accepted motion is unchanged.
- The bench page scanned for network, storage and script loading: none. The 226 added lines of bench code read. The 15 pictures newly embedded this round decoded and looked at: hair, lock, head, coat return, hips, two hands with their palms, belt, strap, loop.
- **Read enlarged, frame by frame,** at twice bench size from the page's own drawing code, coat on, physics on:
  - every frame: Swing F0 to F103, Draw, Stow, Run, Climb F0 to F37, Turn around drawn F0 to F36, Turn around flip;
  - every second frame: Walk, Flinch, Climb F38 to F178; every third: Swing F104 to F155; every sixth: Idle;
  - samples: Look behind F64 to F92, coat off (Walk, Swing F40 to F76, Climb), armed Walk and Run, Run with physics on beside off.
- 564 presses of the controls in random combinations over the four drawing modes, including Physics and Turn: 0 errors, 0 network requests.
- Not rechecked: the builder's own counts (358 of 6,620 variants failing, reassembly 11.31%, 2,992 switch pairs), the Sequence joins, the builder's 372 crop sheets.

## His thirteen notes, side view

| # | His note | FIX-3, as the planner sees it |
| --- | --- | --- |
| 1 | Pockets come and go | Mended: no pockets, arms hang free. |
| 2 | Hand wrong way round on the stick | Mended: a fist wraps the handle, the stick passes through it. |
| 3 | Boots layering | Mended in Walk (F80 to F86 the nearer boot is in front). |
| 4 | Head over the swinging arm | Mended: the near arm passes in front of the head, Swing F37 to F49. |
| 5 | Back flap fixed, clips the legs | It moves now and nothing clips. It thins to a ribbon hanging between the legs (Swing F50 to F61, Walk F4 to F8). |
| 6 | Hand does not turn with the stick | Mended through the whole arc. |
| 7 | Head over the hand when stowing | The order is right, but the sleeve now hides his whole face: Draw F14 to F15 and F29 to F30, Stow F24 to F27 and F42 to F43. |
| 8 | Hand to forearm angle | Mended in the frames read. |
| 9 | Hand on the ladder | Mended: fingers hook over the rung from above. |
| 10 | Head and neck through the coat | Mended; none seen. |
| 11 | Turning | Not worked on (side view only this round). The drawn turn still jumps in one frame at least five times (F9, F13, F16, F20, F24). The flip is a sound picture in every frame. Look behind is unchanged. |
| 12 | Pocket shifts after a turn | The pocket is gone. |
| 13 | Holder and stick awkward | **Not mended.** See below. |

Physics is real (a damped simulation of holder, stick, coat front, back and hem, hair and lock; replayable). The coat and the stick visibly swing. The hair is one picture turning at most 8 degrees and reads as nearly still.

## Still wrong

1. **The holder is a level bar.** In the bench the strap that carries the loop is drawn level behind the shoulder (`angleSling=-90`, give 12 degrees), 58 units long, so the stick hangs from a bracket about a hand's width behind his back, in every frame of every move. Empty, it is a cup on a stalk (all armed frames); in the swing it vanishes F51 to F58 and then stands on top of the shoulder F59 to F97. Nothing about it hangs.
2. **Draw and Stow hide his face** (note 7 above). Reaching over the shoulder in a side view brings the near arm across the face; the builder moved the elbow as far as the accepted motion allows.
3. Swing F50 to F76: the far arm thrown back reads as a short stub growing from the shoulder blade, with a pale lump behind the back; the chest strap changes route in one frame at F49 to F50.
4. The back of the coat thins to a ribbon between the legs (note 5).
5. Small: the hair hardly moves; the bench header still says FIX-2; Turn flip F14 to F19 stacks the lifted boot on the planted one.

Picture of 1 to 3 and the two turns: `/mnt/project-files/art-anim/a2-fix3/faults.jpg`.

## What the planner thinks

Ten of the thirteen notes are mended in the side view. The two large faults left (1 and 2) have one cause: **the stick is carried on the back.** Carrying it at the hip, hanging from the end of the chest strap he already wears, removes both: it hangs by its own weight like a pendulum, and drawing it never crosses the face.

- A strap over one shoulder that carries a weapon at the side is the historical standard, the baldric: "a belt worn over one shoulder that is typically used to carry a weapon" and "The design offers more support for weight than a standard waist belt." (https://en.wikipedia.org/wiki/Baldric, fetched 2026-12-29)
- Drawing from the back is the known awkward case: "Common depictions of long swords being drawn from the back are a modern invention," and "Sheathing the sword again is even harder since it has to be done effectively blind unless the scabbard is taken off first." (https://en.wikipedia.org/wiki/Scabbard, fetched 2026-12-29)

This changes the accepted Draw and Stow motion (ART.A1), so it is the director's choice. Assumed by the planner, not decided: hip carry on the near side, outside the coat.

Turn around: the planner still recommends the flip. Look behind then needs its own answer later (it is the only move left that uses turned drawings).

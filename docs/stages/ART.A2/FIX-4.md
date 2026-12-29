# ART.A2 FIX-4: the carry, true hands, one copy of each part, turned views

**For the builder, in the EXISTING ART.A2 conversation.** Branch `stage/art.a2-drawn`, on top of `1fe02e5`. Merge `claude/project-thread-yin6js` first: it carries this brief, [DRAWING-RULES](DRAWING-RULES.md) (now fourteen of the director's), [PLAY-FIX-3](PLAY-FIX-3.md) with his twelve notes word for word, his ten pictures in `notes-fix3/note-01.png` to `note-10.png`, and [CARRY-OPTIONS](CARRY-OPTIONS.md).

## Why

FIX-3 mended ten of his thirteen FIX-2 notes in the side view. He looked and gave twelve more, most of them where a part shows the wrong face, shows twice, or where the body is turned. He also settled two things: a move may hide his face (the planner's rule P5 is withdrawn; do not reroute arms for it), and the stick is carried on his back, lying against it (Step 1).

**Fun question:** with a weapon that lies on his back, hands that show the side you would really see, one copy of every part, and turned views pinned to the approved turnaround, does the veteran hold up in every frame, turned or not?

## Scope, in this order

### Step 0. Checks first, and they must fail on FIX-3

Extend `drawn.mjs`. Each new check must fail on `1fe02e5` where the director marked it, before anything is mended. Report FIX-3 counts beside FIX-4 counts. Numbers are the planner's first guess.

| Rule | Check on the drawn picture | His picture |
| --- | --- | --- |
| 13 the side you would see | Each hand picture in `rig.json` is marked palm or back. For each frame work out from the pose which side of each hand faces the viewer; the drawn picture must be that side. | note-03, note-07 |
| 8 one copy | No part picture contains pixels of another part (no skin in a hair picture, no shin in a boot picture). With every loose part swung to both limits, no second eye, ear, brow or heel shows. | note-04, note-05 |
| 4 out of the cuff | With something in the hand, no cuff pixel lies over the hand picture's fingers or knuckles. | note-02 |
| 12 arriving on a grip | In the frames before a hand lands on a rung or a handle it is behind or clear of it; from the first frame of overlap it is already the gripping picture at the gripping depth. No frame has the hand merely laid over the rung. | note-07 |
| 1, 5 turned views | In every turned frame: each shoulder pivot within 3 px of its place on the chest picture of that view; hip centre under the chest's lower edge within 4 px; head pivot on the neck's top within 2 px. | note-01, note-08 |
| 12 a turn has in-betweens | Turn around and Look behind change the body's view by one step at a time (side, three-quarter, front), each view held at least 3 frames. Never from a turned view straight to the opposite profile. | note-08 |
| 3 vest and trousers | Coat off: the vest's lower edge owns its pixels over the trousers in every frame; no gap and no trouser pixel over the vest. | note-09 |
| 1 feet | Each boot's picture and angle agree with its own leg: the toe points within 25 degrees of the way the shin's lower end is travelling when the foot is off the ground, and along the floor when it is planted. | note-10 |
| 14 balance | On the painted figure, the middle of its opaque pixels (coat on and off) lies over the span of the planted feet, or a foot is in the air moving to catch it. | note-06 |
| 7 the carry | See Step 1. | |

### Step 1. The carry: on his back, lying against it

**Decided by the director** (2026-12-29, 10:24 PM, card): "On his back, lying against it". Options and references are in [CARRY-OPTIONS](CARRY-OPTIONS.md).

Remove the level strap piece and the loop cup. In `rig.json` add a `carry` block: for each body view (side, three-quarter, front) one anchor on the chest, a rest angle and a depth. Each weapon has two marked points, grip and carry, and its length.

- Put away, the weapon's carry point sits on the anchor and its axis follows the line of his back (about 20 degrees to upright in the stooped side view). It is held by a short leather keeper that is part of the chest strap picture (rule 10). It touches his back: never more than 4 px of daylight at the carry point.
- It turns with the chest in every view, and sways at most 6 degrees by the existing physics. Behind the hair where they overlap; behind the body in the front view, showing over the shoulder and past the hip.
- In his hand, nothing is left sticking out behind him.
- Draw and Stow keep the accepted motion; the hand-over happens at the anchor.
- **Prove it is general:** a bench menu **Put-away weapon** with the stick (our art) and four plain code-drawn stand-in shapes, clearly labelled as stand-ins: sword, staff, bow, shield. Each uses the same anchor and rule. No generations for these, and no held poses.
- Check 7: carry point within 2 px of the anchor in every put-away frame of every move and view; axis within 6 degrees of the chest's carry angle; no depth change except at the hand-over frame.

### Step 2. Hands that show the right side

Give each hand shape (open, fist, stick grip, rung hook) a palm-side picture as well as a back-side one, cut or generated from the approved hands, same size (rule 2). The far hand in the swing's follow-through shows its palm (note-03). At the start of the ladder the far hand shows its palm (note-07). The cuff never cuts into a hand that is holding (note-02). A hand comes onto a rung already hooked and at the right depth (note-07); between rungs the free hand is open or relaxed, not a hook in the air.

### Step 3. One copy of each part

- Recut the hair and the lock so they contain hair only. Today `r_lock` and `r_hair` include a strip of his face and ear; the planner believes that is the second face he saw when they swing (note-04). Confirm it on the frame before mending.
- The boot: find why a second edge trails behind the heel (note-05) and mend it; one boot picture, back and front halves registered at every angle.
- The far arm thrown back in the swing reads as a stub with a pale lump behind the back (planner, Swing F50 to F76): the far upper arm must show its length.
- The coat's back return thins to a ribbon between the legs (planner, Swing F50 to F61): keep its width.
- The chest strap keeps one route (planner, it changes in one frame at Swing F49 to F50).

### Step 4. Turned views

The side view was pinned to the approved side picture in FIX-2. Do the same for the three-quarter and front views from the approved turnaround: shoulder, hip, neck and head pivots, part sizes, depth table, the carry anchor. Then both moves that turn:

- **Turn around:** side, three-quarter, front, three-quarter, side, with the feet stepping round under him and each foot pointing the way its leg goes. No jump from half turned to fully turned (note-08). The bench's flip switch can stay as a comparison.
- **Look behind:** the chest turns part of the way and the head the rest (MOTION-RULES rule 3); hips and legs stay under the chest (note-01).

The turned views pass the same audit as the side view. Report them in the totals this time, not outside them.

### Step 5. Balance and feet

Flinch: on the painted figure his weight is behind his feet (note-06). Mend it with the smallest change to the pose (hips over the feet, or the back foot further back) and list the change. Feet: note-10.

### Step 6. Rule 9, and what the report must show

Sheets in `art/anim/sheets/fix4/` in the FIX-3 format, every frame, turned views included. For **each of his twelve notes** make one strip: the frames where FIX-3 showed the fault, FIX-3 above FIX-4, at three times size. Step through the part crops yourself and say which you did not open. Update the bench header to FIX-4.

## Out of scope

`src/`, other characters, real art for other weapons, held poses for other weapons, facial expressions ([EXPRESSIONS](EXPRESSIONS.md) is a later stage), pockets, Spine or any other tool, paid or keyed services. At most **twelve generations**; say what each was for. If the round cannot be finished, stop after a whole step, commit, and report which steps are done.

## Checks

- Step 0's table at zero failing frames, side and turned, with FIX-3's counts beside. All earlier audit rules still at zero.
- `measure.mjs` passes, or every changed key is listed with the reason (Flinch, the turns). The switch matrix with the new menu passes; reassembly 12% or better.
- `git diff --stat` shows only `art/anim/` and `docs/stages/ART.A2/`. Logs go to `artifacts/`.

## Report

One commit with the play-ready bench; the table of rules against moves with FIX-3 and FIX-4 counts; each of the twelve notes with its strip and the frame to look at; every motion change; generations used; what your own pass still caught; what is still wrong.

## Assumed by the planner (not decided by the director)

Every number. That his turn notes mean "mend the drawn turn" rather than "use a flip". Within the carry he chose: the keeper on the chest strap, the 20 degree rest angle and "behind the hair". That the far hand should show its palm on the ladder's first rungs as well as in the swing. The three planner findings in Step 3. Stand-in shapes for other weapons. Twelve generations.

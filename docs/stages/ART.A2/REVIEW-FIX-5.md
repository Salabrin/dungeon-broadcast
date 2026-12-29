# ART.A2 FIX-5, the planner's review

Codex's FIX-5 is `61bf89f` on `stage/art.a2-drawn`. Brief: [FIX-5](FIX-5.md). Codex's own answer: "No. He holds up better, but still gives himself away in several frames, particularly Look behind, Run and the stick exchange." The planner agrees.

## What was checked, and how

- **Scope.** The work commit touches only `art/anim/` and the stage note.
- **Motion.** `node measure.mjs` in `art/anim/`: exit 0, 176,232 joint checks, 0 failures.
- **The bench file.** No network, storage or script loading. The code change since FIX-4 read in full (166 lines added, 50 removed, drawing code only). All 25 new or changed embedded pictures decoded and looked at. 600 random presses of every control: 0 errors, 0 network requests.
- **Codex's 3× part crops, coat ON** (not read at all last round): Turn around head F0 to F11; Look behind head F40 to F51 and F76 to F87; Draw near hand F14 to F25; Stow near hand F31 to F42; Climb near hand F33 to F44 (F35 to F38 again at twice that size); Run feet F14 to F42 every second frame; Walk feet F60 to F74; Swing head F44 to F59.
- **Coat off:** Look behind head F44 and F46 only.
- **Whole figure at 2×, rendered by the planner from the bench:** the new turn, every frame F0 to F19 coat on and F0 to F9 coat off; Draw F16 to F23 coat on.
- **Comparison strips:** three of the six (picture changes, skin, clean cuts), at reduced size only.
- **Not read:** Idle, Flinch, anything armed, the Sequence, the far hand, the hips, coat off beyond the above, strips 2, 5 and 6. Codex's counts were not rerun.

## What is mended

| Brief item | Finding |
| --- | --- |
| Turn around is a flip | **Mended.** 24 frames. The head goes to its three-quarter view at F2, the figure narrows, the mirror lands at F4, he settles by F9. One body throughout. After F10 nothing moves for fourteen frames, so it could be shorter, and the coat barely swings. |
| One skin (P6) | **Mended for palms.** Palm and back of the open hand now match. |
| Clean cuts | **Mended** as far as read: the seat edge is round, the stub behind the thigh in the run is gone, no purple on the fingertips. |
| The carry's shoulder | Codex confirmed the planner's reading and moved the front mount. Not checked by the planner. |

## What is still wrong

1. **Look behind is the worst move, and worse with the coat on.** F44 to F45 and F80 to F81 are still one-frame changes of the whole upper body. With the coat on the two views do not even wear the same clothes: the front view has the coat shut with no waistcoat, the turned view has it open over the waistcoat. In the turned view, held for 36 frames, the neck stands as a separate column beside the head with a dark cap on it. Rules 1, 6, 11, 12.
2. **Draw and Stow: the stick changes hands by a jump.** Draw F16 to F20: the half-closed hand hangs in the air above the handle for five frames. F21: the stick is in his fist and the forearm has swung through about sixty degrees in one frame. Stow F35 to F36 is the same in reverse. The hand never travels to the handle. Rules 12 and P4.
3. **The closed hands have a different skin.** Fist, stick grip and hook (back of the hand) are heavily lined; the open and half-closed hands are smooth. The hand changes texture when it closes. P6 was written for palm against back; it needs to cover every picture of one hand.
4. **The rung.** Climb F37 to F38 is still one frame from a flat open hand behind the bar to a hook over it. The in-between now sits after the change, not across it. His note 9, third round.
5. **Walk.** The heel lifts again, but at F66 to F67 (and F24 to F25, by Codex's account) the boot snaps flat in one frame.
6. **Run.** The trailing boot swings through about a right angle between F18 and F20 behind the coat, and at F32 a boot crosses the far thigh at knee height.

## The pattern

Five rounds. Each mends what is named. What remains each time is where two pictures of the same thing meet: two views of the body, two shapes of a hand, a boot at two angles. The flip removed one such meeting by design and that move is now clean. Polishing a meeting has not worked in three rounds (the rung, Look behind).

## Proposed for FIX-6 (assumed until the director chooses)

1. **Look behind without turned body drawings.** He glances back with head and shoulders on the side view: the three-quarter head, the chest narrowing, the far shoulder coming round, which is what frames 2 and 3 of the new turn already show and it reads. To face the other way he flips. The front and three-quarter body pictures leave the rig. This is the director's choice: his A1 note asked for more body in the head turn.
2. **Draw and Stow: the hand goes to the handle.** The reach is solved to where the handle is; the fingers close on it; the stick leaves the back in the hand. The forearm moves no faster than in the frames either side. This changes the accepted reach in those two moves.
3. **One hand, one skin, every shape.** Closed hands redrawn to the open hand's line and amount of detail.
4. **A change runs across the in-between**, not before it: open, half, closed, with the half on screen as the hand meets the rung.
5. **A boot's angle changes over three frames or more.** Walk's return to flat; Run's trailing boot.

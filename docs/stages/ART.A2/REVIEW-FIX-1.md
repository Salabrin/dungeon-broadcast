# ART.A2 FIX-1 review · the painted veteran with a whole coat

Planner's review of `stage/art.a2-drawn` at `18c9535`, 2026-12-29. **Built. Not accepted:** the director has not yet looked. Brief: [FIX-1.md](FIX-1.md). The builder's report is appended to NOTE.md on its branch.

Bench (same link, updated): https://claude.ai/artifact/W1ArYaatL7VxRZhdKHFoGY. Parts, then Before / After, shows A2 beside FIX-1 on the same frame.

## What I checked myself

| Check | How | Result |
| --- | --- | --- |
| Scope | `git diff --stat` against `8f06958` | Only `art/anim/` and stage notes. No `src/`. |
| Motion | `node art/anim/measure.mjs` | Exit 0. 176,232 joint checks, 0 failures; 306 joins, slide 0; drawn head to chest 59° at most, 0 reversals. Motion data unchanged. |
| Network and storage | Full bench diff read (382 lines); every long line is picture data; search of the page without its pictures | None. The 14 new or changed embedded pictures decoded and looked at. |
| Switches | Every pair of switches in all four drawing modes, Before / After now also in Parts, paused and playing | 2,156 cases, 0 errors, 0 network requests. 220 random presses while playing and the keyboard: 0 errors. |
| Pictures | The five generated originals; 150 captured frames in nine grids, old beside new on twelve frames | Below. Grids in `/mnt/project-files/art-anim/a2-fix1/`. |

Not rechecked by me: the builder's reassembly (11.37%), coat mesh, grip and height figures, and anything at 12 px.

## What I see

**The coat is one garment now.** It is one picture per view, bent in 32 strips from shoulder to hem by the bench's own code. No waist line in any frame I captured, no gap at Swing F52, and it hangs open over the waistcoat as in the neutral picture. Coat on and off is still one switch.

**The other four faults.** Front view: neck, shirt collar and waistcoat fill the place where the hollow was. Trousers: one gather at the knee. Hands: a fist closes over each rung and round the club. Near and far: the far arm, leg and boot are darker.

**What is still wrong, most visible first.**

1. The far sleeve is darkened so much (to 73%) that it reads as a different, maroon cloth, most of all in the front view (Turn around F17 to F22, Look behind F45 to F80), where neither arm is really the far one.
2. Draw and Stow: the sleeve crosses in front of his whole face for about ten frames (Draw F14 to F27, Stow F30 to F39). His face disappears behind his own arm.
3. Turn around F17 to F21: a shoulder edge shows and the body changes angle in visible steps.
4. Walk F82: the two boots still sit almost on top of each other.
5. His hands rest at the coat's edge rather than in pockets; the pocketed slouch of the mannequin is weaker.
6. Height in Walk and Flinch is outside the band for the mannequin as well as the parts, so it comes from the accepted poses and not from the paint.

## The question the round had to answer

Can the bench's own player bend a picture well enough, or do we need a tool such as Spine? On what I see, the own player is enough for a coat. That is one garment on one character; skirts, cloaks and creatures with tails will test it again.

## Rules D1 to D5 against what I saw

The builder marks every move as passing all five. I agree on D1 (one garment), D2 (nothing hollow) and D4 (a hand holds what it touches). On D3 (near and far told apart) I would mark the front views as a miss in the other direction: told apart too strongly. D5 I did not measure.

## Assumed, not decided

The coat is a swappable item; side view in play; a plain one-handed stand-in weapon on the back; rules D1 to D5 are the planner's and become standing rules only if the director wants them.

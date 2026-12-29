# ART.A2 FIX-1 · make the painted parts read as one drawn man

**Goes to:** the EXISTING ART.A2 Codex conversation. **Branch:** `stage/art.a2-drawn`, continue from `8f06958` after merging `claude/project-thread-yin6js` (for this file).

## Fun question

When the painted veteran walks, turns and swings, does he read as one drawn man in a coat, or as cut pieces moving together?

## What the director decided

On 2026-12-29, after the bench with both ways: **"Painted parts, fix the joins first"** (decision card). Characters are built from painted parts on the accepted skeleton. Drawn frames get no further work; keep them in the bench as a comparison.

The faults below are the planner's review findings ([REVIEW.md](REVIEW.md)), not the director's notes. The motion is accepted and does not change in this round.

## Scope, in this order

1. **The coat is one garment.** Today it is a jacket tile and a skirt tile with a hard line at the waist, and a gap opens at Swing F52. Replace this with one whole coat picture per view (side, three-quarter, front) that bends along the line from shoulders through hips to hem, so that there is no cut at the waist. The usual way is a mesh: the picture is split into small pieces whose corners follow more than one bone by weight. Build that in the bench's own player. The existing hem lag keeps driving the lower part. Coat on and off must still be one switch.
2. **Front and three-quarter views.** No dark hollow between the lapels: neck, shirt collar and waistcoat show there. The arms start under the coat's shoulders and overlap the body; they are not two tubes beside it (Turn around F17 to F22, Look behind F45 to F80).
3. **Trousers.** One gathered fold per leg, at the knee. Today thigh and shin each carry a puff and the two stack and slide.
4. **Hands.** A hand that holds a rung (not the open hand as a hook, Sequence F1616 to F1640), and a grip on the club with fingers and thumb round it (not a mitten). Hand size as in the neutral picture.
5. **Far side reads as behind.** The far arm, far leg and far boot are a step darker than the near ones, so the two boots stay apart when they pass (Walk F34 and F82) and at the front view (Turn around F18).
6. **Eyes lead, if budget remains.** Two or three pupil positions per head view so the eyes move before the head in Look behind and Turn around. If this is skipped, say so.

At most **8 generations** in total, built-in image tool only, no keys, no paid tools. Record every picture and prompt in `art/anim/source/SOURCES.md` as before.

## Bench

In Parts mode the Before / After switch shows the A2 parts beside the FIX-1 parts on the same frame. Everything else stays.

## Rules for every drawn move (proposed by the planner; report as a table of rule against move)

- **D1 One garment is one piece** in every frame: no line, gap or step where it was cut.
- **D2 Nothing is hollow:** wherever two parts part, something painted is behind them.
- **D3 Near and far are told apart** by tone, in every view.
- **D4 A hand holds what it touches:** rung, club, pocket.
- **D5 He matches his neutral picture** when standing in the neutral pose.

The ten motion rules in [MOTION-RULES](../ART.A1/MOTION-RULES.md) still apply and are reported as before.

## Checks

- Every ART.A1 script check still passes with no change to motion data; the full switch matrix has zero errors and zero network requests.
- Painted joints: zero gaps, as before, now including every mesh edge of the coat.
- Reassembly against the neutral side picture with neutral arms: silhouette difference at or below 12% (it was 27.75%).
- Height: report the same measure for the mannequin and for the parts on Walk and Flinch, so we can see whether the paint or the pose causes the miss. Do not rescale the skeleton.
- Contact sheets at 360 px, coat on and off: Idle F0, Walk F24, F34 and F82, Swing F38, F52 and F74, Turn around F17 to F22, Look behind F60, Sequence F1616 to F1640. Sheets at 60 and 12 px for Idle, Walk, Swing and Turn around.
- `npm run docs:check`.

## Report

What bends the coat and how well: say plainly whether the bench's own player is good enough to carry on with, or whether the remaining faults are ones a tool such as Spine exists to solve. That answer decides the next stage. Then the usual: what changed, what was checked and how, each figure above, the two tables, what is still wrong and where to look.

## Out of scope

`src/`, any change to motion, new drawn frames, other characters, weapon sets, installing an animation tool, paid tools.

## Assumed by the planner (not decided by the director)

- That bending one coat picture removes the waist line. Sources for this being the usual method: Spine's guide, "Weights allow bones to deform attachments automatically as the bones are manipulated" (https://esotericsoftware.com/spine-weights), and Juan Linietsky's Godot article (https://godotengine.org/article/godot-gets-2d-skeletal-deform), both fetched 2026-12-29. Applying it in our own player is untested.
- The 12% reassembly figure and the limit of 8 generations.
- Darker far-side limbs as the way to separate near from far (the planner's own knowledge, not fetched).
- Rules D1 to D5.
- Side view in play, the coat as a swappable item, a plain one-handed stand-in weapon carried on the back.

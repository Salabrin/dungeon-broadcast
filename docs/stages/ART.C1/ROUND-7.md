# ART.C1 round 7: rooms that read as hand-made, and the gatekeeper again

Concept work. Nothing under `src/` changes. Same builder conversation, same branch `stage/art.c1-concept`.

## What Gilad said about round 6 (his words, 2026-12-29)

- The veteran's model sheet: love, and "Approved, this is him".
- Every squatter, guard, rat, slime and bat: love. Both prop sheets: love.
- Gatekeepers: Key breaker fine, Tea drinker fine, Gatehouse no. He gave no reasons.
- All three places: fine. "Close; one more round on the rooms with my notes".
- "Overall these are getting there, my main issue is that these read very much like AI generated assets. I'm wondering if we can do some research into why that is and try to address it so everything looks more handmade"

## The planner's reading (the brief for this round)

The research, with sources and measurements: https://claude.ai/artifact/JSbJ8iwCwcgC9hqx5pH94q

- **The rooms are detailed, lit and polished evenly, everywhere.** That is the sign trained artists name first. Measured, none of the three rooms has one quiet square; the games he loves keep a tenth to two thirds of the picture quiet. The props he loved sit on plain ground and measure 31 percent quiet.
- **The earlier briefs and prompts asked for it**: "fuller", "fine detail", "elaborately carved". This round asks for the opposite in most of the picture.
- **Each kept room was the fourth to eighth repaint of itself.** Repaints add finish. Prefer a fresh painting from a better instruction over a chain of corrections; two corrections at most.
- **A filter cannot fix it.** The planner tried calming the dark areas by script. It turns paint into blur, which is itself a sign. Quiet areas must be painted flat with crisp edges.
- **The gatekeeper** (the planner's guess, he gave no words): every smaller enemy he loved is a somebody with a job and one joke. The gatekeepers were monsters first.

## The seven rules for a room

1. **A detail budget.** Name one or two places the eye should land. Detail and texture go there. At least a quarter of the picture is quiet: plain wall in shadow, bare floor, painted flat with crisp edges, never blurred or hazed.
2. **Planned light.** The brief fixes how many lights there are and where. Nothing else glows: no candle in every arch, no shine on every edge. Darks join into a few large shapes.
3. **No mirror and no even rhythm.** Uneven spacing, one-off objects, repairs, a weight to one side.
4. **Ornament earns its place.** No carved faces, gilded panels, statues or scrollwork by habit. Each object has a use and an owner.
5. **A chosen palette**, given below, with one accent. Not lamp orange on stone blue by default.
6. **A visible hand.** Uneven line weight, lines that are not ruler-straight, brush marks left in, edges lost in shadow. Not glossy.
7. **Our own pictures are the style reference**: `round6/source/w1.png` and `w2-v3.png` (how materials and outlines are painted) and `round4/source/m3-v3.png` (depth and calm). State each reference's role in the prompt. Do not name a studio, game, film or artist.

## What to make

Built-in image generation and scripts only, no hand edits, prompts and rejected attempts in `SOURCES.md`, AGENTS.md content limits. Construction rules from round 6 still hold.

### Step 0: the measuring script

`art/concept/round7/measure.mjs`, printing three numbers for any picture:

- Reduce the picture to 600 pixels wide by area averaging. Brightness is 0.299 R + 0.587 G + 0.114 B, from 0 to 255.
- For each pixel, change = the absolute difference to its right neighbour plus the absolute difference to its lower neighbour.
- Cut into squares of 24 pixels from the top left, whole squares only. **Quiet** is the share of squares whose mean change is under 4. **Busy** is the share over 12.
- **Mirror** is the correlation between the picture reduced to 64 by 32 greys and its own left-right mirror image.

Reference figures, from the builder's own script on 2026-12-29 (exact area-weighted averaging):

| Picture | Quiet | Busy | Mirror |
| --- | --- | --- | --- |
| `round6/source/x1-v4.png` | 0.0% | 94.5% | 0.562 |
| `round6/source/x2-v4.png` | 0.3% | 81.7% | -0.025 |
| `round6/source/x3-v8.png` | 0.0% | 74.5% | 0.929 |
| `round4/source/m3-v3.png` | 10.0% | 54.0% | 0.299 |
| `round6/source/w1.png` | 33.8% | 47.3% | 0.337 |

The planner's first table differed by up to five points on the last two. The cause was the planner's tool, which reduced pictures with an approximate box filter, not exact area averaging. The builder's script follows the written method and is the one that judges this round. Step 0 is passed.

**The gate for every room picture this round: quiet at least 25%, busy at most 50%, mirror at most 0.6.** A picture that fails is not shown as a pick; it is listed as rejected with its numbers. Passing the gate does not make a picture good. Look at it and say whether it still reads as generated, and why.

### Sheet Y: the clan hall, four ways

One place, the west end of the clan hall, on the same plan as round 6 (`round6/layout/plan-x2.png`), so the four methods can be compared. Common to all four:

- **Eye lands on**: the clan's camp on the lower landing, then the tall window.
- **Lights, three and no more**: the window (cold, the main light, upper left), one hanging lamp over the camp, one lamp by the door at the bottom left. The far hall goes dark and plain with distance.
- **Quiet areas**: the far hall, the wall under the landings, the vaults overhead.
- **Palette**: grey-violet stone, near-black shadow with a little violet in it, dark oak, cold pale window light, one warm lamp colour, and the clan's red as the only accent. No gold.
- **Fire**: the camp cooks on a brazier standing on a stone slab, not a fire on timber.

1. **Y-A, rules only.** One fresh painting from the plan and the references under the seven rules.
2. **Y-B, value plan first.** A script draws the place from the plan in four flat greys: the darks as large shapes, the three lit areas as lighter shapes, walkable surfaces as mid lines. Keep it as `layout/values-x2.png`. The painting is made over it and must keep its shapes. Report the correlation between the painting and the value plan, both reduced to 64 by 32 greys.
3. **Y-C, built from layers.** The way the game will build a room. Generate separately, each alone on plain grey like the prop sheets: a quiet far wall for the whole place; the structural pieces (landing with its braces, ladder, stair, bridge section, pillar, door, window). Reuse props from `round6/source/w1.png` and `w2-v3.png` and squatters from `v1.png`. A script cuts each piece from its grey, places it at the plan's positions, and draws the light itself: one dark layer multiplied over everything, opened by the three lights, with contact shadows under things. Keep the script as `layers.mjs`.
4. **Y-D, simplified repaint.** Take `round6/source/x2-v4.png` and repaint it once under the seven rules, removing ornament and extra lights, changing nothing in the layout.

### Sheet Z: the gatekeeper, three new ways

Same size and manner as round 6 sheet V (5 by 6 steps, beside the veteran's silhouette, on plain grey, with the far-zoom strip). Each is a somebody with a job and one clear joke, a real threat, never cute, on its chain. Three different ideas, for example: a huge doorman in a uniform far too small for him, with a list; a giant toll-taker with a strongbox strapped to his chest and a hand held out; a retired arena champion gone to seed, still wearing the belt. Show round 6's Key breaker beside them for comparison.

### Pick sheets (the script, extended)

- `pick-handmade.png`: round 6's clan hall as the control, then Y-A to Y-D at the same size, each with its three numbers printed beside it, a quarter-size copy, and the plan check overlay as in round 6.
- `pick-gatekeeper.png`: sheet Z.

## Where it goes

`art/concept/round7/`: `source/`, `layout/`, `checks/`, `measure.mjs`, `layers.mjs`, `pick.mjs`, the pick sheets, `SOURCES.md`.

## Out of scope

The barracks and the boss chamber (they follow once a method is chosen), the veteran, the other enemies, props, anything under `src/`, the shared documents, a pull request.

## Assumed by the planner (say if any is wrong)

1. The palette and the three lights for the clan hall are the planner's choices for this test, not a decided look for the hall.
2. The gate numbers are set from pictures he loved (the prop sheet, Darkest Dungeon, Hollow Knight). They are a floor, not a target.
3. The three gatekeeper ideas are the planner's inventions; any may be replaced by a better one with the same shape of idea.

## Results

**Verdict**: not shown yet

### Builder's comparison

[Hall, control and checks](../../../art/concept/round7/pick-handmade.png) · [Gatekeepers](../../../art/concept/round7/pick-gatekeeper.png) · [All measurements, references, prompts and rebuild instructions](../../../art/concept/round7/SOURCES.md)

I would take **Y-B** forward for the drawing and **Y-C** for the positions. At quarter size my eye goes to the cook, then to the window in B. The spoon, dropped mug and dry cuts around the window suggest someone chose where to spend their time. The black under the landing lets that small gesture carry. C has more quiet squares but looks more mechanical.

I reran the five controls after updating the expected figures in `measure.mjs`. They match the table above. The area weighting, thresholds and mirror test are unchanged. All four room picks pass. The old hall is shown only as a control. The rightmost column compares each B attempt with the same [four-grey study](../../../art/concept/round7/layout/values-x2.png) at 64 × 32.

| Hall or study | Quiet | Busy | Mirror | With study |
| --- | ---: | ---: | ---: | ---: |
| X2 control | 0.3% | 81.7% | -0.025 | |
| A1 rejected | 56.3% | 24.3% | -0.146 | |
| A2 pick | 62.3% | 16.7% | -0.162 | |
| Value study | 71.0% | 2.7% | 0.046 | |
| B1 rejected | 62.7% | 8.0% | -0.138 | 0.827 |
| B2 rejected | 53.0% | 26.0% | 0.011 | 0.867 |
| B3 pick | 54.0% | 18.0% | -0.025 | 0.866 |
| C first assembly rejected | 75.3% | 6.3% | -0.233 | |
| C second assembly pick | 72.0% | 6.0% | -0.259 | |
| D single repaint | 43.7% | 14.0% | -0.067 | |

### What still gives it away

- **A, two fresh paintings.** The first broke the lower landing and put supper on the ground. The second has a clear slab and two ladder openings. The matching diners, even posts and thin bridge balanced on a ladder still look generated. The far half feels empty and the window competes with the camp.
- **B, three fresh paintings over one study.** One extra request exceeded the five-reference limit and produced no image. The first painting left the bridge floating. The second scored slightly better than the third against the study but broke the walk under two oversized cooks. The third feels most drawn by hand. Its tidy repeated stairs still look generated and have no convincing support. The bridge sits high, the door is right of its mark, the long beams need better bearings and the pale window reads warm.
- **C, nine separate generations, two script assemblies.** A rear wall, seven structural parts and a pot on a brazier and slab. The first assembly sampled the small cast poorly. The second places the walks, door and ladder openings closest to the guide. The treads differ from the drawn steps, the stair is hard to see and the window can win first glance. The two identical lamps, repeated knees, bright metal and sharp cones make the layering obvious. The reused squatters look busy beside the simpler masonry.
- **D, one repaint.** The cooks' argument survives at small size. The regular bands across the bridge, soft patches behind both lamps, lost joints and incomplete arch make it look generated even with the ornament gone. The slab is no longer legible. The stair starts and ends left of its guide. I would drop this method.

### Gatekeepers and checks

One generation gave all three chained workers. **Z1** reads fastest because the glove says stop even when the list is just a line. **Z2** has a strong demand for payment up close but the box becomes a dark square at 31 × 37. **Z3** keeps the punch and loses the joke about the belt tied with string. All three have very similar boots and the same short length of loose chain. No anchor is visible. The sheet fits each figure and gear to the same 5 × 6 steps as Key breaker beside the veteran's 0.85 × 1.95 profile.

I inspected both boards, the room originals and all four plan checks. The 16 generated files match their originals. Rebuilding the study, composite, overlays and boards left all 26 PNG hashes unchanged. These are still images. Movement, collision, the chain in use and the director's choices are open. The palette and lights remain test choices.

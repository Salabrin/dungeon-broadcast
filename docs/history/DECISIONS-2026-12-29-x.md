# Decisions moved out of the live file, 2026-12-29 (x)

## P1.20, what she sees

- The live line of 2026-12-28 ended: "The brief's assumptions ([research](../reference/RESEARCH-2026-12-28-sight.md)) go to the builder as written, for him to judge by playing; the cone's numbers and planks stopping sight are still guesses." Still true; shortened to make room.
- 2026-12-29, 2:53 PM, his words: "I'm not seeing any changes to sight lines". The play link opens on the old floor, which the stage does not touch; the proving floor is behind the Test mark. Planner's fault for not saying so plainly in the hand-over.
- 2026-12-29, 2:58 PM, his words in full are in [PLAY-1](../stages/P1.20/PLAY-1.md).
- Planner's reading of "the closest known location at a walking distance": the known place she can walk to that is nearest the pressed spot, where nearness does not pass through a wall or floor she has seen. Counted against three other rules in PLAY-1.
- The brief's assumption 4 (a press in the dark goes to the nearest known place, after NetHack's travel order) is replaced by that rule, and assumption 7 (walking bodies are not gone round) by "go round when a body stops her, or wait and try again".

## Art, round 11: his words (2026-12-29, 3:06 PM, art conversation)

```
ART ROUND 11 ANSWERS

AC. The richer kit and two rooms:
  LOVE
  - The six new sheets
  FINE
  - AC1, the clan hall from the richer kit: Better. Some of the background (specifically the arches) look stretched and warpped, there's still some joint issues - for instance the flags, they're anchored half on one plane half on another plane in a way that doesn't work physically and breaks the illusion. The big arch on the left with the bars isn't centred to its arch. There's a break in the wood where the ladder comes up that breaks the timber in a way that doesn't make sense, the disconnected part would just drop. Also why do we need this break? Just have the ladder come all the way up to the top.
  - AC2, the barracks from the same kit: Same issues as above, here you can see that the smaller portal in the top right section looks warpped and stretched, not centered correctly, and leads from the middle of the wall to a ground floor as if it's walkable and not a window

CHOICE 1, ONE WORLD: Closer, but still blue stone behind and orange wood in front
CHOICE 2, PLACEMENT AND SENSE: Mostly, some things are still wrong
  Still wrong: Added info above
CHOICE 3, RICHNESS: Rich enough; this is the approved look
CHOICE 4, NEXT: One more room round first

Anything else: -
```

Superseded in the live file: the look "is not approved yet (\"too plain and flat\")" (round 10).

As reported by the art conversation (not his words): the round 11 brief and fifteen room rules are on `claude/project-thread-yin6js` at `500d1c9`; the concept draws one continuous ladder and frames any gap.

His correction, 3:09 PM (art conversation), to the art conversation's reading that this was about where ladders go: "The first read is right the second isn't, what I meant is don't have a break in the wood just have the ladder come all the way up to the top, the gap for a ladder is not a real thing in the world". So it is a drawing rule: a timber floor is never cut for a ladder. The ladders stay where the plans have them.

For the space work (planner's note, nothing decided): P1.20's sight rule lets her see through a thin floor in a gap one hatch wide where a ladder ends on it, and without that gap she cannot see a way down from the gallery. If floors are drawn whole there, the picture and the sight rule disagree. To be settled when the art reaches the proving floor: either the rule gives sight another reason (she sees down the ladder itself), or the opening is drawn as a framed hatch.

## Art: the painted veteran after its first fix round, his words (2026-12-29, 5:10 PM, art conversation)

```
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

There are a lot more of these issues but I think the thrust is clear, do another frame by frame pass and look for these layering, proportions, attachment, joint, angles, issues.
```

As reported by the art conversation (not his words): this is about `stage/art.a2-drawn` at `18c9535`; the method stands and the construction is rebuilt in ART.A2 fix round 2; his words and a standing list of drawing rules are on `claude/project-thread-yin6js` (`docs/stages/ART.A2/PLAY-FIX-1.md`, `DRAWING-RULES.md`). Nothing in `src/` or on the play link changed.

## Art: the painted veteran after its second fix round, his words (2026-12-29, art conversation)

6:46 PM:

```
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


Still loads of layering, angles, clipping issues.
```

6:47 PM: "The physics based movement also applies to the coat. Might be better to not have pockets and that type of interaction with it for now"

6:47 PM: "And hair"

Shortened in the live file to make room: the rooms as painted "read very much like AI generated assets"; he wants them "more handmade" (round 7).

As reported by the art conversation (not his words): this is about `stage/art.a2-drawn` at `8f46005`; fix round 3 is briefed on `claude/project-thread-yin6js`, side view only; a card is open with him on whether turning round is a plain flip or the drawn turn.

## Art, round 12: his words (2026-12-29, 6:59 PM, art conversation)

```
ART ROUND 12 ANSWERS

AD. Four new sheets and two rooms:
  NO
  - The four new sheets: The blue wood on the crates, bedsm and barrels, looks odd. I understand the reasonig but it's not working
  - AD1, the clan hall with the faults mended: The materials are all over the place now, too many colors, textures, seams, etc. 
  - AD2, the barracks with the faults mended: Same issues with the ladder as before, why don't they  go all the way to the top? Also same issues with the background materials and colors, doesn't look humogonous

CHOICE 1, THE FAULTS I NAMED: Mostly, some remain
  Still or newly wrong: -
CHOICE 2, ONE WORLD: Better, but the way it was done looks wrong
CHOICE 3, THE GATE: Either; it is only a concept room
CHOICE 4, NEXT: One more room round first

Anything else: -
```

The live line stands as it is: the rooms' richness is approved, front and back are not one world yet, and another room round comes first.

As reported by the art conversation (not his words): room rules 3, 12 and 13 are sharpened on `claude/project-thread-yin6js` at `a9b484e`. Its reading of the ladder note is now that no floor of any material is cut, holed or hatched for a ladder and the ladder's sides reach the walking surface; it assumes the kit's stone drifted too blue and that grey stone mends the split.

For the space work (planner's note, nothing decided): with that reading the clash with P1.20's sight rule covers every thin floor a ladder ends on. Still to be put to him once, when the kit and the proving floor meet.

## Art, round 13: his words (2026-12-29, 9:41 PM, art conversation)

```
ART ROUND 13 ANSWERS

AE. The hall in grey and blue, and the barracks:
  LOVE
  - AE2, the barracks in grey stone
  FINE
  - AE1, the clan hall in grey stone: This is OK with the exception of the way the arches are laid out. Look at some references and fix it, it looks stupid to have 3 different width of arches randomly
  NO
  - AE1-B, the same hall in last round's blue stone

CHOICE 1, THE STONE: Grey, as in AE1
CHOICE 2, THE WALL AND MATERIALS: Yes, this is right: one material, and rich enough
  Still or newly wrong: -
CHOICE 3, THE LADDERS: Yes, this is what I meant
CHOICE 4, NEXT: One more room round first

Anything else: -
```

Superseded in the live file: "front and back are not one world yet" (round 11). Shortened there to make room: worn things never carry who a character is ("removable/switchable equipment", round 5).

As reported by the art conversation (not his words): "the ladders" he confirmed are drawn with no floor cut or holed and the ladder's sides reaching the walking surface; a new room rule 16 (architecture keeps a rhythm) and the round 13 brief are on `claude/project-thread-yin6js` at `6eab511`; that equal bays are the order he wants is that conversation's assumption.

For the space work (planner's note): his "Yes, this is what I meant" on the ladders makes the clash with P1.20's sight rule real for every thin floor a ladder ends on. To be put to him once when the kit and the proving floor meet.

## Art: the painted veteran after its third fix round, his words (2026-12-29, 10:13 PM, art conversation)

```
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

For the stick holster, find references and give me options that are executable with our workflow and usable for a wide variety of weapon types 

Also, how are going to handle facial expressions?
```

Decided in it, kept here because the live file is full: a move may hide his face. The live line ("the painted veteran is not accepted yet") stands.

As reported by the art conversation (not his words): this is about `stage/art.a2-drawn` at `1fe02e5`. Asked by him and open there: how a put-away weapon is carried for many weapon kinds, and how faces change expression. That conversation reads his turn notes as wanting the drawn turn mended, not a flip, and closed its own card that way.

For the space work (planner's note): if a drawn turn of about forty frames reaches the game, whether her sight swings round with her body is a rules question to put to him once at that stage. Today she faces about, and her cone with her, in one tick.

## Art: how a put-away weapon is carried (2026-12-29, 10:24 PM, art conversation)

He chose "On his back, lying against it" on the card "Choose how the veteran carries a weapon that is put away". Beside it the card said: "One anchor on his chest carries every kind of weapon, held by a short keeper on his strap. Draw and stow stay as they are."

Shortened in the live file to make room: ART.1 is not accepted ("we went into production too quickly", 2026-12-28).

As reported by the art conversation (not his words): no holder art per weapon; still assumed there are a short keeper on the chest strap, a rest angle of about 20 degrees, and the weapon passing behind the hair. Options and references are on `claude/project-thread-yin6js` at `e882542`.

## Art, round 14: his words (2026-12-29, 10:53 PM, art conversation)

```
ART ROUND 14 ANSWERS

AF. The hall with four arches and with six:
  LOVE
  - AF1, the hall with four wide arches
  NO
  - AF2, the hall with six narrower arches

CHOICE 1, THE ARCHES: Yes, the arches are right now
  Still or newly wrong: -
CHOICE 2, HOW MANY ARCHES: Four wide arches, as in AF1
CHOICE 3, NEXT: One more room round first

Anything else: This is looking good, the only thing I'm missing now is some depth. The scene looks extremely flat, with an almost orthographic perspective - I want the world to feel a bit more alive, to make it feel like it's more of a real chamber/room
```

Not added to the live file, which is full: the clan hall has four wide, equal arches; the rooms still want depth, and another room round comes first.

As reported by the art conversation (not his words): room rule 17 and the round 14 brief are on `claude/project-thread-yin6js` at `e21c415`; the round shows the hall as it is with relief and air, and also seen a little from above so that floors and decks show a band of their top.

For the space work (planner's note, nothing decided): if he picks the view from a little above, a drawn floor has depth where the rules have a line. Where feet, dropped things and a press on a floor's band land would then need one rule; to weigh only once he has chosen.

## Art: turning about (2026-12-29, 11:23 PM, art conversation)

He chose "Fix round, turn around by flip" on the card "Choose the next step for the painted veteran after FIX-4". Beside it the card said: "FIX-5 mends the hand swaps, palms, feet and cut edges; turning around mirrors him with the head leading."

So the painted veteran after its fourth fix round (`stage/art.a2-drawn` at `763ad40`, as reported by the art conversation) is not accepted yet, and turning to face the other way is a mirror of the side view with the head leading. The drawn turn gets no more work; looking behind keeps its drawn views (as reported).

For the space work: this matches the rules as built (she faces about, and her sight with her, in one tick), so the planner's question above about sight during a long turn falls away.

Shortened in the live file to make room: "concept art first" after ART.1 (2026-12-28).

## Art, round 15: his words (2026-12-30, 12:04 AM, art conversation)

```
ART ROUND 15 ANSWERS

AG. The hall given depth two ways:
  LOVE
  - AG2, the same room seen a little from above
  FINE
  - AG1, straight on, with thickness, shadow and air

CHOICE 1, THE DEPTH: Seen a little from above, as in AG2
  Still or newly wrong: -
CHOICE 2, SHAPES CLOSE TO THE CAMERA: Keep them, soft as they are
CHOICE 3, HOW ALIVE: About right
  What should move or stop: -
CHOICE 4, NEXT: Go on: paint over a real game screen in this treatment, carrying my notes

Anything else: This all looks fine, I think what I would like to see more of in the future is backgrounds that also give a sense of scale and depth but we'll have both types so let's move on to trying to create an actual scene now
```

Shortened in the live file to make room: rooms must look "more handmade" (round 7; the kit of parts answers it).

As reported by the art conversation (not his words): the room concept rounds are over; next is ART.C2, one close screen and one far block of the normal floor rebuilt in the approved look on the game's own plan, pictures only, nothing under `src/`.

For the space work (planner's note, nothing decided): seen a little from above, a drawn floor shows a band of its top where the rules have a line. Where feet stand, where dropped things lie and where a press on that band lands need one rule when this look reaches the game. He also wants, later, some places whose backgrounds give "a sense of scale and depth": one more kind of area for the generator's list.

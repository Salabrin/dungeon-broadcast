# P0.1: First round of play notes

Fun question: with real forks, risky scouting and a pickaxe that runs out, does the player now face choices where both options are tempting?

Builder: Codex. Branch: `stage/p0.1-play-notes`. Read AGENTS.md and docs/WORKFLOW.md first. Source of this stage: Gilad's notes after playing P0 on 2026-12-08, quoted under each item.

## Scope

**1. Wheel zooms.** *"Scroll wheel should zoom in/out."* The wheel zooms towards the pointer, from "whole floor fits" to about 1.6×. Dragging pans in both directions when the view is zoomed in. "Find Mara" still centres on her. Pinch on touch is out of scope.

**2. Mara must use doors and ladders.** *"Character sometimes moves between zones in illegal places (i.e. doesn't use the ladder)."* The rules are right: every step follows an edge. The drawing is wrong. `heroPos()` in `src/view/FloorScene.ts` slides her in a straight line between the two rooms' standing spots, so on a ladder edge she passes through the floor at 30% of the room's width while the ladder is drawn near the right wall. Make the walk three legs: to the door or ladder, through it, to the standing spot. Take the door and ladder positions from the same numbers that draw them (LEARNINGS IL-4). This is view only; `src/sim` does not change for it.

**3. The pickaxe wears out.** *"Pickaxe should have a limited amount of uses."* A basic pickaxe opens 2 walls, then breaks. A floor has 3 cracked walls, so the player chooses. Show uses left wherever the pickaxe is shown. Tools need a small record (kind, uses left) in place of a bare name. Better pickaxes and repair are later stages; leave room in the data, build nothing for them.

**4. Scouting can go wrong.** *"Scouting should have a chance to trigger the encounter instead."* When a scout finishes on a room with enemies, there is a chance they notice: 20% at scouting skill 0, then 15%, 10%, 5%. If they notice, Mara is pulled into that room, the enemies strike first, and the fight runs as normal (retreat allowed). She learns nothing from that scout. Quiet rooms never trigger. Add a log line and a visible beat so it does not read as a bug.

**5. Camps restore faster.** *"Health/stamina should restore faster at camp (at least until we have more systems we engage with)."* About three times faster: a full rest takes roughly 12 seconds, not 35 to 40. Numbers in `src/sim/rules.ts` only.

**6. Searching a room.** *"I'm wondering if it should be possible to 'search room' for a chance to find extra loot."* Gilad said yes to this design on 2026-12-08 ("Yes, with room marks"). The numbers below are assumed and can be tuned.
- Each cleared room can be searched once. It takes 6 seconds and 8 stamina.
- On clearing, a room shows one of three marks: bare (10% chance of a find), ordinary (30%), cluttered (60%). The mark is what makes it a choice and not a button to press everywhere.
- A find is supplies, a piece of gear from that room's level, or a second pickaxe (rare). Searching grows a searching skill through use, the same way scouting does; the skill adds to the chance.
- It pays out once (WORKFLOW, "anything that pays out").

**7. More forks.** *"I want more forks, the level is feeling a little linear now."* Today a floor is one spine with stubs: about 10 rooms have three or more exits but 8 or 9 are dead ends, and there is only ever one way forward. Change `src/sim/floorgen.ts` so that:
- Between the lift and the gate hall there are at least two stretches where the route **splits into two ways forward that later rejoin**, each way at least 3 rooms long.
- The two ways differ visibly once scouted: one is shorter and about a level harder, the other longer and easier, or one holds a cracked wall or a supply room. Level should no longer come from distance alone.
- Dead ends drop to 5 or fewer per floor and each holds something (gear, supplies or a cracked wall).
- The floor stays 14 by 3, about 32 rooms, with the gate hall on the far right and a single way in to it. Ladders stay the minority of links.

## Out of scope

Audience and viewers, parties, a second floor, better pickaxes and repair, stealth as its own skill, art and sound, any change to how fights resolve.

## Depends on decisions

DECISIONS 2026-12-08, the P0.1 lines. No open questions.

## Checks

- Rules: new tests for pickaxe uses (third wall refused, with its own reason shown on the button), the scouting trigger (forced by seed or by an injected roll: enemies strike first, no estimate learned, quiet rooms never trigger), faster rest, searching pays once, and floor shape (for 30 seeds: two split-and-rejoin stretches, dead ends ≤ 5, every open room still reachable, pickaxe reachable without digging).
- `npm run bot 30` before and after, both players, pasted into this note. The careful player must still finish every floor. Teach it the new rules (limited digs, searching) or say why not. Watch minutes per floor: if faster rest drops it below about 10, say so; do not re-slow other numbers without asking.
- `npm run shot`: add a step that walks a ladder edge and captures mid-climb, and a zoomed-out capture of a mid-game floor. Read the PNGs. Zero console errors, clock 1.00x.
- A save made by the P0 build must either load or be refused cleanly and replaced with a new floor (the tool record changes shape).

## Deliver

Push the branch, fill in the section below, and report. Do not merge. The planner reviews the branch, republishes the play link (only the planner can), updates STATUS and tells Gilad the build stamp and what to try: take a fork on purpose, get caught scouting once, run out of pickaxe.

---

Built: 2026-12-08, all seven items on `stage/p0.1-play-notes`. Verified footer `4cf9601 (2026-12-08 14:18 UTC)`. Search was the last gameplay addition.

Results:

- 22/22 rule tests passed, including the two independent forks on 30 seeds, enemy first strike, tool wear, camp rest and one search payout across retreat, knock-out and reload. Production build and documentation checks passed.
- Chrome at 1× measured 1.00× with zero console errors. Inspected all 12 PNGs in `artifacts/shots/2026-12-08T14-20-06-596Z/`, including Mara on the ladder, the zoomed-out floor, 420 px phone view, scouting ambush and third-wall refusal. A real P0 save started a fresh 32-room floor. A P0.1 search survived reload. A separate 60-second run through real controls cleared two rooms, searched once and returned to camp.
- The careful bot spends its picks on nearby walls and searches cluttered rooms with stamina in reserve. Its runs took 10.3–18.8 minutes. The rushing bot still goes straight for the gate. Its average includes runs stopped at 240 minutes.

Before, 30 seeds:
```text
careful: 30/30 finished | minutes 15.7 | level 6.6 | knockouts 0.1 | cleared 30.4/31.0 | scouted 30.8 | camps 5.1
rush: 1/30 finished | minutes 234.5 | level 5.5 | knockouts 239.7 | cleared 13.6/31.0 | scouted 0.0 | camps 1.0
```

After, same seeds:
```text
careful: 30/30 finished | minutes 13.1 | level 6.1 | knockouts 0.3 | cleared 30.2/31.0 | scouted 28.5 | camps 4.9
rush: 1/30 finished | minutes 237.1 | level 3.7 | knockouts 385.8 | cleared 7.7/31.0 | scouted 0.0 | camps 1.0
```

Known wrong: phone inventory and logs require scrolling. The full-floor view hides small map labels; select a room or zoom in for details. Playtesting still needs to establish whether both routes feel tempting.

## Planner review (Claude, 2026-12-08)

Reviewed at `b279f63`, by reading the diff and re-running every check on a clean install. Published to the play link with footer `b279f63 (2026-12-08 14:48 UTC)`.

- Reproduced: 22/22 tests, type check, docs check, bot 30 seeds (careful 30/30 at 13.1 minutes, rush 1/30), clock 1.00×, zero console errors, 12 screenshots read. Codex's numbers hold.
- All seven items are present and match the brief. Rules stay in `src/sim`, text in `strings.ts`; the view awards nothing. Good catch outside the brief: a dug wall between two rows now becomes a ladder.
- Finding 1, floor variety: the generator always lays a straight 14-room corridor on the middle row, two side loops and three sealed one-room stubs. 200 seeds give 8 outlines. It meets the brief as written; the brief did not ask for variety. Likely the next thing Gilad notices.
- Finding 2, the fork as a choice: the careful bot clears 30.2 of 31 rooms, so nothing yet makes a player give up one way. Whether that matters is the stage's fun question and is Gilad's to answer by playing.
- Finding 3: search gear can duplicate what Mara owns. Small.
- Finding 4: a search is refused when stamina does not cover the walk plus the search (`searchStamina`). Sensible; it was not in the recorded assumptions, so it is noted here.
- Not checked: the published link opened inside claude.ai; the same files were tested served locally.

Verdict: accepted by Gilad on 2026-12-08 ("Stages so far are accepted"). Merged to main.

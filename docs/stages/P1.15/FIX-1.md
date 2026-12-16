# P1.15 fix round 1: the guard learns who beat her, one search rule, and five tests of the old catalog

For the builder's EXISTING conversation. Branch `stage/p1.15-room-layouts`, on top of `76f72f9`. The checkpoint stopped where the brief told it to, and its numbers hold: I rebuilt it and reran the tests (510 of 518, the same eight) and the automated players (the same two lost floors); what is seen is identical to `47faddf` on seeds 1 to 200 by my own comparison; by your count careful play takes 1.20 pieces, 2.67 crates and 1.03 draughts from containers, close to today. The rules of part one stand as built. Hidden supplies stay at 6 to 8.

Both lost floors are the automated players', not the rules'. The guard of part zero, as I briefed it, remembers only the room Mara stood in.

- **Bold, seed 18.** The gatekeeper beat her through the open doorway while she stood in room 19. The guard remembered 19; the gate hall, 26, stayed a target, and the nearest shut door was that same one. Thirteen rooms were never seen, most of them behind other shut doors.
- **Builder, seed 6.** With the gate hall her last target and no shut door left, she walked 237 steps to it and arrived with no stamina, again and again. Four rooms behind two rubble falls (1–2 and 13–17) were never reached.

## What changes

1. **The guard, second pass** (`tools/botlib.ts`; its own commit, with `npm run bot 30` before and after).
   - A knock-out is remembered, with her strength, for the room she stood in **and for the home room of every group that was fighting her** (read before the tick that knocks her out).
   - While she is no stronger, a door or opening that leads to a remembered room is not picked as the next one to open if any other can be.
   - When every target is remembered and nothing is left to open, but rubble or boards lie between a cleared room she can reach and one she cannot, she clears that way by hand (the existing last-resort block) before going back.

   My throwaway patch, for reference; write it your way:

   ```diff
   -  const faces=frontiers(s);
   +  const everyFace=frontiers(s),openFaces=everyFace.filter(([,to])=>!noStronger(s,to));
   +  const faces=openFaces.length?openFaces:everyFace;
   ...
   -  if(alternatives.length || faces.length)targets=alternatives;
   +  const blockedWay=()=>s.edges.some(e=>(e.obstacle || e.barricade) && [[e.a,e.b],[e.b,e.a]].some(([from,to])=>
   +    s.rooms[from]!.knowledge==='cleared' && !!route(s,h.at,from) && !route(s,h.at,to)));
   +  if(alternatives.length || faces.length || blockedWay())targets=alternatives;
   ...
   +    const fighting=s.groups.filter(g=>g.engaged).map(g=>g.home);
        const events = elapse(s, 0.5);
   -      rooms.set(s.hero.at,heroPower(s));
   +      for(const id of [roomBefore,...fighting]) rooms.set(id,heroPower(s));
   ```

2. **One search rule in the game.** Generated rooms always carry containers now, so the old path is reached only by rooms built by hand in tests: the room mark, `searchRoll`, `pouchCache`, `searchDraught`, `searchChance` and its skill numbers, the clutter tables and limit, `tunedContainers`, and the branches of `searchHunch`, `searchResult`, `openFinds` and `containerCount` that read them. Remove them; give the hand-built rooms in tests containers and contents. The draws that only keep the stream in step stay, with their comment. Its own commit: the census, what is seen on 200 seeds and every automated player's 180 lines must be identical before and after.
   - This settles the shaft failure in `tests/generation.test.ts`. With the mark gone, that line asserts what it meant: a shaft has no container and no group.
3. **A room kind with no layout is a room with no containers.** `generateFloor` with a kind that has no room type record must not throw. `casts new content without generator changes` passes unchanged.
4. **Five tests that hold the old catalog's numbers.** I read each; rewrite them to today's truth with the intent kept, and nothing else in them:
   - `content-editor` (line 221): the bad header is one that does not exist (`catalog v5` in place of `catalog v4`); it must still be refused.
   - `room-editor` (line 161): a v4 text relabelled `catalog v1` must still be refused.
   - `room-catalog`: the upgraded library reads version 4; the tuned-run fixture takes the save version from `src/saveVersion.ts`, not the literal 17, and still restores a catalog v1 run with its seed, progress and content.
   - `editor`: the count of settings as it is (333 and the one divisor). Name the ten removed and the seven added in "Results". It will move again in part two; state it again there.
5. **Then the gate again**: `npm test` whole with no failure, the five careful policies 30 of 30 inside today's limits. If it holds, go straight on to parts two and three of the brief without stopping. The brief's two exceptions stay as written; neither should be needed.

## The planner's trial (throwaway patch of item 1 on `76f72f9`)

- `npm run bot 30`: careful, hands, tool, builder and bold 30 of 30; rush 8 of 30. Five of 180 floor lines change: bold 18 won in 14.2 minutes with 4 knock-outs (was lost, 368); builder 6 won in 68.1 with 1 (was lost, 79); builder 18 won in 22.0 with 1 (was 17.0 with 3); hands 18 won in 13.5 (was 10.5); bold 22 won in 14.4 with 2 (was 13.2 with 3). Mean minutes: careful 12.7, hands 11.8, tool 13.6, builder 26.9, bold 9.1.
- `npm test`: 511 of 518. The seven left are items 2 to 4. `tests/walls.test.ts` passes whole.
- The same patch on `8a7883b` (today's rules with the first guard): every careful policy 30 of 30; against `47faddf` five lines differ (hands 5, 13 and 16, tool 4, bold 22), all won, the slowest change bold 22 at 18.0 minutes with 3 knock-outs.

## Not changed here

No rule of the game, no number, no limit, no seed. Items 2 and 3 remove dead code and a crash; they must not move a floor.

## Checks

- Item 1 as tests: a knock-out by a group standing in the next room bars that room and its door while she is no stronger; with every target barred and a rubble fall to an unreached room, she clears the rubble; a last target with nothing else left is still taken.
- Item 2: no reference to the removed names is left in `src/`; the comparison of what is seen and the 180 bot lines, before and after.
- Item 3: the generation test, unchanged.
- The whole of `npm test`.

---

Built: items 1–4 implemented. Stopped at the full test gate.

## Results

### Item 1 · second guard

The unmodified game at `76f72f9` with docs from `659c4f6` merged at `32ee4c7`. Before a non-rush tick the player remembers its room and the homes of all engaged groups. On defeat it records those rooms at the current strength. It prioritises other doorways and clears a reachable barrier to a new branch before retrying a last target. No game state or simulation change.

`npm run build` passed. All 46 checks in `guard` and `walls` passed, including the alternative door and target, strength recovery, rubble and a last remaining target. `npm run bot 30` before and after, wins · mean minutes including timeouts · total knockouts

| Policy | 76f72f9 | Second guard |
|---|---:|---:|
| careful | 30/30 · 12.7 · 1 | 30/30 · 12.7 · 1 |
| hands | 30/30 · 11.7 · 3 | 30/30 · 11.8 · 3 |
| tool | 30/30 · 13.6 · 1 | 30/30 · 13.6 · 1 |
| builder | 29/30 · 32.5 · 90 | 30/30 · 26.9 · 10 |
| bold | 29/30 · 16.6 · 372 | 30/30 · 9.1 · 7 |
| rush | 8/30 · 178.0 · 4942 | 8/30 · 178.0 · 4942 |

Exactly five of 180 lines changed. All five wins, times, knockout counts and policy means match the trial.

| Floor | Before · minutes / KO | After · minutes / KO |
|---|---:|---:|
| hands 18 | 10.5 / 1 | 13.5 / 1 |
| builder 6 | timed out 240 / 79 | 68.1 / 1 |
| builder 18 | 17.0 / 3 | 22.0 / 1 |
| bold 18 | timed out 240 / 368 | 14.2 / 4 |
| bold 22 | 13.2 / 3 | 14.4 / 2 |

### Item 2 · one search rule

Guard commit `8a28262`. Rooms now always carry an array of containers. Removed the legacy search paths, fields, rolls, clutter inputs and skill values from src. Retained the stream advances that preserve visible and subsequent draws. Historical test rooms and browser fixtures now supply boxes and contents. Retained the six historical hunch checkpoints, including the three from a git archive of `47faddf`, and added live checkpoints for the same three P1.14 seeds.

Build passed. Before and after, byte-identical `npm run floors` and `npm run bot 30` output, including all 180 lines. The ordered visible projections matched each other and the archive individually for all 200 seeds (SHA-256 `140f53eecdf9c1eec574d875239a7e0c7ff0a409df060defa6ec011189faa6fa`). The shaft now checks zero containers and no group. The stop fixture clears a pending batch when replacing its rooms, keeping its original cancellation assertions.

### Items 3 and 4

`b0131be` removed the old search path. `8f7a894` handles a kind-only cast with no layout as an empty set of spots, no standing crates and the ordinary group permission. All four generation checks passed. I also generated seeds 1–30 with the extra library kind and checked the 24 libraries that appeared. All had zero boxes and zero container steps.

Changed just the five named checks. Invalid v5 and relabelled v1 text must fail, the upgraded catalog is v4, and the restore fixture wraps v1 content with the current save version. The floor settings count is 333 plus one repeat divisor, 334 total.

- Removed ten settings. Bare, ordinary and cluttered each lost a roll weight and a container density. Also removed the container limit, the yes and no hidden draught weights and the store room supply count.
- Added seven settings. Hidden finds, hidden supplies and hidden draughts each have a minimum and maximum. The hidden spare pickaxe has one percentage.

### Gate at fd0d9e7

The five named checks pass. The build passed. The full `npm test` passed **520 of 521** checks in 38 files, with 37 files green. The planner's 511/518 was an item 1 trial. This gate includes the three new guard tests, all passing. All eight failures from `76f72f9` are resolved. A new failure in the frozen door fixture stops the stage.

**Trace, seed 1** · `tests/doors.test.ts:43` calls `generateFloor` in `tests/fixed-floor.ts` directly. After checking and removing the doors it fingerprints the complete rooms, groups, passages, edges and RNG, before any play. I converted the room records inside that frozen generator. Room 0 formerly had an ordinary mark, a search roll of 0.39146188646554947 and five stored candidate steps [1, 2, 4, 6, 7]. It now has two explicit containers at [1, 2]. Both runs finish with RNG −1677623721. The original hash starts `bfeaf78dadb0`, the new one `c955bb5c7daa`.

I replayed all 30 seeds separately against a git archive of `8a28262`. The original generator matched 30/30 stored fingerprints, the converted generator 0/30. Door states matched 30/30. Comparing all fields except the search representation, the rooms, groups, passages, edges and outgoing RNG matched 30/30. The door test, both reference files and all limits are untouched. This is unrelated to the live generator. A fixture-only remedy would keep the frozen generator's records for the fingerprint and convert them at the boundary into `startFloor`.

`npm run bot 30` and `npm run floors` at the gate matched the post-guard runs byte for byte. The five careful policies won all 150 games. The slowest win by policy was careful 19.8, hands 17.3, tool 17.6, builder 68.1 and bold 14.4 minutes. Rush won 8/30. Careful seeds 2 and 3 won in 6.9 and 7.3 minutes. All 200 live projections still matched `47faddf`. Careful's 30 first gate entries and search rewards still give 1.20 pieces, 2.67 crates, 1.03 draughts, 8.03 armour and 2.67 Searching. The brief's original comparison table still applies apart from the five player lines above.

Focused software Chrome captures exercised searches, senses, gifts, second play and hunches. The show helper initially required exactly three different counts. I changed it to require 0, 2 and 5 explicitly, also capturing the one-box case. That rerun and the other four suites passed. The harness recorded its existing SwiftShader readback diagnostics separately. These were partial checks only.

**Assumptions and remaining work.** The guard uses the room before the tick as in the trial. The no-layout case keeps ordinary group eligibility. Assumed it was safe to convert the historical room records at construction, which the door fingerprint disproved. No gameplay tuning, limit changes or excluded seeds. No parts two or three, full capture run, disabled-editor build or tuned room layout round trip. The existing game renderer still chooses drawings by index and uses the base time for search progress. Its bare marker reads the first container step even when the list is empty. Those view issues remain for the game pass.

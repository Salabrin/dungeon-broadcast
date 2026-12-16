# P1.7 automated players

**Careful fell from 30/30 to 17/30.** The 13 stalls all repeated the same cycle. Travelling to an exit and reopening it left Mara below the unchanged rest threshold while still in camp. The bot shut the exit it had just opened, rested and tried again. Seed 2 repeated this in room 22 towards room 6 with no enemy present.

Both runs used `npm run bot 30`, fresh seeds 1–30 per policy and the normal 240-minute cap. Before was the unmodified P1.6 tip `a565242`. After was `a5b6f26`. Averages include unfinished floors. The only policy change was to shut operable camp doors and hatches before resting. Nothing was tuned.

| Policy | Finishes before → after | Knockouts per floor | Groups noticing | Chases reaching | Fights joined | Rests broken |
|---|---:|---:|---:|---:|---:|---:|
| Careful | 30 → 17 | 0.1 → 0.4 | 15.7 | 3.2 | 0.7 | 0.0 |
| Bold | 30 → 24 | 0.3 → 0.5 | 16.5 | 3.1 | 0.5 | 0.1 |
| Hands | 30 → 20 | 0.1 → 0.4 | 16.1 | 3.1 | 0.7 | 0.0 |
| Tool | 30 → 19 | 0.1 → 0.4 | 16.1 | 3.4 | 0.7 | 0.0 |
| Builder | 30 → 29 | 0.2 → 0.6 | 18.3 | 5.6 | 0.8 | 0.1 |
| Rush | 3 → 2 | 216.1 → 221.9 | 14.9 | 62.9 | 26.4 | 0.0 |

The last four columns are new per-floor averages. P1.6 did not measure them. A group counts once at full notice, hunt or first contact, including instant and doorway fights. A chase counts each time a pursuing group engages, including after a knockout. A joined fight counts once however many join. Only an actual interrupted rest counts. Rounding hides one broken rest in 30 tool floors.

## What moved and why

I replayed the five non-rush policies for 60 game minutes per floor, recording the last minute of actions. For a separate control I omitted only the new pre-rest closing order in a temporary copy. These shorter runs reproduced the same finish totals. The control finished all 30 for careful, bold, hands and tool, and the same 29 for builder. It is excluded from both official runs. Route and reward explanations below are interpretations of these traces. Individual random rolls were not held fixed across changed actions.

- **Careful.** Seeds 2, 8, 11, 13, 14, 15, 18, 19, 22, 23, 24, 25 and 29 stalled. Less exploration cut peeps and hunches. No chase was lost at a shut door, down from one. Closing before resting removed interruptions in this sample (five in the control). Stalled floors stopped earning wins and gifts, and more knockouts added big losses. End and peak audiences, big gains, common and uncommon crates all fell. The control averaged 27.9 cleared rooms and 153.3 viewers at the end against 22.9 and 118.2, with 31 crates against 10.
- **Bold.** Seeds 1, 2, 11, 18, 21 and 25 looped. Closing exits gave chasers barriers to hit or lose the trail at, with one door broken and eight trails lost. Broken rests fell from 15 in the control to two. Fewer entries cut hunches and blind fights. Fewer wins and more knockout losses reduced both audience figures, big gains and all three paying crate tiers (52 crates against 74 in the control). Surges rose by one even as total crates fell. Surge timing depends on the sequence of gains.
- **Hands.** Seeds 2, 6, 8, 11, 15, 19, 20, 23, 26 and 29 looped. Ten capped runs raised minutes and cut clears and hunches. New contact routes included two broken doors and two lost trails. More peeps and paid looks despite fewer clears also appeared against the control (434 vs 411 peeps). Paid looks and blind entry can both rise when occupants move between reading and contact. Chases and joins exposed the player to more knockouts. No pick or knock-through was used.
- **Tool.** Seeds 8, 15, 16, 18, 19, 21, 22, 23, 24, 25 and 29 looped. Eleven caps raised minutes. Fewer rooms reached meant fewer peeps, hunches, pick uses and knock-throughs. The new encounters included two lost trails and no hatch broken, previously one each. More knockouts persisted even in the control (13 against 12 with closing).
- **Builder.** Seed 9 alone stalled, also in the control. At 22/46 HP in room 15 it had no route to camp past its own boards on 1–14. It stayed idle. That cap accounts for most of the increase in mean time. It cut clears and opportunities for boarding and scouting. More knock-throughs and fewer peeps reflect a different route. Hunches depend on which rooms are entered and their order (16.1 even in the control). Long exposure produced the most reached chases among the five, more knockouts and two broken doors and two broken hatches.
- **Rush.** Repeat contacts after waking produced many more chases reaching than distinct groups. Seed 2 alone had 177 reaches, 215 knockouts against 192, and two fewer clears. Seed 1 lost three knockouts and seed 3 gained one. One fewer finish and repeated defeats lengthened the runs, reduced clears, hunches and blind entries and increased big losses. Audiences ended and peaked lower. Common crates fell by seven, rare and surges rose by one each. These are different gain sequences under unchanged award rules. Rush still did no peeping or scouting.

## Comparison with the estimate

A separate instrumented replay of all 30 seeds at the full cap counted chases beginning from a filled meter beyond three steps. It reproduced the official finishes and all four counters. Careful had 55 timed starts (1.83 per floor), bold 42 (1.40). That is close to the [estimate](../../reference/RESEARCH-2026-12-11-line-of-sight.md) of roughly two and one. Each had just two such starts in a camp room across 30 floors, zero while actually resting. A chase can start before rest and break it later. The estimate of one while resting per floor came from play before the closing order and before enemies reacted.

## Before · P1.6 a565242

```text
> dungeon-broadcast@0.0.1 bot
> tsx tools/bot.ts 30

doors hands: patrol runs cut 0 | doors broken 0 | hatches broken 0 | chases lost at a shut door 0 | peeps 426 / 30 floors
intuition hands: hunches/floor 15.6 | blind entries/floor 0.0
hands: 30/30 finished | minutes 10.0 | knockouts 0.1 | cleared 26.0/31.0 | scouted 11.3 | blind 0.0 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
doors tool: patrol runs cut 0 | doors broken 0 | hatches broken 1 | chases lost at a shut door 1 | peeps 413 / 30 floors
intuition tool: hunches/floor 16.9 | blind entries/floor 0.1
tool: 30/30 finished | minutes 12.8 | knockouts 0.1 | cleared 28.1/31.0 | scouted 11.1 | blind 0.1 | hand 0.0 | pick 0.6 | knock-throughs 1.3 | barricades 0.0
doors builder: patrol runs cut 0 | doors broken 0 | hatches broken 0 | chases lost at a shut door 8 | peeps 484 / 30 floors
intuition builder: hunches/floor 15.8 | blind entries/floor 0.0
builder: 30/30 finished | minutes 34.2 | knockouts 0.2 | cleared 26.1/31.0 | scouted 13.4 | blind 0.0 | hand 0.0 | pick 0.0 | knock-throughs 3.2 | barricades 16.5
doors rush: patrol runs cut 0 | doors broken 0 | hatches broken 0 | chases lost at a shut door 0 | peeps 0 / 30 floors
intuition rush: hunches/floor 11.2 | blind entries/floor 6.1
rush: 3/30 finished | minutes 220.3 | knockouts 216.1 | cleared 19.0/31.0 | scouted 0.0 | blind 6.1 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
  not finished: {"doors":{"lostChases":0,"cutPatrols":0,"broken":0,"hatches":0,"peeps":0},"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":1,"won":false,"minutes":240,"level":5,"knockouts":179,"left":0,"drunk":0,"passages":0,"hunches":13,"cleared":21,"rooms":31,"scouted":0,"blind":7,"camps":1}
  not finished: {"doors":{"lostChases":0,"cutPatrols":0,"broken":0,"hatches":0,"peeps":0},"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":2,"won":false,"minutes":240,"level":6,"knockouts":192,"left":0,"drunk":0,"passages":0,"hunches":12,"cleared":21,"rooms":31,"scouted":0,"blind":10,"camps":1}
  not finished: {"doors":{"lostChases":0,"cutPatrols":0,"broken":0,"hatches":0,"peeps":0},"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":3,"won":false,"minutes":240,"level":4,"knockouts":286,"left":0,"drunk":0,"passages":0,"hunches":5,"cleared":13,"rooms":31,"scouted":0,"blind":5,"camps":1}
viewers rush: end 102.1 | peak 133.0 | big gains 5.8 | big losses 6.1 | knockouts 216.1 | finished 3/30
gifts rush: crates/floor 0.6 | common 10/30 | uncommon 9/30 | rare 0/30 | epic 0/30 | legendary 0/30 | surges 8/30 | wall spikes 0/30
doors careful: patrol runs cut 0 | doors broken 0 | hatches broken 0 | chases lost at a shut door 1 | peeps 429 / 30 floors
intuition careful: hunches/floor 16.4 | blind entries/floor 0.1
viewers careful: end 147.7 | peak 148.2 | big gains 1.6 | big losses 0.1 | knockouts 0.1 | finished 30/30
gifts careful: crates/floor 0.9 | common 24/30 | uncommon 3/30 | rare 0/30 | epic 0/30 | legendary 0/30 | surges 1/30 | wall spikes 0/30
doors bold: patrol runs cut 0 | doors broken 0 | hatches broken 0 | chases lost at a shut door 0 | peeps 0 / 30 floors
intuition bold: hunches/floor 15.8 | blind entries/floor 7.3
viewers bold: end 215.2 | peak 215.2 | big gains 4.3 | big losses 0.1 | knockouts 0.3 | finished 30/30
gifts bold: crates/floor 2.3 | common 30/30 | uncommon 34/30 | rare 4/30 | epic 0/30 | legendary 0/30 | surges 5/30 | wall spikes 0/30
```

## After · P1.7 a5b6f26

```text
> dungeon-broadcast@0.0.1 bot
> tsx tools/bot.ts 30

doors hands: patrol runs cut 0 | doors broken 2 | hatches broken 0 | chases lost at a shut door 2 | peeps 434 / 30 floors
intuition hands: hunches/floor 12.9 | blind entries/floor 0.1
sight hands: groups noticed/floor 16.1 | chases reached/floor 3.1 | joined fights/floor 0.7 | broken rests/floor 0.0
hands: 20/30 finished | minutes 89.3 | knockouts 0.4 | cleared 22.3/31.0 | scouted 11.5 | blind 0.1 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
  not finished: {"sight":{"notices":15,"reached":2,"joined":0,"brokenRests":0},"doors":{"lostChases":0,"cutPatrols":0,"broken":0,"hatches":0,"peeps":15},"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":2,"won":false,"minutes":240,"level":5,"knockouts":0,"left":1,"drunk":3,"passages":0,"hunches":12,"cleared":18,"rooms":31,"scouted":13,"blind":0,"camps":4}
  not finished: {"sight":{"notices":16,"reached":3,"joined":1,"brokenRests":0},"doors":{"lostChases":1,"cutPatrols":0,"broken":0,"hatches":0,"peeps":18},"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":6,"won":false,"minutes":240,"level":5,"knockouts":0,"left":1,"drunk":5,"passages":0,"hunches":7,"cleared":19,"rooms":31,"scouted":14,"blind":0,"camps":4}
  not finished: {"sight":{"notices":4,"reached":0,"joined":0,"brokenRests":0},"doors":{"lostChases":0,"cutPatrols":0,"broken":0,"hatches":0,"peeps":3},"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":8,"won":false,"minutes":240,"level":2,"knockouts":0,"left":0,"drunk":1,"passages":1,"hunches":4,"cleared":5,"rooms":31,"scouted":3,"blind":0,"camps":2}
doors tool: patrol runs cut 0 | doors broken 0 | hatches broken 0 | chases lost at a shut door 2 | peeps 407 / 30 floors
intuition tool: hunches/floor 14.0 | blind entries/floor 0.1
sight tool: groups noticed/floor 16.1 | chases reached/floor 3.4 | joined fights/floor 0.7 | broken rests/floor 0.0
tool: 19/30 finished | minutes 98.1 | knockouts 0.4 | cleared 23.3/31.0 | scouted 11.1 | blind 0.1 | hand 0.0 | pick 0.4 | knock-throughs 1.1 | barricades 0.0
  not finished: {"sight":{"notices":4,"reached":0,"joined":0,"brokenRests":0},"doors":{"lostChases":0,"cutPatrols":0,"broken":0,"hatches":0,"peeps":3},"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":8,"won":false,"minutes":240,"level":2,"knockouts":0,"left":0,"drunk":1,"passages":1,"hunches":4,"cleared":5,"rooms":31,"scouted":3,"blind":0,"camps":2}
  not finished: {"sight":{"notices":9,"reached":3,"joined":0,"brokenRests":0},"doors":{"lostChases":0,"cutPatrols":0,"broken":0,"hatches":0,"peeps":12},"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":15,"won":false,"minutes":240,"level":3,"knockouts":1,"left":0,"drunk":0,"passages":1,"hunches":14,"cleared":17,"rooms":31,"scouted":9,"blind":0,"camps":3}
  not finished: {"sight":{"notices":11,"reached":4,"joined":0,"brokenRests":0},"doors":{"lostChases":0,"cutPatrols":0,"broken":0,"hatches":0,"peeps":17},"hand":0,"pick":1,"knocks":3,"barricades":0,"seed":16,"won":false,"minutes":240,"level":4,"knockouts":0,"left":0,"drunk":0,"passages":2,"hunches":21,"cleared":24,"rooms":31,"scouted":15,"blind":0,"camps":4}
doors builder: patrol runs cut 0 | doors broken 2 | hatches broken 2 | chases lost at a shut door 8 | peeps 461 / 30 floors
intuition builder: hunches/floor 16.5 | blind entries/floor 0.0
sight builder: groups noticed/floor 18.3 | chases reached/floor 5.6 | joined fights/floor 0.8 | broken rests/floor 0.1
builder: 29/30 finished | minutes 41.9 | knockouts 0.6 | cleared 25.4/31.0 | scouted 12.4 | blind 0.0 | hand 0.0 | pick 0.0 | knock-throughs 3.5 | barricades 15.7
  not finished: {"sight":{"notices":4,"reached":1,"joined":0,"brokenRests":0},"doors":{"lostChases":0,"cutPatrols":0,"broken":0,"hatches":0,"peeps":1},"hand":0,"pick":0,"knocks":0,"barricades":4,"seed":9,"won":false,"minutes":240,"level":2,"knockouts":0,"left":0,"drunk":0,"passages":0,"hunches":0,"cleared":3,"rooms":31,"scouted":1,"blind":0,"camps":1}
doors rush: patrol runs cut 0 | doors broken 0 | hatches broken 0 | chases lost at a shut door 0 | peeps 0 / 30 floors
intuition rush: hunches/floor 10.8 | blind entries/floor 6.0
sight rush: groups noticed/floor 14.9 | chases reached/floor 62.9 | joined fights/floor 26.4 | broken rests/floor 0.0
rush: 2/30 finished | minutes 226.7 | knockouts 221.9 | cleared 18.7/31.0 | scouted 0.0 | blind 6.0 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
  not finished: {"sight":{"notices":18,"reached":4,"joined":1,"brokenRests":0},"doors":{"lostChases":0,"cutPatrols":0,"broken":0,"hatches":0,"peeps":0},"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":1,"won":false,"minutes":240,"level":5,"knockouts":176,"left":0,"drunk":0,"passages":0,"hunches":13,"cleared":21,"rooms":31,"scouted":0,"blind":7,"camps":1}
  not finished: {"sight":{"notices":18,"reached":177,"joined":0,"brokenRests":0},"doors":{"lostChases":0,"cutPatrols":0,"broken":0,"hatches":0,"peeps":0},"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":2,"won":false,"minutes":240,"level":5,"knockouts":215,"left":2,"drunk":0,"passages":0,"hunches":10,"cleared":19,"rooms":31,"scouted":0,"blind":10,"camps":1}
  not finished: {"sight":{"notices":12,"reached":4,"joined":1,"brokenRests":0},"doors":{"lostChases":0,"cutPatrols":0,"broken":0,"hatches":0,"peeps":0},"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":3,"won":false,"minutes":240,"level":4,"knockouts":287,"left":0,"drunk":0,"passages":0,"hunches":5,"cleared":13,"rooms":31,"scouted":0,"blind":5,"camps":1}
viewers rush: end 101.5 | peak 129.7 | big gains 5.8 | big losses 6.3 | knockouts 221.9 | finished 2/30
gifts rush: crates/floor 0.4 | common 3/30 | uncommon 9/30 | rare 1/30 | epic 0/30 | legendary 0/30 | surges 9/30 | wall spikes 0/30
doors careful: patrol runs cut 0 | doors broken 0 | hatches broken 0 | chases lost at a shut door 0 | peeps 397 / 30 floors
intuition careful: hunches/floor 13.7 | blind entries/floor 0.1
sight careful: groups noticed/floor 15.7 | chases reached/floor 3.2 | joined fights/floor 0.7 | broken rests/floor 0.0
viewers careful: end 118.2 | peak 124.9 | big gains 1.5 | big losses 0.3 | knockouts 0.4 | finished 17/30
gifts careful: crates/floor 0.3 | common 10/30 | uncommon 0/30 | rare 0/30 | epic 0/30 | legendary 0/30 | surges 1/30 | wall spikes 0/30
doors bold: patrol runs cut 0 | doors broken 1 | hatches broken 0 | chases lost at a shut door 8 | peeps 0 / 30 floors
intuition bold: hunches/floor 14.6 | blind entries/floor 6.8
sight bold: groups noticed/floor 16.5 | chases reached/floor 3.1 | joined fights/floor 0.5 | broken rests/floor 0.1
viewers bold: end 175.7 | peak 180.3 | big gains 4.2 | big losses 0.4 | knockouts 0.5 | finished 24/30
gifts bold: crates/floor 1.7 | common 26/30 | uncommon 24/30 | rare 2/30 | epic 0/30 | legendary 0/30 | surges 6/30 | wall spikes 0/30
```

## Fix round 1

**Careful recovered from 17/30 to 30/30.** Every non-rush policy finished all 30 seeds. These runs used `npm run bot 30` on `a09304b` and `1c13654`, with the same 240-minute cap. The baseline matched the original P1.7 after run line for line. No game changes. The rush test allowance has no effect on bot output.

| Policy | Finished / 30 | KO / floor | Groups noticing | Chases reaching | Fights joined | Rests broken |
|---|---:|---:|---:|---:|---:|---:|
| Careful | 17 → 30 | 0.4 → 0.3 | 15.7 → 18.7 | 3.2 → 3.6 | 0.7 → 0.7 | 0.0 → 0.0 |
| Bold | 24 → 30 | 0.5 → 0.6 | 16.5 → 17.6 | 3.1 → 3.5 | 0.5 → 0.7 | 0.1 → 0.1 |
| Hands | 20 → 30 | 0.4 → 0.3 | 16.1 → 18.6 | 3.1 → 3.8 | 0.7 → 0.9 | 0.0 → 0.0 |
| Tool | 19 → 30 | 0.4 → 0.3 | 16.1 → 18.8 | 3.4 → 4.4 | 0.7 → 1.0 | 0.0 → 0.1 |
| Builder | 29 → 30 | 0.6 → 0.4 | 18.3 → 18.8 | 5.6 → 5.7 | 0.8 → 0.9 | 0.1 → 0.1 |
| Rush | 2 → 2 | 221.9 → 221.9 | 14.9 → 14.9 | 62.9 → 62.9 | 26.4 → 26.4 | 0.0 → 0.0 |

### Why the lines moved

The extra stamina reserve lets a bot walk to the handle, open the door and still leave. Closing before rest is unchanged. Finishing replaces 240-minute timeouts and exposes the bots to more rooms, chases and rewards. Longer rests also shift when Mara meets patrols, which doors are shut at contact and how audience gains cluster. The paired counts below use the earlier 60-minute traces and a separate 120-minute replay after the fix. They distinguish recovered seeds from already completed ones. Timing and route explanations are interpretations of those traces.

- **Hands.** Removing ten stalls took mean time from 89.3 to 11.1 minutes. Those seeds added 110 clears, 48 peeps, 48 scouts, 80 hunches, 77 groups noticing, 18 reaches and eight joins. Already completed seeds account for both fewer knockouts and the extra broken door and three lost chases. The bot still used no pickaxe and cut no walls.
- **Tool.** Removing eleven stalls cut 98.1 minutes to 14.0. Those seeds added 128 clears, 55 peeps, 52 scouts and 85 hunches, all six extra pick uses and nine of ten extra knock-throughs. They account for 78 additional groups noticing, 25 reaches, six joins and three fewer knockouts. Both cohorts added one broken door, one lost chase and one interrupted rest each. Interruptions went from one to three in total.
- **Builder.** The 95% change alone still left seed 9 unfinished at 120 minutes. At 22 HP it removed boards on 15–14 and 14–1, reached camp 0 around 110 seconds and finished in 24.7 minutes. That floor added 23 clears, ten scouts, nine peeps, 18 notices, seven reaches, three joins and six builds. The other 29 averaged 35.0 → 28.0 minutes with six fewer knockouts. Changed routes there offset most of the extra scouting and peeps and cost 24 hunches. A rest-only comparison showed the return policy changed results on 17 seeds including 9. Against rest alone it added one hand clearance and seven builds and cut five knock-throughs. Overall there were two more broken doors, two fewer broken hatches and one fewer lost chase. The switch away from hatch breaks was already present with longer rests alone.
- **Careful.** The 13 recovered seeds added 150 clears, 73 peeps, 102 hunches, 92 groups noticing and 20 reaches. More successful fights and two fewer knockouts overall raised big gains, reduced big losses and lifted mean viewers from 118.2 to 135.6 and peak from 124.9 to 136.9. Recovered seeds accounted for all nine extra crates (eight common, one rare). The sole former surge on seed 16 disappeared as the gain sequence changed. One more door broke and three more chases were lost at shut doors.
- **Bold.** The six recovered floors added 44 clears, 35 hunches, 13 blind entries, 30 notices and seven reaches, with no peeping. They account for the extra broken door. Two fewer chases were lost on other floors. Across the run four more joins and four more knockouts accompanied higher big losses. Successful fights still raised big gains, end viewers (175.7 → 194.1) and peak (180.3 → 194.3). Six of eight extra crates came from recovered floors. Overall the increases were four common, two uncommon and two rare. Gains clustered into new surges on seeds 8 and 12.
- **Rush.** It uses its own decision function. Every line including the three unfinished examples is identical. The seven printed non-rush failure examples disappeared because their seeds finished.

### Before · a09304b

```text
> dungeon-broadcast@0.0.1 bot
> tsx tools/bot.ts 30

doors hands: patrol runs cut 0 | doors broken 2 | hatches broken 0 | chases lost at a shut door 2 | peeps 434 / 30 floors
intuition hands: hunches/floor 12.9 | blind entries/floor 0.1
sight hands: groups noticed/floor 16.1 | chases reached/floor 3.1 | joined fights/floor 0.7 | broken rests/floor 0.0
hands: 20/30 finished | minutes 89.3 | knockouts 0.4 | cleared 22.3/31.0 | scouted 11.5 | blind 0.1 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
  not finished: {"sight":{"notices":15,"reached":2,"joined":0,"brokenRests":0},"doors":{"lostChases":0,"cutPatrols":0,"broken":0,"hatches":0,"peeps":15},"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":2,"won":false,"minutes":240,"level":5,"knockouts":0,"left":1,"drunk":3,"passages":0,"hunches":12,"cleared":18,"rooms":31,"scouted":13,"blind":0,"camps":4}
  not finished: {"sight":{"notices":16,"reached":3,"joined":1,"brokenRests":0},"doors":{"lostChases":1,"cutPatrols":0,"broken":0,"hatches":0,"peeps":18},"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":6,"won":false,"minutes":240,"level":5,"knockouts":0,"left":1,"drunk":5,"passages":0,"hunches":7,"cleared":19,"rooms":31,"scouted":14,"blind":0,"camps":4}
  not finished: {"sight":{"notices":4,"reached":0,"joined":0,"brokenRests":0},"doors":{"lostChases":0,"cutPatrols":0,"broken":0,"hatches":0,"peeps":3},"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":8,"won":false,"minutes":240,"level":2,"knockouts":0,"left":0,"drunk":1,"passages":1,"hunches":4,"cleared":5,"rooms":31,"scouted":3,"blind":0,"camps":2}
doors tool: patrol runs cut 0 | doors broken 0 | hatches broken 0 | chases lost at a shut door 2 | peeps 407 / 30 floors
intuition tool: hunches/floor 14.0 | blind entries/floor 0.1
sight tool: groups noticed/floor 16.1 | chases reached/floor 3.4 | joined fights/floor 0.7 | broken rests/floor 0.0
tool: 19/30 finished | minutes 98.1 | knockouts 0.4 | cleared 23.3/31.0 | scouted 11.1 | blind 0.1 | hand 0.0 | pick 0.4 | knock-throughs 1.1 | barricades 0.0
  not finished: {"sight":{"notices":4,"reached":0,"joined":0,"brokenRests":0},"doors":{"lostChases":0,"cutPatrols":0,"broken":0,"hatches":0,"peeps":3},"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":8,"won":false,"minutes":240,"level":2,"knockouts":0,"left":0,"drunk":1,"passages":1,"hunches":4,"cleared":5,"rooms":31,"scouted":3,"blind":0,"camps":2}
  not finished: {"sight":{"notices":9,"reached":3,"joined":0,"brokenRests":0},"doors":{"lostChases":0,"cutPatrols":0,"broken":0,"hatches":0,"peeps":12},"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":15,"won":false,"minutes":240,"level":3,"knockouts":1,"left":0,"drunk":0,"passages":1,"hunches":14,"cleared":17,"rooms":31,"scouted":9,"blind":0,"camps":3}
  not finished: {"sight":{"notices":11,"reached":4,"joined":0,"brokenRests":0},"doors":{"lostChases":0,"cutPatrols":0,"broken":0,"hatches":0,"peeps":17},"hand":0,"pick":1,"knocks":3,"barricades":0,"seed":16,"won":false,"minutes":240,"level":4,"knockouts":0,"left":0,"drunk":0,"passages":2,"hunches":21,"cleared":24,"rooms":31,"scouted":15,"blind":0,"camps":4}
doors builder: patrol runs cut 0 | doors broken 2 | hatches broken 2 | chases lost at a shut door 8 | peeps 461 / 30 floors
intuition builder: hunches/floor 16.5 | blind entries/floor 0.0
sight builder: groups noticed/floor 18.3 | chases reached/floor 5.6 | joined fights/floor 0.8 | broken rests/floor 0.1
builder: 29/30 finished | minutes 41.9 | knockouts 0.6 | cleared 25.4/31.0 | scouted 12.4 | blind 0.0 | hand 0.0 | pick 0.0 | knock-throughs 3.5 | barricades 15.7
  not finished: {"sight":{"notices":4,"reached":1,"joined":0,"brokenRests":0},"doors":{"lostChases":0,"cutPatrols":0,"broken":0,"hatches":0,"peeps":1},"hand":0,"pick":0,"knocks":0,"barricades":4,"seed":9,"won":false,"minutes":240,"level":2,"knockouts":0,"left":0,"drunk":0,"passages":0,"hunches":0,"cleared":3,"rooms":31,"scouted":1,"blind":0,"camps":1}
doors rush: patrol runs cut 0 | doors broken 0 | hatches broken 0 | chases lost at a shut door 0 | peeps 0 / 30 floors
intuition rush: hunches/floor 10.8 | blind entries/floor 6.0
sight rush: groups noticed/floor 14.9 | chases reached/floor 62.9 | joined fights/floor 26.4 | broken rests/floor 0.0
rush: 2/30 finished | minutes 226.7 | knockouts 221.9 | cleared 18.7/31.0 | scouted 0.0 | blind 6.0 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
  not finished: {"sight":{"notices":18,"reached":4,"joined":1,"brokenRests":0},"doors":{"lostChases":0,"cutPatrols":0,"broken":0,"hatches":0,"peeps":0},"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":1,"won":false,"minutes":240,"level":5,"knockouts":176,"left":0,"drunk":0,"passages":0,"hunches":13,"cleared":21,"rooms":31,"scouted":0,"blind":7,"camps":1}
  not finished: {"sight":{"notices":18,"reached":177,"joined":0,"brokenRests":0},"doors":{"lostChases":0,"cutPatrols":0,"broken":0,"hatches":0,"peeps":0},"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":2,"won":false,"minutes":240,"level":5,"knockouts":215,"left":2,"drunk":0,"passages":0,"hunches":10,"cleared":19,"rooms":31,"scouted":0,"blind":10,"camps":1}
  not finished: {"sight":{"notices":12,"reached":4,"joined":1,"brokenRests":0},"doors":{"lostChases":0,"cutPatrols":0,"broken":0,"hatches":0,"peeps":0},"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":3,"won":false,"minutes":240,"level":4,"knockouts":287,"left":0,"drunk":0,"passages":0,"hunches":5,"cleared":13,"rooms":31,"scouted":0,"blind":5,"camps":1}
viewers rush: end 101.5 | peak 129.7 | big gains 5.8 | big losses 6.3 | knockouts 221.9 | finished 2/30
gifts rush: crates/floor 0.4 | common 3/30 | uncommon 9/30 | rare 1/30 | epic 0/30 | legendary 0/30 | surges 9/30 | wall spikes 0/30
doors careful: patrol runs cut 0 | doors broken 0 | hatches broken 0 | chases lost at a shut door 0 | peeps 397 / 30 floors
intuition careful: hunches/floor 13.7 | blind entries/floor 0.1
sight careful: groups noticed/floor 15.7 | chases reached/floor 3.2 | joined fights/floor 0.7 | broken rests/floor 0.0
viewers careful: end 118.2 | peak 124.9 | big gains 1.5 | big losses 0.3 | knockouts 0.4 | finished 17/30
gifts careful: crates/floor 0.3 | common 10/30 | uncommon 0/30 | rare 0/30 | epic 0/30 | legendary 0/30 | surges 1/30 | wall spikes 0/30
doors bold: patrol runs cut 0 | doors broken 1 | hatches broken 0 | chases lost at a shut door 8 | peeps 0 / 30 floors
intuition bold: hunches/floor 14.6 | blind entries/floor 6.8
sight bold: groups noticed/floor 16.5 | chases reached/floor 3.1 | joined fights/floor 0.5 | broken rests/floor 0.1
viewers bold: end 175.7 | peak 180.3 | big gains 4.2 | big losses 0.4 | knockouts 0.5 | finished 24/30
gifts bold: crates/floor 1.7 | common 26/30 | uncommon 24/30 | rare 2/30 | epic 0/30 | legendary 0/30 | surges 6/30 | wall spikes 0/30
```

### After · 1c13654

```text
> dungeon-broadcast@0.0.1 bot
> tsx tools/bot.ts 30

doors hands: patrol runs cut 0 | doors broken 3 | hatches broken 0 | chases lost at a shut door 5 | peeps 472 / 30 floors
intuition hands: hunches/floor 15.8 | blind entries/floor 0.1
sight hands: groups noticed/floor 18.6 | chases reached/floor 3.8 | joined fights/floor 0.9 | broken rests/floor 0.0
hands: 30/30 finished | minutes 11.1 | knockouts 0.3 | cleared 25.9/31.0 | scouted 12.7 | blind 0.1 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
doors tool: patrol runs cut 0 | doors broken 2 | hatches broken 0 | chases lost at a shut door 4 | peeps 464 / 30 floors
intuition tool: hunches/floor 16.7 | blind entries/floor 0.1
sight tool: groups noticed/floor 18.8 | chases reached/floor 4.4 | joined fights/floor 1.0 | broken rests/floor 0.1
tool: 30/30 finished | minutes 14.0 | knockouts 0.3 | cleared 27.6/31.0 | scouted 12.6 | blind 0.1 | hand 0.0 | pick 0.6 | knock-throughs 1.5 | barricades 0.0
doors builder: patrol runs cut 0 | doors broken 4 | hatches broken 0 | chases lost at a shut door 7 | peeps 462 / 30 floors
intuition builder: hunches/floor 16.0 | blind entries/floor 0.0
sight builder: groups noticed/floor 18.8 | chases reached/floor 5.7 | joined fights/floor 0.9 | broken rests/floor 0.1
builder: 30/30 finished | minutes 27.9 | knockouts 0.4 | cleared 26.1/31.0 | scouted 12.5 | blind 0.0 | hand 0.1 | pick 0.0 | knock-throughs 3.4 | barricades 16.2
doors rush: patrol runs cut 0 | doors broken 0 | hatches broken 0 | chases lost at a shut door 0 | peeps 0 / 30 floors
intuition rush: hunches/floor 10.8 | blind entries/floor 6.0
sight rush: groups noticed/floor 14.9 | chases reached/floor 62.9 | joined fights/floor 26.4 | broken rests/floor 0.0
rush: 2/30 finished | minutes 226.7 | knockouts 221.9 | cleared 18.7/31.0 | scouted 0.0 | blind 6.0 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
  not finished: {"sight":{"notices":18,"reached":4,"joined":1,"brokenRests":0},"doors":{"lostChases":0,"cutPatrols":0,"broken":0,"hatches":0,"peeps":0},"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":1,"won":false,"minutes":240,"level":5,"knockouts":176,"left":0,"drunk":0,"passages":0,"hunches":13,"cleared":21,"rooms":31,"scouted":0,"blind":7,"camps":1}
  not finished: {"sight":{"notices":18,"reached":177,"joined":0,"brokenRests":0},"doors":{"lostChases":0,"cutPatrols":0,"broken":0,"hatches":0,"peeps":0},"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":2,"won":false,"minutes":240,"level":5,"knockouts":215,"left":2,"drunk":0,"passages":0,"hunches":10,"cleared":19,"rooms":31,"scouted":0,"blind":10,"camps":1}
  not finished: {"sight":{"notices":12,"reached":4,"joined":1,"brokenRests":0},"doors":{"lostChases":0,"cutPatrols":0,"broken":0,"hatches":0,"peeps":0},"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":3,"won":false,"minutes":240,"level":4,"knockouts":287,"left":0,"drunk":0,"passages":0,"hunches":5,"cleared":13,"rooms":31,"scouted":0,"blind":5,"camps":1}
viewers rush: end 101.5 | peak 129.7 | big gains 5.8 | big losses 6.3 | knockouts 221.9 | finished 2/30
gifts rush: crates/floor 0.4 | common 3/30 | uncommon 9/30 | rare 1/30 | epic 0/30 | legendary 0/30 | surges 9/30 | wall spikes 0/30
doors careful: patrol runs cut 0 | doors broken 1 | hatches broken 0 | chases lost at a shut door 3 | peeps 473 / 30 floors
intuition careful: hunches/floor 17.0 | blind entries/floor 0.1
sight careful: groups noticed/floor 18.7 | chases reached/floor 3.6 | joined fights/floor 0.7 | broken rests/floor 0.0
viewers careful: end 135.6 | peak 136.9 | big gains 1.9 | big losses 0.2 | knockouts 0.3 | finished 30/30
gifts careful: crates/floor 0.6 | common 18/30 | uncommon 0/30 | rare 1/30 | epic 0/30 | legendary 0/30 | surges 0/30 | wall spikes 0/30
doors bold: patrol runs cut 0 | doors broken 2 | hatches broken 0 | chases lost at a shut door 6 | peeps 0 / 30 floors
intuition bold: hunches/floor 15.5 | blind entries/floor 7.3
sight bold: groups noticed/floor 17.6 | chases reached/floor 3.5 | joined fights/floor 0.7 | broken rests/floor 0.1
viewers bold: end 194.1 | peak 194.3 | big gains 4.5 | big losses 0.5 | knockouts 0.6 | finished 30/30
gifts bold: crates/floor 2.0 | common 30/30 | uncommon 26/30 | rare 4/30 | epic 0/30 | legendary 0/30 | surges 8/30 | wall spikes 0/30
```

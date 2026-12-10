# P1.5 bot results

Seeds 1–30 on accepted main `58d0c6d` and the P1.5 simulator in `e804e9a`. There are 180 runs on each revision. The baseline command printed five policies. A second baseline run selected the existing builder policy in the same runner. The branch includes all six in `npm run bot 30`. Each comparison uses the precision printed by the runner.

Hands, tool, builder, careful and bold finished all 30 seeds on both revisions. Rush finished four on main and three on P1.5.

## Hands

```text
Before  hands: 30/30 finished | minutes 10.5 | knockouts 0.2 | cleared 26.0/31.0 | scouted 23.9 | blind 0.9 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
After   hands: 30/30 finished | minutes 12.2 | knockouts 0.1 | cleared 25.9/31.0 | scouted 24.2 | blind 0.5 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
```

Changes in printed order — minutes +1.7, knockouts -0.1, cleared -0.1, scouted +0.3, blind -0.4.

## Tool

```text
Before  tool: 30/30 finished | minutes 13.1 | knockouts 0.2 | cleared 27.7/31.0 | scouted 25.7 | blind 0.9 | hand 0.0 | pick 0.7 | knock-throughs 1.3 | barricades 0.0
After   tool: 30/30 finished | minutes 15.4 | knockouts 0.1 | cleared 27.9/31.0 | scouted 26.2 | blind 0.4 | hand 0.0 | pick 0.8 | knock-throughs 1.3 | barricades 0.0
```

Changes in printed order — minutes +2.3, knockouts -0.1, cleared +0.2, scouted +0.5, blind -0.5, pick +0.1.

## Builder

```text
Before  builder: 30/30 finished | minutes 29.8 | knockouts 0.1 | cleared 26.0/31.0 | scouted 24.7 | blind 1.1 | hand 0.0 | pick 0.0 | knock-throughs 3.1 | barricades 16.6
After   builder: 30/30 finished | minutes 38.5 | knockouts 0.2 | cleared 26.2/31.0 | scouted 24.6 | blind 0.5 | hand 0.0 | pick 0.0 | knock-throughs 3.6 | barricades 16.5
```

Changes in printed order — minutes +8.7, knockouts +0.1, cleared +0.2, scouted -0.1, blind -0.6, knock-throughs +0.5, barricades -0.1.

## Rush

```text
Before  rush: 4/30 finished | minutes 212.0 | knockouts 204.0 | cleared 18.9/31.0 | scouted 0.0 | blind 12.7 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
After   rush: 3/30 finished | minutes 223.1 | knockouts 210.9 | cleared 18.8/31.0 | scouted 0.0 | blind 12.9 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
```

Changes in printed order — finished -1, minutes +11.1, knockouts +6.9, cleared -0.1, blind +0.2.

## Rush, unfinished seed 1

```text
Before  not finished: {"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":1,"won":false,"minutes":240,"level":5,"knockouts":175,"left":0,"drunk":0,"passages":0,"cleared":21,"rooms":31,"scouted":0,"blind":15,"camps":1}
After   not finished: {"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":1,"won":false,"minutes":240,"level":5,"knockouts":178,"left":0,"drunk":0,"passages":0,"cleared":21,"rooms":31,"scouted":0,"blind":17,"camps":1}
```

Changes in printed order — knockouts +3, blind +2.

## Rush, unfinished seed 2

```text
Before  not finished: {"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":2,"won":false,"minutes":240,"level":4,"knockouts":274,"left":0,"drunk":0,"passages":0,"cleared":13,"rooms":31,"scouted":0,"blind":13,"camps":1}
After   not finished: {"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":2,"won":false,"minutes":240,"level":5,"knockouts":223,"left":0,"drunk":0,"passages":0,"cleared":19,"rooms":31,"scouted":0,"blind":16,"camps":1}
```

Changes in printed order — level +1, knockouts -51, cleared +6, blind +3.

## Rush, unfinished seed 3

```text
Before  not finished: {"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":3,"won":false,"minutes":240,"level":4,"knockouts":278,"left":0,"drunk":0,"passages":0,"cleared":13,"rooms":31,"scouted":0,"blind":11,"camps":1}
After   not finished: {"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":3,"won":false,"minutes":240,"level":4,"knockouts":280,"left":0,"drunk":0,"passages":0,"cleared":13,"rooms":31,"scouted":0,"blind":11,"camps":1}
```

Changes in printed order — knockouts +2.

## Viewers rush

```text
Before  viewers rush: end 104.8 | peak 142.9 | big gains 6.5 | big losses 6.9 | knockouts 204.0 | finished 4/30
After   viewers rush: end 102.2 | peak 153.5 | big gains 5.2 | big losses 8.7 | knockouts 210.9 | finished 3/30
```

Changes in printed order — end -2.6, peak +10.6, big gains -1.3, big losses +1.8, knockouts +6.9, finished -1.

## Gifts rush

```text
Before  gifts rush: crates/floor 0.9 | common 4/30 | uncommon 20/30 | rare 4/30 | epic 0/30 | legendary 0/30 | surges 7/30 | wall spikes 0/30
After   gifts rush: crates/floor 1.1 | common 4/30 | uncommon 24/30 | rare 5/30 | epic 0/30 | legendary 0/30 | surges 6/30 | wall spikes 0/30
```

Changes in printed order — crates/floor +0.2, uncommon +4, rare +1, surges -1.

## Viewers careful

```text
Before  viewers careful: end 153.8 | peak 154.8 | big gains 2.3 | big losses 0.1 | knockouts 0.2 | finished 30/30
After   viewers careful: end 144.0 | peak 144.8 | big gains 1.9 | big losses 0.1 | knockouts 0.1 | finished 30/30
```

Changes in printed order — end -9.8, peak -10.0, big gains -0.4, knockouts -0.1.

## Gifts careful

```text
Before  gifts careful: crates/floor 1.1 | common 27/30 | uncommon 6/30 | rare 0/30 | epic 0/30 | legendary 0/30 | surges 0/30 | wall spikes 0/30
After   gifts careful: crates/floor 0.9 | common 24/30 | uncommon 3/30 | rare 0/30 | epic 0/30 | legendary 0/30 | surges 0/30 | wall spikes 0/30
```

Changes in printed order — crates/floor -0.2, common -3, uncommon -3.

## Viewers bold

```text
Before  viewers bold: end 282.8 | peak 282.8 | big gains 7.1 | big losses 0.3 | knockouts 0.3 | finished 30/30
After   viewers bold: end 277.5 | peak 277.5 | big gains 2.5 | big losses 0.3 | knockouts 0.3 | finished 30/30
```

Changes in printed order — end -5.3, peak -5.3, big gains -4.6.

## Gifts bold

```text
Before  gifts bold: crates/floor 3.8 | common 15/30 | uncommon 59/30 | rare 31/30 | epic 8/30 | legendary 1/30 | surges 18/30 | wall spikes 0/30
After   gifts bold: crates/floor 3.2 | common 18/30 | uncommon 64/30 | rare 11/30 | epic 3/30 | legendary 0/30 | surges 0/30 | wall spikes 0/30
```

Changes in printed order — crates/floor -0.6, common +3, uncommon +5, rare -20, epic -5, legendary -1, surges -18.

Walking to tools, loot and work consumes time and stamina. Fighting also starts at a different point in the patrol and viewer clocks. Blind-entry credit now lands in its own event at engagement, so it no longer increases the size of a later victory payout. The observed figures combine those effects. The bot retains its existing order priorities and waits for an issued pickup or crate walk before making its next decision.

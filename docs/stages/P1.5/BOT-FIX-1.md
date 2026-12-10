# P1.5 fix round 1 bot comparison

Both runs used `npm run bot 30`, seeds 1–30 and all six policies. Differences are after minus before at the runner’s printed precision. Tier and surge counts are totals across 30 floors. Finish counts use 30 as the denominator.

The accepted P1.5 baseline is `e4de26d`. The final fix-round run used `55117d0`. No balance constants or policy thresholds were tuned.

## Hands

```text
Before  hands: 30/30 finished | minutes 12.2 | knockouts 0.1 | cleared 25.9/31.0 | scouted 24.2 | blind 0.5 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
After   hands: 30/30 finished | minutes 10.7 | knockouts 0.1 | cleared 26.0/31.0 | scouted 24.4 | blind 0.6 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
```

finished +0, minutes -1.5, knockouts +0.0, cleared +0.1, rooms +0.0, scouted +0.2, blind +0.1, hand +0.0, pick +0.0, knock-throughs +0.0, barricades +0.0.

## Tool

```text
Before  tool: 30/30 finished | minutes 15.4 | knockouts 0.1 | cleared 27.9/31.0 | scouted 26.2 | blind 0.4 | hand 0.0 | pick 0.8 | knock-throughs 1.3 | barricades 0.0
After   tool: 30/30 finished | minutes 13.4 | knockouts 0.1 | cleared 27.5/31.0 | scouted 26.1 | blind 0.6 | hand 0.0 | pick 0.5 | knock-throughs 1.1 | barricades 0.0
```

finished +0, minutes -2.0, knockouts +0.0, cleared -0.4, rooms +0.0, scouted -0.1, blind +0.2, hand +0.0, pick -0.3, knock-throughs -0.2, barricades +0.0.

## Builder

```text
Before  builder: 30/30 finished | minutes 38.5 | knockouts 0.2 | cleared 26.2/31.0 | scouted 24.6 | blind 0.5 | hand 0.0 | pick 0.0 | knock-throughs 3.6 | barricades 16.5
After   builder: 30/30 finished | minutes 37.6 | knockouts 0.1 | cleared 26.1/31.0 | scouted 24.5 | blind 0.8 | hand 0.0 | pick 0.0 | knock-throughs 3.0 | barricades 17.4
```

finished +0, minutes -0.9, knockouts -0.1, cleared -0.1, rooms +0.0, scouted -0.1, blind +0.3, hand +0.0, pick +0.0, knock-throughs -0.6, barricades +0.9.

## Rush

```text
Before  rush: 3/30 finished | minutes 223.1 | knockouts 210.9 | cleared 18.8/31.0 | scouted 0.0 | blind 12.9 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
After   rush: 3/30 finished | minutes 222.9 | knockouts 210.2 | cleared 18.9/31.0 | scouted 0.0 | blind 12.8 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
```

finished +0, minutes -0.2, knockouts -0.7, cleared +0.1, rooms +0.0, scouted +0.0, blind -0.1, hand +0.0, pick +0.0, knock-throughs +0.0, barricades +0.0.

## Rush unfinished seed 1

```text
Before  not finished: {"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":1,"won":false,"minutes":240,"level":5,"knockouts":178,"left":0,"drunk":0,"passages":0,"cleared":21,"rooms":31,"scouted":0,"blind":17,"camps":1}
After   not finished: {"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":1,"won":false,"minutes":240,"level":5,"knockouts":178,"left":0,"drunk":0,"passages":0,"cleared":21,"rooms":31,"scouted":0,"blind":17,"camps":1}
```

hand +0, pick +0, knocks +0, barricades +0, minutes +0, level +0, knockouts +0, left +0, drunk +0, passages +0, cleared +0, rooms +0, scouted +0, blind +0, camps +0.

## Rush unfinished seed 2

```text
Before  not finished: {"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":2,"won":false,"minutes":240,"level":5,"knockouts":223,"left":0,"drunk":0,"passages":0,"cleared":19,"rooms":31,"scouted":0,"blind":16,"camps":1}
After   not finished: {"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":2,"won":false,"minutes":240,"level":5,"knockouts":223,"left":0,"drunk":0,"passages":0,"cleared":19,"rooms":31,"scouted":0,"blind":16,"camps":1}
```

hand +0, pick +0, knocks +0, barricades +0, minutes +0, level +0, knockouts +0, left +0, drunk +0, passages +0, cleared +0, rooms +0, scouted +0, blind +0, camps +0.

## Rush unfinished seed 3

```text
Before  not finished: {"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":3,"won":false,"minutes":240,"level":4,"knockouts":280,"left":0,"drunk":0,"passages":0,"cleared":13,"rooms":31,"scouted":0,"blind":11,"camps":1}
After   not finished: {"hand":0,"pick":0,"knocks":0,"barricades":0,"seed":3,"won":false,"minutes":240,"level":4,"knockouts":280,"left":0,"drunk":0,"passages":0,"cleared":13,"rooms":31,"scouted":0,"blind":11,"camps":1}
```

hand +0, pick +0, knocks +0, barricades +0, minutes +0, level +0, knockouts +0, left +0, drunk +0, passages +0, cleared +0, rooms +0, scouted +0, blind +0, camps +0.

## Viewers rush

```text
Before  viewers rush: end 102.2 | peak 153.5 | big gains 5.2 | big losses 8.7 | knockouts 210.9 | finished 3/30
After   viewers rush: end 102.2 | peak 143.8 | big gains 7.0 | big losses 7.6 | knockouts 210.2 | finished 3/30
```

end +0.0, peak -9.7, big gains +1.8, big losses -1.1, knockouts -0.7, finished +0.

## Gifts rush

```text
Before  gifts rush: crates/floor 1.1 | common 4/30 | uncommon 24/30 | rare 5/30 | epic 0/30 | legendary 0/30 | surges 6/30 | wall spikes 0/30
After   gifts rush: crates/floor 1.0 | common 3/30 | uncommon 22/30 | rare 6/30 | epic 0/30 | legendary 0/30 | surges 13/30 | wall spikes 0/30
```

crates/floor -0.1, common -1, uncommon -2, rare +1, epic +0, legendary +0, surges +7, wall spikes +0.

## Viewers careful

```text
Before  viewers careful: end 144.0 | peak 144.8 | big gains 1.9 | big losses 0.1 | knockouts 0.1 | finished 30/30
After   viewers careful: end 148.1 | peak 148.6 | big gains 2.1 | big losses 0.0 | knockouts 0.1 | finished 28/30
```

end +4.1, peak +3.8, big gains +0.2, big losses -0.1, knockouts +0.0, finished -2.

## Gifts careful

```text
Before  gifts careful: crates/floor 0.9 | common 24/30 | uncommon 3/30 | rare 0/30 | epic 0/30 | legendary 0/30 | surges 0/30 | wall spikes 0/30
After   gifts careful: crates/floor 1.0 | common 28/30 | uncommon 2/30 | rare 0/30 | epic 0/30 | legendary 0/30 | surges 0/30 | wall spikes 0/30
```

crates/floor +0.1, common +4, uncommon -1, rare +0, epic +0, legendary +0, surges +0, wall spikes +0.

## Viewers bold

```text
Before  viewers bold: end 277.5 | peak 277.5 | big gains 2.5 | big losses 0.3 | knockouts 0.3 | finished 30/30
After   viewers bold: end 278.6 | peak 278.6 | big gains 6.7 | big losses 0.3 | knockouts 0.3 | finished 30/30
```

end +1.1, peak +1.1, big gains +4.2, big losses +0.0, knockouts +0.0, finished +0.

## Gifts bold

```text
Before  gifts bold: crates/floor 3.2 | common 18/30 | uncommon 64/30 | rare 11/30 | epic 3/30 | legendary 0/30 | surges 0/30 | wall spikes 0/30
After   gifts bold: crates/floor 3.2 | common 22/30 | uncommon 58/30 | rare 15/30 | epic 2/30 | legendary 0/30 | surges 12/30 | wall spikes 0/30
```

crates/floor +0.0, common +4, uncommon -6, rare +4, epic -1, legendary +0, surges +12, wall spikes +0.

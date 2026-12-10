# P1.5 fix round 2 bot comparison

Both runs used `npm run bot 30`, six policies and seeds 1–30. The baseline was game commit `55117d0`. The run at `349bf91` (a documentation-only change from that baseline) reproduced its saved output line for line. The candidate game is `bb30df2`. Each signed difference is candidate minus baseline at the runner's printed precision. Crates and surges are totals over 30 runs. Counts of finished floors use 30 as the denominator.

## Hands

```text
Before  hands: 30/30 finished | minutes 10.7 | knockouts 0.1 | cleared 26.0/31.0 | scouted 24.4 | blind 0.6 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
After   hands: 30/30 finished | minutes 10.7 | knockouts 0.1 | cleared 26.0/31.0 | scouted 24.4 | blind 0.7 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
```

finished +0, minutes +0.0, knockouts +0.0, cleared +0.0, rooms +0.0, scouted +0.0, blind +0.1, hand +0.0, pick +0.0, knock-throughs +0.0, barricades +0.0.

## Tool

```text
Before  tool: 30/30 finished | minutes 13.4 | knockouts 0.1 | cleared 27.5/31.0 | scouted 26.1 | blind 0.6 | hand 0.0 | pick 0.5 | knock-throughs 1.1 | barricades 0.0
After   tool: 30/30 finished | minutes 13.1 | knockouts 0.1 | cleared 27.6/31.0 | scouted 26.2 | blind 0.6 | hand 0.0 | pick 0.6 | knock-throughs 1.1 | barricades 0.0
```

finished +0, minutes -0.3, knockouts +0.0, cleared +0.1, rooms +0.0, scouted +0.1, blind +0.0, hand +0.0, pick +0.1, knock-throughs +0.0, barricades +0.0.

## Builder

```text
Before  builder: 30/30 finished | minutes 37.6 | knockouts 0.1 | cleared 26.1/31.0 | scouted 24.5 | blind 0.8 | hand 0.0 | pick 0.0 | knock-throughs 3.0 | barricades 17.4
After   builder: 30/30 finished | minutes 37.5 | knockouts 0.1 | cleared 26.1/31.0 | scouted 24.6 | blind 0.9 | hand 0.0 | pick 0.0 | knock-throughs 3.0 | barricades 17.3
```

finished +0, minutes -0.1, knockouts +0.0, cleared +0.0, rooms +0.0, scouted +0.1, blind +0.1, hand +0.0, pick +0.0, knock-throughs +0.0, barricades -0.1.

## Rush

```text
Before  rush: 3/30 finished | minutes 222.9 | knockouts 210.2 | cleared 18.9/31.0 | scouted 0.0 | blind 12.8 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
After   rush: 3/30 finished | minutes 222.9 | knockouts 210.2 | cleared 18.9/31.0 | scouted 0.0 | blind 12.8 | hand 0.0 | pick 0.0 | knock-throughs 0.0 | barricades 0.0
```

finished +0, minutes +0.0, knockouts +0.0, cleared +0.0, rooms +0.0, scouted +0.0, blind +0.0, hand +0.0, pick +0.0, knock-throughs +0.0, barricades +0.0.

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
Before  viewers rush: end 102.2 | peak 143.8 | big gains 7.0 | big losses 7.6 | knockouts 210.2 | finished 3/30
After   viewers rush: end 102.2 | peak 143.8 | big gains 7.0 | big losses 7.6 | knockouts 210.2 | finished 3/30
```

end +0.0, peak +0.0, big gains +0.0, big losses +0.0, knockouts +0.0, finished +0.

## Gifts rush

```text
Before  gifts rush: crates/floor 1.0 | common 3/30 | uncommon 22/30 | rare 6/30 | epic 0/30 | legendary 0/30 | surges 13/30 | wall spikes 0/30
After   gifts rush: crates/floor 1.0 | common 3/30 | uncommon 22/30 | rare 6/30 | epic 0/30 | legendary 0/30 | surges 13/30 | wall spikes 0/30
```

crates/floor +0.0, common +0, uncommon +0, rare +0, epic +0, legendary +0, surges +0, wall spikes +0.

## Viewers careful

```text
Before  viewers careful: end 148.1 | peak 148.6 | big gains 2.1 | big losses 0.0 | knockouts 0.1 | finished 28/30
After   viewers careful: end 148.6 | peak 148.8 | big gains 2.1 | big losses 0.0 | knockouts 0.1 | finished 30/30
```

end +0.5, peak +0.2, big gains +0.0, big losses +0.0, knockouts +0.0, finished +2.

## Gifts careful

```text
Before  gifts careful: crates/floor 1.0 | common 28/30 | uncommon 2/30 | rare 0/30 | epic 0/30 | legendary 0/30 | surges 0/30 | wall spikes 0/30
After   gifts careful: crates/floor 1.0 | common 27/30 | uncommon 3/30 | rare 0/30 | epic 0/30 | legendary 0/30 | surges 0/30 | wall spikes 0/30
```

crates/floor +0.0, common -1, uncommon +1, rare +0, epic +0, legendary +0, surges +0, wall spikes +0.

## Viewers bold

```text
Before  viewers bold: end 278.6 | peak 278.6 | big gains 6.7 | big losses 0.3 | knockouts 0.3 | finished 30/30
After   viewers bold: end 277.0 | peak 277.7 | big gains 6.8 | big losses 0.3 | knockouts 0.3 | finished 30/30
```

end -1.6, peak -0.9, big gains +0.1, big losses +0.0, knockouts +0.0, finished +0.

## Gifts bold

```text
Before  gifts bold: crates/floor 3.2 | common 22/30 | uncommon 58/30 | rare 15/30 | epic 2/30 | legendary 0/30 | surges 12/30 | wall spikes 0/30
After   gifts bold: crates/floor 3.3 | common 22/30 | uncommon 57/30 | rare 18/30 | epic 3/30 | legendary 0/30 | surges 12/30 | wall spikes 0/30
```

crates/floor +0.1, common +0, uncommon -1, rare +3, epic +1, legendary +0, surges +0, wall spikes +0.

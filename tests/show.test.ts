import {openDoorFloor} from './open-doors';
import { expect, it } from 'vitest';
import { edgeStep, advance, check, containerCount, edgeCost, grant, issue, neighbours, observe, obstacleAt, readLevel, RULES } from '../src/sim';
import { FAMILY, ROOM_NAMES, methodsFor } from '../src/sim/content';
import { openRubble } from './open-rubble';

it('gives each ordinary name one family and each search mark its container count', () => {
  expect(Object.keys(FAMILY).sort()).toEqual([...ROOM_NAMES].sort());
  expect(new Set(Object.values(FAMILY)).size).toBe(6);
  const s=openDoorFloor(4);
  for(const r of s.rooms) expect(containerCount(r)).toBe(({bare:0,ordinary:2,cluttered:5})[r.mark]);
});

it('opens and pays each container once across a walk-in, retreat and save', () => {
  let s=openDoorFloor(7);
  const r=s.rooms[2]!, g=s.groups[0]!;
  s.hero.at=2;r.containerSteps.fill(s.hero.step);
  Object.assign(r,{mark:'cluttered',knowledge:'cleared',pouchCache:true,searchRoll:0,searchDraught:'health'});
  s.rooms[1]!.knowledge='cleared';
  Object.assign(g,{at:1,behaviour:'patrol',run:[1,2],due:2.5,direction:1});
  g.foes.forEach(f=>f.step=7);g.stroll={to:2,next:1.5};
  s.groups=[g];observe(s);
  const order={type:'search',room:2} as const;
  expect(issue(s,order)).toBeNull();
  expect(advance(s,1.1)).toEqual([{type:'alert',kind:'squatter'},{type:'hunchRoll',face:17,read:15,total:17}]);
  expect(advance(s,.1)).toContainEqual({type:'loot',item:'pouch',id:2,container:0});
  expect(r.opened).toBe(1);
  expect(advance(s,1.2)).toContainEqual({type:'loot',item:'health',id:3,container:1});
  expect(r.opened).toBe(2);
  expect(advance(s,.1)).toContainEqual({type:'walkIn',room:2});
  expect(issue(s,{type:'go',room:1})).toBeNull();
  advance(s,RULES.walkTime);
  s=JSON.parse(JSON.stringify(s));
  s.groups=[]; // isolate the resumed search from a second patrol
  const before=s.hero.stamina;
  expect(issue(s,order)).toBeNull();
  advance(s,RULES.walkTime+3.5);
  expect(s.rooms[2]!.opened).toBe(4);
  expect(advance(s,.1)).toContainEqual({type:'searched',room:2,found:true});
  expect(s.hero.stamina).toBeCloseTo(before-RULES.walkCost-3*8/5);
  expect(s.hero.items.filter(i=>i.def==='pouch')).toHaveLength(1);
  expect(check(s,order)).toBe('alreadySearched');
});

it('searches a bare floor at full cost and leaves it marked when the passage opens', () => {
  const s=openDoorFloor(4), p=s.passages[0]!, r=s.rooms[p.a]!;
  s.groups=[]; s.hero.at=r.id;s.hero.step=r.containerSteps[0];
  Object.assign(r,{mark:'bare',knowledge:'cleared',searchRoll:1});
  expect(issue(s,{type:'search',room:r.id})).toBeNull();
  advance(s,5.9);expect(r.searched).toBe(false);
  expect(advance(s,.1)).toContainEqual({type:'passage',room:r.id});
  expect([r.opened,r.searched,s.hero.stamina]).toEqual([0,true,92]);
});

it('uses Perception alone until scouting, with unknown, range and exact thresholds', () => {
  const s=openDoorFloor(1), r=s.rooms[1]!, foe=s.groups[0]!.foes[0]!;
  // Check the unaided reading of a foe outside the line, then a trained reading.
  r.readOnApproach=false;foe.kind='imp'; foe.level=5; s.hero.scoutSkill=3;
  expect(readLevel(s,r,foe)).toBeNull();
  for(const id of ['lampcap','pendant']) issue(s,{type:'wear',item:grant(s,id).id});
  r.readOnApproach=false;const range=readLevel(s,r,foe)!;
  expect(range[0]).toBeLessThanOrEqual(5);expect(range[1]).toBeGreaterThanOrEqual(5);
  expect(range[1]-range[0]).toBe(3);
  r.scouted=true;
  s.hero.scoutSkill=1;expect(readLevel(s,r,foe)![1]-readLevel(s,r,foe)![0]).toBe(2);
  s.hero.scoutSkill=2;expect(readLevel(s,r,foe)).toEqual([5,5]);
  r.scouted=false;foe.kind='slime';expect(readLevel(s,r,foe)).toEqual([5,5]);
});

it('identifies a stationary neighbour through an open line and remembers the last position', () => {
  const s=openDoorFloor(2);openRubble(s);
  const g=s.groups[0]!;s.groups=[g];g.behaviour='sit';g.at=2;
  observe(s);expect(s.rooms[2]!.memory.present).toBe(true);
  expect(advance(s,2)).toEqual([{type:'alert',kind:'squatter'},{type:'hunchRoll',face:12,read:3,total:7}]);
  g.at=1;observe(s);expect(s.rooms[1]!.memory.foes).toEqual(g.foes);
  g.estimate=[1,3];observe(s);expect(s.rooms[1]!.memory.foes).toEqual(g.foes);
  s.rooms[1]!.scouted=true;observe(s);expect(s.rooms[1]!.memory.foes).toEqual(g.foes);
  const edge=neighbours(s,0).find(n=>n.room.id===1)!.edge;
  edge.obstacle='rubble';g.at=2;observe(s);
  expect(s.rooms[1]!.inSight).toBe(false);
  expect(s.rooms[2]!.memory.present).toBe(false);
});

it('prices and opens a cracked wall through the obstacle table', () => {
  const s=openDoorFloor(1), r=s.rooms.find(r=>r.sealed)!;
  s.groups=[];s.hero.at=neighbours(s,r.id,true)[0]!.room.id;
  s.hero.step=edgeStep(s.rooms[s.hero.at],r);
  const order={type:'edge',method:'pickaxe',from:s.hero.at,to:r.id} as const;
  expect(obstacleAt(s,order.from,order.to)).toBe('cracked');
  expect(edgeCost(s,order)).toEqual(methodsFor('cracked').pickaxe);
  const tool=grant(s,'pickaxe');issue(s,{type:'pickUp',item:tool.id});
  expect(issue(s,order)).toBeNull();advance(s,10);
  expect([r.sealed,s.hero.stamina,tool.usesLeft]).toEqual([false,80,2]);
});

import {boxes,five} from './boxes';
import {openDoorFloor} from './open-doors';
import { expect, it } from 'vitest';
import { advance, check, knownFloorItems, roomView, grant, issue, neighbours, observe, readLevel, route, RULES } from '../src/sim';
import { FAMILY } from '../src/sim/content';
import { chooseCareful, equipBest } from '../tools/botlib';
import { openRubble } from './open-rubble';

it('sees exactly three open doors with Perception 3, including terrain but never around a bend', () => {
  const s = openDoorFloor(7);
  openRubble(s);
  const branch = neighbours(s, 1).find(n => n.edge.kind === 'ladder')!.room;
  observe(s);
  expect([s.rooms[2]!.inSight,s.rooms[3]!.inSight,branch.knowledge]).toEqual([true,false,'unknown']);
  expect(issue(s,{type:'wear',item:grant(s,'lampcap').id})).toBeNull();
  const far = s.rooms[3]!;
  expect([far.inSight,far.visited,branch.knowledge]).toEqual([true,false,'unknown']);
  expect(s.rooms[4]!.inSight).toBe(false);
  s.hero.at = 1;
  observe(s);
  expect(branch.inSight).toBe(true);
  s.hero.at = 0;
  observe(s);
  expect([branch.inSight,branch.knowledge]).toEqual([false,'scouted']);
});

it.each(['rubble','barricade','wall'] as const)('stops at %s and resumes when it opens', blocker => {
  const s = openDoorFloor(1);
  const edge = neighbours(s,1).find(n => n.room.id === 2)!.edge;
  if (blocker === 'wall') edge.kind = 'wall';
  else if (blocker === 'rubble') edge.obstacle = 'rubble';
  else edge.barricade = {};
  observe(s);
  expect([s.rooms[1]!.inSight,s.rooms[2]!.inSight]).toEqual([true,false]);
  edge.kind = 'door'; delete edge.obstacle; delete edge.barricade;
  observe(s);
  expect(s.rooms[2]!.inSight).toBe(true);
});

it.each(['scout','go'] as const)('shows contents through the opening before %s and remembers them after', action => {
  const s=openDoorFloor(7), r=s.rooms[1]!, g=s.groups[0]!;
  s.groups=[g]; Object.assign(g,{at:r.id,behaviour:'sit'});
  boxes(r,[...five]);Object.assign(r,{opened:2,hunch:'worth'});
  const item=grant(s,'pot'); item.place={type:'floor',room:r.id};
  const family=FAMILY[r.name as keyof typeof FAMILY];
  const edges=neighbours(s,r.id).map(n=>n.edge);
  const seen={look:'known',family,contents:expect.objectContaining({containers:5,opened:2})};
  function inspect() {
    return {view:roomView(r),loot:knownFloorItems(s,r.id),
      danger:route(s,s.hero.at,r.id)?.some(id=>s.rooms[id]!.memory.present)};
  }
  observe(s);
  expect(edges.length).toBeGreaterThan(1);
  expect(inspect()).toEqual({view:seen,loot:[item],danger:true});
  expect(check(s,{type:'pickUp',item:item.id})).toBeNull();
  s.groups=[]; observe(s);
  expect(inspect()).toEqual({view:seen,loot:[item],danger:false});
  s.groups=[g]; g.estimate=[1,3]; observe(s);
  expect(inspect()).toEqual({view:seen,loot:[item],danger:true});
  expect(r.memory.foes).toEqual(g.foes);
  s.hero.at=10; observe(s);
  expect(r.inSight).toBe(false);
  expect(roomView(r)).toEqual({...seen,look:'remembered'});
  s.hero.at=0;s.hero.step=8; observe(s); s.rng.s=1;
  expect(issue(s,{type:action,room:r.id})).toBeNull();
  if(action==='go') advance(s,RULES.walkTime);
  expect(neighbours(s,r.id).map(n=>n.edge)).toEqual(edges);
  expect(roomView(r)).toMatchObject({look:'known',family,contents:{containers:5,opened:2,hunch:'worth',memory:{foes:g.foes}}});
  expect(knownFloorItems(s,r.id)).toEqual([item]);
  s.hero.at=10; observe(s);
  expect(roomView(r)).toMatchObject({look:'remembered',contents:{opened:2,memory:{foes:g.foes}}});
});

it.each(['hands','tool'] as const)('keeps the %s player indifferent to hidden loot and clutter',policy=>{
  const s=openDoorFloor(7); s.hero.at=1;s.groups=s.groups.filter(g=>g.at!==1); s.rooms[1]!.knowledge='cleared'; observe(s);
  // Place the tempting contents in the other branch, away from the first scout order.
  const frontier=neighbours(s,1).filter(n=>n.room.knowledge!=='cleared');
  for(const n of frontier){n.edge.door!.state='shut';Object.assign(n.room,{knowledge:'unknown',readOnApproach:false,scouted:false});}
  observe(s);
  expect(frontier.length).toBeGreaterThan(1);
  const target=frontier[frontier.length-1]!.room.id;
  function choose(rich:boolean) {
    const copy=structuredClone(s);
    if(rich) {
      const r=copy.rooms[target]!;
      boxes(r,[...five]);Object.assign(r,{draught:true,hunch:'worth',loot:['pickaxe']});
      grant(copy,'fireaxe').place={type:'floor',room:target};
    }
    equipBest(copy,policy==='tool'); chooseCareful(copy,true,policy);
    return copy.act.type==='walk'?copy.act.after!:copy.act;
  }
  const choice=choose(false);
  expect(choice.type).toBe('scout');
  if(choice.type==='scout') expect(choice.room).not.toBe(target);
  expect(choose(true)).toEqual(choice);
});

it('reads occupants on entry and replays the first engagement exactly', () => {
  const play = () => {
    const s=openDoorFloor(7), g=s.groups[0]!, r=s.rooms[1]!;
    s.groups=[g]; Object.assign(g,{at:1,behaviour:'sit',estimate:null});
    grant(s,'pot').place={type:'floor',room:1};
    observe(s);expect(roomView(r).contents?.memory.foes).toEqual(g.foes);
    const start=s.hero.at, hp=s.hero.hp;
    expect(issue(s,{type:'go',room:1})).toBeNull();
    expect([s.hero.at,s.hero.hp,r.visited,s.stats.blind]).toEqual([start,hp,false,0]);
    expect(check(s,{type:'stop'})).toBeNull();
    expect(advance(s,1.5)).not.toContainEqual(expect.objectContaining({type:'enter'}));
    expect(roomView(r).contents?.memory.foes).toEqual(g.foes);
    expect(knownFloorItems(s,1)).toHaveLength(1);
    expect(s.act.type).toBe('walk');
    const events=advance(s,.4);
    expect(events).toContainEqual(expect.objectContaining({type:'enter',blind:false}));
    expect([s.act.type,s.stats.blind,r.visited]).toEqual(['fight',0,true]);
    return {s,events};
  };
  expect(play()).toEqual(play());
});

it('identifies a patrol entering the visible destination mid-crossing',()=>{
  const s=openDoorFloor(7),g=s.groups[0]!;
  openRubble(s);
  s.groups=[g]; Object.assign(g,{at:2,from:2,behaviour:'patrol',run:[2,1],direction:1,due:RULES.step,estimate:null});
  g.foes.forEach(f=>f.step=1);
  expect(issue(s,{type:'go',room:1})).toBeNull();
  expect(s.stats.blind).toBe(0);
  const events=advance(s,RULES.walkTime);
  expect(events).toContainEqual(expect.objectContaining({type:'enter',room:1,blind:false}));
  expect(s.stats.blind).toBe(0);
});

it('reads each foe on a seen entry without a notice draw, scout cost, or training', () => {
  const s = openDoorFloor(7), g = s.groups[0]!, r = s.rooms[1]!;
  s.groups = [g]; g.behaviour = 'sit'; g.at = 1;
  g.foes = ['rat','bat','warden'].map(kind=>({...g.foes[0]!,kind,level:4}));
  r.visited = true; // isolate entry from the separate first-visit junction hunch
  s.hero.scoutSkill = 1;
  const rng = s.rng.s, stamina = s.hero.stamina;
  expect(issue(s,{type:'go',room:1})).toBeNull();
  const events = advance(s,RULES.walkTime);
  expect(events).toEqual([{type:'alert',kind:'rat'},{type:'hunchRoll',face:17,read:8,total:9},{type:'enter',room:1,foes:3,kind:'rat',blind:false},
    ...['rat','bat','warden'].map(kind=>expect.objectContaining({type:'viewers',kind,amount:1,reasons:['firstKind']}))]);
  expect([s.rng.s,s.hero.stamina,s.hero.scoutSkill,s.hero.scoutUses,s.stats.scouted,s.stats.blind])
    .toEqual([rng,stamina-5*RULES.walkCost/RULES.steps,1,0,0,0]);
  expect(r.memory.foes).toEqual(g.foes);
  const levels = r.memory.foes.map(f=>readLevel(s,r,f));
  expect(levels[0]).toEqual([4,4]);
  expect(levels[1]![1]-levels[1]![0]).toBe(2);
  expect(levels[2]).toBeNull();
});

it('reads a walk-in immediately and remembers an identified group only at its observed destination', () => {
  const s = openDoorFloor(7), g = s.groups[0]!;
  openRubble(s); s.hero.at = 2;
  Object.assign(g,{at:1,behaviour:'patrol',run:[1,2],due:0,direction:1}); s.groups = [g];
  observe(s);
  expect(s.rooms[1]!.memory.present).toBe(true);
  expect(advance(s,RULES.step+5)).toContainEqual({type:'walkIn',room:2});
  expect([s.rooms[2]!.memory.kind,s.hero.scoutUses]).toEqual([g.foes[0]!.kind,0]);
  s.rooms[1]!.scouted = true; // the destination is known as well as the group
  s.hero.at = 0; s.act = {type:'idle'}; delete g.engaged; g.notice=0; g.due = 0; observe(s);
  expect(advance(s,RULES.step+1)).toEqual([{type:'alert',kind:'squatter'}]);
  expect([s.rooms[2]!.memory.present,s.rooms[1]!.memory.kind]).toEqual([false,g.foes[0]!.kind]);
});

import {openDoorFloor} from './open-doors';
import {expect,it} from 'vitest';
import {advance,check,edgeStep,grant,issue,observe,resumeRoomSave,RULES,type GameState} from '../src/sim';

function floor() {
  const s=openDoorFloor(21);
  s.groups=[];
  for(const r of s.rooms) Object.assign(r,{knowledge:'cleared',camp:false,visited:true,sealed:false});
  s.hero.step=0;
  return s;
}
function runWalk(s:GameState) {
  for(let t=0;t<300 && s.act.type==='walk';t++) advance(s,RULES.step);
  expect(s.act.type).not.toBe('walk');
}
it('crosses eight strides in one walkTime for one walkCost, with exact saved redirection',()=>{
  const s=floor(), energy=s.hero.stamina;
  issue(s,{type:'go',room:0,step:8});
  advance(s,2.9); expect(s.hero.step).toBe(7);
  advance(s,.1); expect([s.act.type,s.hero.step,s.hero.stamina]).toEqual(['idle',8,energy-RULES.walkCost]);
  issue(s,{type:'go',room:0,step:0}); advance(s,.8);
  expect(s.hero.step).toBe(6);
  const restored=JSON.parse(JSON.stringify(s));
  for(const a of [s,restored]) {issue(a,{type:'go',room:0,step:7});advance(a,.4);expect(a.hero.step).toBe(6);advance(a,.1);expect(a.hero.step).toBe(7);}
  expect(s).toEqual(restored);
});
it('charges the approach and one whole crossing for a ladder',()=>{
  const s=floor(), edge=s.edges.find(e=>e.kind==='ladder' && !e.obstacle)!;
  s.hero.at=edge.a; s.hero.step=6;
  const end=edgeStep(s.rooms[edge.b],s.rooms[edge.a]);
  issue(s,{type:'go',room:edge.b,step:end}); runWalk(s);
  expect(s.hero.stamina).toBe(100-10*RULES.walkCost/RULES.steps);
});
it('allows a prompt retreat from the threshold and remembers the foes across reload',()=>{
  const s=openDoorFloor(7),g=s.groups[0]; s.groups=[g];
  Object.assign(g,{at:1,behaviour:'sit',estimate:null});g.foes.forEach(f=>{f.step=4;f.level=s.hero.level;});
  s.hero.step=8;
  const walk=(room:number,step:number)=>{expect(issue(s,{type:'go',room,step})).toBeNull();runWalk(s);};
  walk(1,0); expect(s.act.type).toBe('idle');
  expect(check(s,{type:'camp',room:1})).toBe('fightFirst');
  expect(check(s,{type:'search',room:1})).toBe('fightFirst');
  walk(0,8); walk(1,0); expect(s.stats.blind).toBe(0);
  expect(s.viewers.changes.some(c=>c.reasons.includes('blind'))).toBe(false);
  walk(1,1); expect(s.act.type).toBe('fight');
  expect(s.viewers.changes.filter(c=>c.reasons.includes('blind'))).toHaveLength(0);
  walk(0,8);Object.assign(s,JSON.parse(JSON.stringify(s)));walk(1,1);
  expect(s.act.type).toBe('fight');expect(s.stats.blind).toBe(0);
  expect(s.viewers.changes.filter(c=>c.reasons.includes('blind'))).toHaveLength(0);
});
it('waits for reach when a patrol arrives outside three steps',()=>{
  const s=openDoorFloor(4),g=s.groups[0]; s.groups=[g];
  s.hero.at=1;s.hero.step=4; s.rooms[1].camp=false;
  Object.assign(g,{at:0,from:0,behaviour:'patrol',run:[0,1],direction:1,due:0});observe(s);
  expect(advance(s,.1)).toEqual([{type:'alert',kind:'rat'}]);
  expect([g.at,s.act.type]).toEqual([0,'idle']);
  advance(s,4);expect([g.at,g.foes[0].step,s.act.type]).toEqual([1,0,'idle']);
  expect(advance(s,1)).toContainEqual({type:'walkIn',room:1});
  expect(s.act.type).toBe('fight');expect(g.foes.every(f=>Number.isInteger(f.step))).toBe(true);
});
it('stores drops at their source after moving and reloading',()=>{
  const s=floor(),h=s.hero,r=s.rooms[0];h.step=6;
  const gear=grant(s,'pot');issue(s,{type:'pickUp',item:gear.id});issue(s,{type:'leave',item:gear.id});
  r.mark='ordinary';r.searchFound=true;r.pouchCache=true;
  issue(s,{type:'search',room:0,container:0});advance(s,15);
  const found=h.items.find(i=>i.source?.kind==='container')!;
  const restored=JSON.parse(JSON.stringify(s)) as GameState;
  expect(restored.hero.items.find(i=>i.id===gear.id)?.step).toBe(6);
  expect(restored.hero.items.find(i=>i.id===found.id)?.step).toBe(r.containerSteps[0]);
});

it('keeps a kill drop on the defeated enemy and an overflow on its crate through reload',()=>{
  const s=openDoorFloor(7),g=s.groups[0];s.groups=[g];g.at=1;g.behaviour='sit';
  g.foes=[{...g.foes[0],step:4,hp:1,maxHp:1}];s.rooms[1].loot=['pot'];
  issue(s,{type:'go',room:1});advance(s,5);
  const drop=s.hero.items.find(i=>i.source?.kind==='foe')!;
  expect([s.hero.step,drop.step]).toEqual([1,4]);
  for(let n=0;n<36;n++) {
    const ring=grant(s,'ring');
    expect(issue(s,{type:'pickUp',item:ring.id})).toBeNull();runWalk(s);
    expect(ring.place.type).toBe('pack');
  }
  const id=s.gifts.crates.length;
  s.gifts.crates.push({id,room:1,step:7,tier:'common',def:'ribbon',pending:false,opened:false});
  expect(issue(s,{type:'openCrate',crate:id})).toBeNull();advance(s,4);
  const copy=JSON.parse(JSON.stringify(s)) as GameState;
  expect(copy.hero.items.find(i=>i.source?.kind==='foe')?.step).toBe(4);
  expect(copy.hero.items.find(i=>i.source?.kind==='crate')?.step).toBe(7);
  expect(issue(copy,{type:'openCrate',crate:id})).toBe('outOfReach');
});

it('applies exhaustion to the next stride, including a partial ladder crossing',()=>{
  const s=floor(),h=s.hero,unit=RULES.walkCost/RULES.steps;
  h.stamina=unit;
  const hp=h.hp;
  expect(issue(s,{type:'go',room:h.at,step:2})).toBeNull();
  advance(s,.4);expect([h.step,h.stamina,h.hp]).toEqual([1,0,hp]);
  advance(s,.7);expect(h.step).toBe(1);
  advance(s,.1);expect([h.step,h.hp]).toEqual([2,hp-RULES.exhaustedWalkHp/RULES.steps]);
  const edge=s.edges.find(e=>e.kind==='ladder' && !e.obstacle)!;
  h.at=edge.a;h.step=edgeStep(s.rooms[edge.a],s.rooms[edge.b]);h.stamina=unit;
  expect(issue(s,{type:'go',room:edge.b,step:edgeStep(s.rooms[edge.b],s.rooms[edge.a])})).toBeNull();
  advance(s,1.2);expect(h.at).toBe(edge.a);
  expect(h.hp).toBe(hp-2*RULES.exhaustedWalkHp/RULES.steps);
  const loaded=JSON.parse(JSON.stringify(s));advance(s,5);advance(loaded,5);
  expect(h.at).toBe(edge.b);expect(s).toEqual(loaded);
});

it.each([true,false])('redirects at rung three through reload, onward=%s',onward=>{
  const s=floor(),edge=s.edges.find(e=>e.kind==='ladder' && !e.obstacle)!;
  const start=s.rooms[edge.a],end=s.rooms[edge.b];
  s.hero.at=start.id;s.hero.step=edgeStep(start,end);
  const go={type:'go',room:end.id,step:edgeStep(end,start)} as const;
  issue(s,go);advance(s,1.2); // third rung plus the fraction of a rung in the fixed tick
  const rung=s.hero.ladder!.rung;expect(Math.floor(rung)).toBe(3);
  const copy=JSON.parse(JSON.stringify(s)) as GameState;
  for(const a of [s,copy]) {
    expect(issue(a,onward?go:{type:'go',room:start.id,step:edgeStep(start,end)})).toBeNull();
    expect(a.hero.ladder).toMatchObject({to:end.id,rung});
    runWalk(a);
    expect(a.hero.at).toBe(onward?end.id:start.id);
    expect(a.hero.stamina).toBeCloseTo(100-(onward?RULES.steps:2*rung)*RULES.walkCost/RULES.steps,8);
  }
  expect(s).toEqual(copy);
});
it.each([[2,[2,1,0,3,4]],[3,[3,4,2,1,0]]])('continues from container %s by distance, breaking a tie downwards',(first,expected)=>{
  const s=floor(),r=s.rooms[0];r.mark='cluttered';r.containerSteps=[1,2,4,6,7];s.hero.step=r.containerSteps[Number(first)];
  expect(issue(s,{type:'search',room:r.id,container:Number(first)})).toBeNull();
  advance(s,30);expect(r.openOrder).toEqual(expected);
});
it('a failed look learns nothing and can be repeated at once for six stamina',()=>{
  const s=openDoorFloor(2),r=s.rooms[1],before=structuredClone(r);
  s.hero.step=edgeStep(s.rooms[0],r);s.rng.s=0;
  const events:import('../src/sim').GameEvent[]=[];
  const look={type:'scout',room:1} as const;
  expect(issue(s,look,events)).toBeNull();
  expect(events).toContainEqual({type:'lookFailed',room:1});expect(r).toEqual(before);
  s.rng.s=1;expect(issue(s,look,events)).toBeNull();
  expect(events.some(e=>e.type==='scouted')).toBe(true);
  expect([s.hero.scoutUses,s.hero.stamina,s.time]).toEqual([2,100-2*RULES.scoutCost,0]);
});
it('requires the tent for rest, ends it on walking and lets a patrol interrupt camp',()=>{
  const s=openDoorFloor(4),r=s.rooms[0],g=s.groups[0];s.groups=[];
  s.hero.hp=8;s.hero.stamina=10;advance(s,2);expect([s.hero.hp,s.hero.stamina]).toEqual([8,10]);
  expect(issue(s,{type:'rest',room:0})).toBeNull();runWalk(s);expect(s.act.type).toBe('rest');
  advance(s,1);expect(s.hero.hp).toBeGreaterThan(8);expect(s.hero.stamina).toBeGreaterThan(10);
  issue(s,{type:'go',room:0,step:r.campStep-1});runWalk(s);
  const hp=s.hero.hp;advance(s,1);expect(s.hero.hp).toBe(hp);
  issue(s,{type:'rest',room:0});runWalk(s);
  Object.assign(g,{at:1,from:1,behaviour:'patrol',run:[1,0],direction:1,due:0});s.groups=[g];
  expect(advance(s,.1).some(e=>e.type==='walkIn')).toBe(false);
  expect(advance(s,4)).toContainEqual({type:'walkIn',room:0});
  expect(g.at).toBe(0);expect(s.act.type).toBe('fight');
});

it('keeps resting through pack orders and only walks for a pickup away from the tent',()=>{
  const s=openDoorFloor(7);s.groups=[];s.hero.stamina=10;
  expect(issue(s,{type:'rest',room:0})).toBeNull();runWalk(s);
  const ring=grant(s,'ring'),second=grant(s,'ring'),drink=grant(s,'health');
  const packOrders=[
    {type:'pickUp',item:ring.id}, {type:'turn',item:ring.id,turn:1},
    {type:'move',item:ring.id,x:4,y:2,turn:0}, {type:'wear',item:ring.id},
    {type:'takeOff',item:ring.id}, {type:'merge',item:second.id,target:ring.id},
    {type:'pickUp',item:drink.id}, {type:'pocket',item:drink.id}, {type:'drink',item:drink.id},
    {type:'leave',item:ring.id}, {type:'pickUp',item:ring.id},
    {type:'go',room:0,step:s.hero.step}
  ] as const;
  for(const order of packOrders) {
    expect(issue(s,order),order.type).toBeNull();expect(s.act.type,order.type).toBe('rest');
  }
  const stamina=s.hero.stamina;advance(s,1);expect(s.hero.stamina).toBeGreaterThan(stamina);
  const away=grant(s,'ring');away.step=s.hero.step===0?1:s.hero.step-1;
  expect(issue(s,{type:'pickUp',item:away.id})).toBeNull();expect(s.act.type).toBe('walk');
  runWalk(s);expect(away.place.type).toBe('pack');expect(s.act.type).toBe('idle');
});

it.each([true,false])('continues an e4de26d save at exactly rung 3 before the clock runs, onward=%s',onward=>{
  const s=floor(),e=s.edges.find(e=>e.kind==='ladder' && !e.obstacle)!;
  s.hero.at=e.a;s.hero.step=edgeStep(s.rooms[e.a],s.rooms[e.b]);
  const go={type:'go',room:e.b,step:edgeStep(s.rooms[e.b],s.rooms[e.a])} as const;
  issue(s,go);if(s.act.type!=='walk') throw Error('expected climb');
  s.act.ladderProgress=3;s.hero.stamina-=3*RULES.walkCost/RULES.steps;
  const loaded=JSON.parse(JSON.stringify(s)) as GameState;
  resumeRoomSave(loaded);const stamina=loaded.hero.stamina;
  expect(loaded.hero.ladder?.rung).toBe(3);
  issue(loaded,onward?go:{type:'go',room:e.a,step:s.hero.step});runWalk(loaded);
  expect(stamina-loaded.hero.stamina).toBe((onward?5:3)*RULES.walkCost/RULES.steps);
});

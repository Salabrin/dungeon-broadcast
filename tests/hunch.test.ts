import {boxes,five} from './boxes';
import {expect,it} from 'vitest';
import {advance,containerCount,createGame,edgeStep,issue,observe,RULES,searchHunch,startFloor,type GameEvent} from '../src/sim';
import {emptyRoom} from '../src/sim/fill';
import {link} from '../src/sim/geometry';
import {logLine} from '../src/ui/strings';

function floor(seed=1,block:'door'|'rubble'|'boards'|'wall'|'hatch'|'open'='open',wide=false) {
  const a=emptyRoom(0,0,0,2,wide?24:8);
  const b=emptyRoom(1,block==='hatch'?0:wide?3:1,block==='hatch'?1:0,2,8);
  a.entrance=true;
  a.name=b.name='plain room';
  boxes(a,wide?[1,4,6,8,11,13,16,18,20,23]:[2,6]);boxes(b,[2,6]);
  a.campStep=wide?13:5;
  const e=link(a,b);
  if(block==='door') e.door={state:'shut',hp:10};
  if(block==='wall') e.kind='wall';
  if(block==='rubble') e.obstacle='rubble';
  if(block==='boards') e.barricade={hp:10};
  return startFloor(seed,{s:seed},{rooms:[a,b],edges:[e],groups:[],passages:[]});
}
const rolls=(events:GameEvent[])=>events.filter(e=>e.type==='hunchRoll');

it('batches two rooms across an open door at the start and logs one shared verdict',()=>{
  const s=floor(),start=s.rng.s;
  expect(s.hunchBatch?.spots).toHaveLength(4);
  expect(rolls(advance(s,.99))).toEqual([]);
  expect(s.rooms.every(r=>!r.containerChecks)).toBe(true);
  const events=rolls(advance(s,.01));
  const all=s.rooms.flatMap(r=>r.containerChecks!);
  expect(all).toHaveLength(4);
  const face=all[0].face,read=all.filter(c=>face>=c.need).length;
  expect(all.every(c=>c.face===face)).toBe(true);
  expect(events).toEqual([{type:'hunchRoll',face,read,total:4}]);
  expect(logLine(events[0],String)?.[0]).toBe('Hunch '+face+': '+(read?'read '+read+' of 4':'nothing stands out'));
  expect(s.rng.s).toBe(start);
  expect(s.hero.hunches).toBe(Number(read>0));
  expect(rolls(advance(s,10))).toEqual([]);
});

it.each(['door','wall','rubble','boards'] as const)('keeps a %s opaque',block=>{
  const s=floor(1,block);
  expect(s.hunchBatch?.spots.map(c=>c.room)).toEqual([0,0]);
  advance(s,3);
  expect(s.rooms[1].containerChecks).toBeUndefined();
  expect(searchHunch(s.rooms[1])).toBeNull();
});

it('opens a batch at the instant a door swings, even with enemies and a fight',()=>{
  const s=floor(1,'door');
  s.hero.step=8;
  const g=createGame(1).groups[0];
  Object.assign(g,{home:1,at:1,behaviour:'sit'});
  g.foes=[{...g.foes[0],kind:'rat',step:1,hp:100,maxHp:100}];s.groups=[g];
  advance(s,3);
  expect(issue(s,{type:'edge',from:0,to:1,method:'open'})).toBeNull();
  advance(s,RULES.doorTime-.001);expect(s.hunchBatch).toBeUndefined();
  advance(s,.001);
  expect(s.hunchBatch?.at).toBeCloseTo(3+RULES.doorTime);
  expect(s.hunchBatch?.spots.map(c=>c.room)).toEqual([1,1]);
  const events=advance(s,1);
  expect(s.act.type).toBe('fight');
  expect(rolls(events)).toHaveLength(1);
  expect(s.rooms[1].visited).toBe(false);
  expect(s.rooms[1].containerChecks).toHaveLength(2);
});

it('looks through a hatch only on the aligned landing or ladder',()=>{
  const s=floor(1,'hatch'),[a,b]=s.rooms;
  advance(s,3);expect(b.containerChecks).toBeUndefined();
  s.hero.step=edgeStep(a,b);observe(s);
  expect(s.hunchBatch?.spots.map(c=>c.room)).toEqual([1,1]);
  advance(s,1);expect(b.containerChecks).toHaveLength(2);
  const t=floor(1,'hatch');advance(t,3);
  t.hero.step=edgeStep(t.rooms[0],t.rooms[1]);
  t.hero.ladder={to:1,rung:3,travelled:0};observe(t);
  expect(t.hunchBatch?.spots).toHaveLength(2);
});

it('takes just the in-range hall spots then queues the next ones throughout the plate',()=>{
  const s=floor(2,'door',true),r=s.rooms[0];
  Reflect.deleteProperty(s,'hunchBatch');s.hero.step=0;observe(s);
  expect(r.containerSteps).toEqual([1,4,6,8,11,13,16,18,20,23]);
  expect(s.hunchBatch?.spots).toHaveLength(7);
  expect(searchHunch(r,7)).toBeNull();
  expect(issue(s,{type:'go',room:0,step:8})).toBeNull();
  advance(s,.7);expect(s.hunchBatch?.spots).toHaveLength(7);
  advance(s,.1);expect(s.hunchBatch?.spots).toHaveLength(8);
  expect(rolls(advance(s,.2))[0].total).toBe(8);
  expect(searchHunch(r,8)).toBeNull();
  const first=s.hunchBatch!;
  advance(s,1.19);
  expect(s.hunchBatch).toBe(first);
  expect(first.waiting).toEqual([{room:0,index:8}]);
  expect(r.containerChecks).toHaveLength(8);
  const copy=JSON.parse(JSON.stringify(s));
  advance(s,.01);
  expect(s.hunchBatch?.at).toBeCloseTo(2.2);
  expect(s.hunchBatch?.spots).toEqual(first.waiting);
  const next=rolls(advance(s,1));
  expect(next).toHaveLength(1);expect(next[0].total).toBe(2);
  expect(r.containerChecks).toHaveLength(10);
  expect(r.containerChecks!.slice(-2).every(c=>c.face===next[0].face)).toBe(true);
  expect(rolls(advance(copy,1.01))).toEqual(next);
  expect(copy.rooms).toEqual(s.rooms);
  expect(rolls(advance(s,5))).toEqual([]);
});

it('keeps a spot admitted during the verdict even if the door shuts before the next roll',()=>{
  const s=floor(1,'door');advance(s,1);
  s.edges[0].door!.state='open';observe(s);observe(s);
  s.edges[0].door!.state='shut';observe(s);
  expect(rolls(advance(s,2.2))[0].total).toBe(2);
  expect(s.rooms[1].containerChecks).toHaveLength(2);
});

it('uses skill at close, and fixed shifts independent of the approach',()=>{
  for(let seed=1;seed<=30;seed++){
    const a=floor(seed),b=floor(seed,'door');
    a.hero.intuition=2;a.hero.hunches=8;
    advance(a,1);advance(b,3);
    b.hero.step=8;b.edges[0].door!.state='open';observe(b);advance(b,1);
    expect(a.rooms[1].containerChecks!.map(c=>c.need-10)).toEqual(b.rooms[1].containerChecks!.map(c=>c.need-16));
  }
});

it.each([25,40,55,70])('reads within three points of %i percent across judged containers',percent=>{
  const skill=[25,40,55,70].indexOf(percent),base=[16,13,10,7][skill];
  let n=0,hits=0;
  for(let seed=1;seed<=30;seed++) {
    const s=createGame(seed);s.groups=[];
    for(const r of s.rooms) {
      if(!containerCount(r)) continue;
      s.hero.at=r.id;s.hero.step=r.wallSteps.right/2;
      s.hero.intuition=skill;s.hero.hunches=skill*4;
      observe(s);
      const events=rolls(advance(s,2.2));
      expect(s.hero.hunches).toBe(skill*4+events.filter(e=>e.read).length);
      for(const e of events) {n+=e.total;hits+=e.read;}
    }
    for(const r of s.rooms) for(const c of r.containerChecks ?? []) {
      expect(Number.isInteger(c.need) && Math.abs(c.need-base)<=4).toBe(true);
      if(c.face<c.need) expect(c.mark).toBeNull();
    }
  }
  expect(n).toBeGreaterThan(2000);
  expect(Math.abs(100*hits/n-percent)).toBeLessThanOrEqual(3);
});

it.each(['supply','empty','draught'] as const)('marks only conclusive reads for %s', kind=>{
  const mark=kind==='empty'?'empty':'worth';
  let passed=0,failed=0;
  for(let seed=1;seed<=30;seed++){
    const s=floor(seed),r=s.rooms[1];
    boxes(r,[...five]);
    r.containers=r.containerSteps.map((_,i)=>({spot:i+1,drawing:'barrel',holds:i!==1||kind==='empty'
      ?undefined:kind==='supply'?{kind}:{kind,item:'tonic'}}));
    Reflect.deleteProperty(s,'hunchBatch');observe(s);
    advance(s,1);
    for(const c of r.containerChecks!) {
      const hit=c.face>=c.need,reward=c.index===1;
      if(reward) {if(hit) passed++;else failed++;}
      expect(searchHunch(r,c.index)).toBe(hit?(reward?mark:'empty'):null);
      r.openOrder=[c.index];
      expect(searchHunch(r,c.index)).toBeNull();
      r.openOrder=[];
    }
  }
  expect(Math.min(passed,failed)).toBeGreaterThan(0);
});

it('gives one practice per successful batch, every fourth practice raises intuition',()=>{
  let hits=0;
  for(let seed=1;seed<=30;seed++){
    const s=floor(seed);s.hero.hunches=3;
    const e=rolls(advance(s,1))[0];
    hits+=Number(e.read>0);
    expect(s.hero.hunches).toBe(e.read?4:3);
    expect(s.hero.intuition).toBe(e.read?1:0);
    expect(rolls(advance(s,3))).toEqual([]);
  }
  expect(hits).toBeGreaterThan(0);expect(hits).toBeLessThan(30);
});

it('keeps a bare room free of container rolls',()=>{
  const s=floor(1,'door');Reflect.deleteProperty(s,'hunchBatch');boxes(s.rooms[0],[]);observe(s);
  expect(rolls(advance(s,3))).toEqual([]);
});

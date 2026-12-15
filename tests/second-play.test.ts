import {fixedFloor as createGame} from './fixed-floor';
import {expect,it} from 'vitest';
import {advance,atTop,check,edgeBetween,issue,observe,readLevel,scanHunches,advanceHunches,searchHunch} from '../src/sim';
import type {GameEvent} from '../src/sim';

it.each([false,true])('opening onto the seed 7 squatter alerts at the swing end and fights on contact, peep %s',peep=>{
  const s=createGame(7),room=s.rooms[1];s.hero.step=8;s.rng.s=1;
  if(peep) expect(issue(s,{type:'scout',from:0,room:1})).toBeNull();
  const hp=s.hero.hp, stamina=s.hero.stamina;
  expect(issue(s,{type:'edge',from:0,to:1,method:'open'})).toBeNull();
  advance(s,.749);expect([s.hero.at,s.act.type]).toEqual([0,'work']);
  expect(advance(s,.001)).toEqual([]);
  expect([s.hero.at,s.hero.step,s.act.type,room.memory.present,s.hero.hp,s.hero.stamina]).toEqual([0,8,'idle',true,hp,stamina]);
  expect([s.groups[0].notice,s.groups[0].hunting,s.stats.blind]).toEqual([1,true,peep?0:1]);
  expect(advance(s,.55)).toContainEqual({type:'walkIn',room:0});
  expect([s.hero.at,s.hero.step,s.act.type]).toEqual([0,8,'fight']);
  expect(s.stats.blind).toBe(peep?0:1);expect(s.viewers.fight?.blind).toBe(!peep);
});

function cleared(){
  const s=createGame(2);s.groups=[];
  for(const r of s.rooms) Object.assign(r,{knowledge:'cleared',visited:true,camp:false});
  s.edges.forEach(e=>{if(e.door)e.door.state='open';});return s;
}
it.each([false,true])('repeated orders preserve every stride, elapsed time and energy on ladder %s',ladder=>{
  function run(interval:number){
    const s=cleared();s.hero.at=ladder?20:0;s.hero.step=ladder?8:0;
    const order={type:'go' as const,room:ladder?1:0,step:8};
    issue(s,order);
    const trace=[];
    for(let i=1;i<=30;i++){
      if(i>1 && i%interval===0) issue(s,order);
      advance(s,.1);trace.push([s.hero.at,s.hero.step,s.hero.stride?.fraction,s.hero.ladder?.rung,s.hero.stamina,s.act.type]);
    }
    expect([s.hero.at,s.hero.step,s.act.type]).toEqual([order.room,8,'idle']);return trace;
  }
  const baseline=run(100);for(const interval of [1,2,3,5]) expect(run(interval)).toEqual(baseline);
});

it('turns on the spot and walks back only the distance already covered',()=>{
  const s=cleared();s.hero.step=2;
  issue(s,{type:'go',room:0,step:7});advance(s,.2);
  const foot=structuredClone(s.hero.stride);
  issue(s,{type:'go',room:0,step:0});expect(s.hero.stride).toEqual(foot);
  advance(s,.1);expect(s.hero.stride!.fraction).toBeCloseTo(foot!.fraction/2);
  advance(s,.1);expect([s.hero.step,s.hero.stride]).toEqual([2,undefined]);
});
it('climbs to a shut lid in the lower room, peeps and opens there, then crosses',()=>{
  const s=cleared();s.hero.at=20;s.hero.step=4;const lid=edgeBetween(s,20,1)!;lid.door!.state='shut';
  const until=()=>{for(let n=0;n<100 && s.act.type==='walk';n++) advance(s,.1);};
  issue(s,{type:'go',room:20,step:8,hatch:1});until();
  expect(atTop(s,1)).toBe(true);expect(s.hero.at).toBe(20);expect(check(s,{type:'camp',room:20})).toBe('campAtOpening');
  s.rooms[1].knowledge='detected';s.rng.s=1;expect(issue(s,{type:'scout',from:20,room:1})).toBeNull();
  expect(atTop(s,1)).toBe(true);expect(s.rooms[1].scouted).toBe(true);
  issue(s,{type:'edge',from:20,to:1,method:'open'});advance(s,.75);expect(atTop(s,1)).toBe(true);
  issue(s,{type:'go',through:20,room:1,step:8});until();expect([s.hero.at,s.hero.ladder]).toEqual([1,undefined]);
});
it('walks to an idle visitor, allows retreat, re-engages across a clear threshold and re-engages a stopped retreat',()=>{
  const s=cleared(),g=createGame(2).groups[0];s.groups=[g];g.at=g.from=1;g.behaviour='sit';g.foes.forEach(f=>f.step=4);
  s.hero.at=1;s.hero.step=0;advance(s,8.4);expect(g.foes[0].step).toBe(4);
  advance(s,.1);expect([g.foes[0].step,s.act.type]).toEqual([3,'fight']);
  s.hero.step=3;issue(s,{type:'go',room:0,step:8});advance(s,.1);expect(s.act.type).toBe('walk');
  const copy=structuredClone(s);issue(copy,{type:'stop'});advance(copy,.1);expect(copy.act.type).toBe('fight');
  expect(g.notice).toBe(0);advance(s,2);expect(s.hero.at).toBe(0);expect(g.notice).toBe(1);expect(s.act.type).toBe('fight');
});
it('rolls on an independent stream, once per batch in index order and awards at most one practice',()=>{
  for(let skill=0;skill<4;skill++)for(let seed=1;seed<=30;seed++){
    const s=createGame(seed),r=s.rooms[1];s.hero.step=8;
    r.containerSteps=[6,7,8,9,10];
    r.containers=r.containerSteps.map((_,i)=>({spot:i+1,drawing:'sack',holds:i===1?{kind:'supply'}:undefined}));
    delete r.containerChecks;s.hero.intuition=skill;
    s.hero.at=r.id;s.edges=[];delete s.hunchBatch;
    const before=s.hero.hunches,rng=s.rng.s,copy=structuredClone(s),events:GameEvent[]=[];
    scanHunches(s);scanHunches(copy);
    advanceHunches(s,1,events);advanceHunches(copy,1,[]);expect(copy).toEqual(s);
    expect(s.rng.s).toBe(rng);const checks=r.containerChecks!;
    expect(checks.map(d=>d.index)).toEqual([0,1,2,3,4]);
    const target=[16,13,10,7][skill];expect(events).toHaveLength(1);
    for(const d of checks){
      expect(d.face).toBeGreaterThanOrEqual(1);expect(d.face).toBeLessThanOrEqual(20);
      expect(Math.abs(d.need-target)).toBeLessThanOrEqual(4);
      expect(d.mark).toBe(d.face>=d.need?(d.index===1?'worth':'empty'):null);
      expect(searchHunch(r,d.index)).toBe(d.mark);
    }
    expect(s.hero.hunches-before).toBe(checks.some(d=>d.face>=d.need)?1:0);
    r.openOrder=[0,2];expect(searchHunch(r,2)).toBeNull();
    const save=structuredClone(s);scanHunches(s);advanceHunches(s,2,events);expect(s).toEqual(save);expect(events).toHaveLength(1);
  }
});

it('shows the same enemy level from the doorway and inside without changing notice, time or practice',()=>{
  const s=cleared(),g=createGame(7).groups[0];g.at=g.from=1;g.behaviour='sit';
  g.foes[0].kind='armour';s.groups=[g];s.hero.scoutSkill=2;
  const costs=()=>[s.time,s.rng.s,s.hero.stamina,s.hero.scoutUses,s.stats.scouted];
  const before=costs();observe(s);const room=s.rooms[1],remote=readLevel(s,room,g.foes[0]);
  expect(room.memory.foes).toEqual(g.foes);expect(remote).not.toBeNull();expect(s.act.type).toBe('idle');
  s.hero.at=1;observe(s);expect(readLevel(s,room,g.foes[0])).toEqual(remote);expect(costs()).toEqual(before);
});
it('intercepts the ladder-to-far-door crossing and loses sight beneath a shut lid',()=>{
  const s=cleared(),g=createGame(2).groups[0];g.at=g.from=1;g.behaviour='sit';g.foes.forEach(f=>f.step=4);
  s.groups=[g];s.hero.at=20;s.hero.step=8;
  expect(issue(s,{type:'go',through:1,room:0,step:8})).toBeNull();
  advance(s,2.9);expect(g.foes[0].step).toBe(4);expect(s.hero.at).toBe(20);
  advance(s,1);expect([s.hero.at,s.act.type]).toEqual([1,'fight']);
  const c=cleared(),hunter=createGame(2).groups[0];c.groups=[];c.hero.at=20;c.hero.step=8;
  edgeBetween(c,20,1)!.door!.state='shut';
  issue(c,{type:'go',room:20,step:8,hatch:1});advance(c,3);expect(atTop(c,1)).toBe(true);
  const from=21;
  c.rooms[from].row=c.rooms[20].row;c.rooms[from].col=c.rooms[20].col+1;
  c.edges=c.edges.filter(e=>!(e.a===from && e.b===20 || e.b===from && e.a===20));
  c.edges.push({a:from,b:20,kind:'door'});
  Object.assign(hunter,{at:from,from,home:from,behaviour:'patrol',run:[from,20],direction:1,due:0});
  c.groups=[hunter];advance(c,.1);expect(hunter.at).toBe(from);advance(c,4);expect([c.hero.at,c.act.type,hunter.at]).toEqual([20,'idle',20]);expect(hunter.notice ?? 0).toBe(0);
});

import {fixedFloor as createGame} from './fixed-floor';
import {expect,it} from 'vitest';
import {createHash} from 'node:crypto';
import priorDraws from './fixtures/p16-door-draws.json';
import {staysAtPeep,doorwayChoices} from '../src/ui/roomInput';
import {logLine} from '../src/ui/strings';
import fingerprints from './fixtures/p16-main-floors.json';
import {generateFloor} from './fixed-floor';
import {BOSS,FOES} from '../src/sim/content';
import {advance,check,edgeBetween,edgeStep,hearExcavation,hearing,issue,observe,RULES} from '../src/sim';

it('opens all patrol-route leaves, keeps off-route hatches shut and preserves the original door draws and 30 main floors',()=>{
  expect(RULES.doorTime).toBe(.75);
  let doors=0,hatches=0,shutDoors=0,shutHatches=0,opened=0,whole=0,part=0,none=0;
  fingerprints.forEach((expected,i)=>{
    const rng={s:i+1}, {rooms,groups,passages,edges}=generateFloor(rng);
    const onRoute=new Set<(typeof edges)[number]>();
    for(const g of groups.filter(g=>g.behaviour==='patrol')) {
      const legs=g.run.slice(1).map((b,j)=>{
        const a=g.run[j];
        return edges.find(e=>e.a===a && e.b===b || e.a===b && e.b===a)!;
      });
      for(const leg of legs) onRoute.add(leg);
      const blocked=legs.findIndex(e=>e.obstacle || e.door?.state==='shut');
      if(blocked<0) whole++;
      else if(blocked===0) none++;
      else part++;
    }
    let draw=0;
    for(const e of edges) {
      if(e.kind==='wall'||e.obstacle) expect(e.door).toBeUndefined();
      else {
        expect(e.door?.hp).toBe(10);
        const wasShut=e.kind==='ladder' || priorDraws[i][draw++]==='S';
        expect(e.door?.state).toBe(onRoute.has(e) || !wasShut ? 'open' : 'shut');
        if(wasShut && onRoute.has(e)) opened++;
        if(e.kind==='ladder') {hatches++;if(e.door?.state==='shut') shutHatches++;}
        else {doors++;if(e.door?.state==='shut') shutDoors++;}
      }
      delete e.door;
    }
    expect(draw).toBe(priorDraws[i].length);
    expect(createHash('sha256').update(JSON.stringify({rooms,groups,passages,edges,rng})).digest('hex')).toBe(expected);
  });
  expect({opened,shutHatches,hatches,shutDoors,doors,whole,part,none}).toEqual(
    {opened:117,shutHatches:127,hatches:180,shutDoors:259,doors:630,whole:103,part:8,none:3});
  expect([...FOES,BOSS].filter(f=>f.opensDoors).map(f=>f.kind).sort()).toEqual(['armour','gatekeeper','imp','squatter','warden']);
});

function face(kind:'door'|'ladder'='door') {
  const s=createGame(7), e=s.edges.find(e=>e.kind===kind && e.door)!;
  s.edges=[e];s.groups=[];
  const a=s.rooms[e.a],b=s.rooms[e.b];
  s.hero.at=a.id;s.hero.step=edgeStep(a,b);
  a.camp=b.camp=false;a.knowledge='cleared';b.knowledge='unknown';
  e.door!.state='shut';observe(s);
  const order=(method:string)=>issue(s,{type:'edge',method,from:a.id,to:b.id});
  return {s,e,a,b,order};
}

it.each(['door','ladder'] as const)('the shut %s hides sight and stops a walk at its own step',kind=>{
  const {s,e,a,b,order}=face(kind);
  expect(b.knowledge).toBe('unknown');expect(hearing(s)).toContain(b.id);
  s.hero.step=4;
  expect(issue(s,{type:'go',through:a.id,room:b.id})).toBeNull();
  expect(advance(s,8)).toContainEqual({type:'doorStop',room:b.id});
  expect([s.hero.at,s.hero.step,e.door!.state]).toEqual([a.id,edgeStep(a,b),'shut']);
  order('open');advance(s,.75);expect(b.visible).toBe(true);
  order('close');advance(s,.75);expect([b.visible,b.knowledge]).toEqual([false,'scouted']);
});

it.each([false,true])('both swings commit at exactly .75 s, cancel on another order and cost nothing (fight %s)',fight=>{
  const {s,e,order}=face();const stamina=s.hero.stamina;
  if(fight) s.act={type:'fight',t:0};
  for(const [method,before,after] of [['open','shut','open'],['close','open','shut']]) {
    if(fight) s.act={type:'fight',t:0};
    expect(order(method)).toBeNull();advance(s,.749);
    expect(e.door!.state).toBe(before);
    const copy=structuredClone(s);
    advance(copy,.001);expect(copy.edges[0].door!.state).toBe(after);
    if(!fight) {
      expect(issue(s,{type:'stop'})).toBeNull();advance(s,.2);expect(e.door!.state).toBe(before);
      expect(order(method)).toBeNull();advance(s,.75);
    } else {advance(s,.001);expect(s.act.type).toBe('fight');}
    expect(e.door!.state).toBe(after);expect(s.hero.stamina).toBe(stamina);
  }
});

function pursuer(kind:string,count:number,edgeKind:'door'|'ladder'='door'){
  const f=face(edgeKind),{s,a,b}=f;
  const group=createGame(7).groups[0];
  group.foes=Array.from({length:count},()=>({...group.foes[0],kind}));
  Object.assign(group,{at:b.id,home:b.id,from:b.id,behaviour:'hunt',hunting:true,trail:a.id,due:0});
  group.foes.forEach(f=>f.step=edgeStep(b,a));
  s.groups=[group];return {...f,group};
}
it.each(['door','ladder'] as const)('hunter notice and excavation noise stop at the shut %s',kind=>{
  const {s,e,group}=pursuer('imp',1,kind);
  group.hunting=false;delete group.trail;
  hearExcavation(s);advance(s,.1);expect(group.hunting).toBe(false);expect(group.at).toBe(e.b);
  e.door!.state='open';group.due=s.time;advance(s,.1);
  if(kind==='door') expect(s.act.type).toBe('fight');
  else {
    expect(group.hunting).toBe(true);
    advance(s,2.5);expect([group.at,group.ladder?.rung,s.act.type]).toEqual([e.b,5,'fight']);
  }
});
it('a hunter makes contact across a still-open leaf during a close',()=>{
  const {s,e,group,order}=pursuer('hound',1);
  e.door!.state='open';group.due=.5;group.foes[0].step=4;
  expect(order('close')).toBeNull();advance(s,.75);
  expect([group.at,s.act.type,e.door!.state,s.swing]).toEqual([e.b,'fight','open',undefined]);
});
it('peeping uses the existing noticed roll and opens on contact',()=>{
  const {s,a,b,e}=pursuer('rat',1);
  s.rng.s=7;
  expect(issue(s,{type:'scout',from:a.id,room:b.id})).toBeNull();
  expect([e.door!.state,s.hero.at,s.act.type,s.stats.peeps]).toEqual(['open',a.id,'idle',1]);
  expect(advance(s,.1)).toContainEqual(expect.objectContaining({type:'hurt'}));
  expect([s.hero.at,s.act.type]).toEqual([a.id,'fight']);
});
it('patrol reverses while a pursuing imp opens and leaves the door open',()=>{
  const {s,a,b,e,group}=pursuer('rat',1);
  Object.assign(group,{behaviour:'patrol',hunting:false,run:[b.id,a.id],direction:1});
  advance(s,.1);expect([group.at,group.direction]).toEqual([b.id,-1]);
  group.behaviour='hunt';group.hunting=true;group.foes[0].kind='imp';group.due=s.time;advance(s,.1);
  expect([group.at,e.door!.state]).toEqual([a.id,'open']);
});
it.each([1,2])('charges each of %i living attackers against boards then the leaf',count=>{
  for(const boards of [false,true]){
    const {s,e,a,b,group}=pursuer('hound',count);
    group.foes.push({...group.foes[0],hp:0});
    if(boards) e.barricade={};
    expect(advance(s,.1).some(x=>x.type==='attackStart')).toBe(true);
    advance(s,(boards?30:10)/count-.1);expect(group.at).toBe(b.id);
    const copy=JSON.parse(JSON.stringify(s));advance(s,.1);advance(copy,.1);
    expect(s).toEqual(copy);expect([group.at,e.door!.state,e.barricade]).toEqual([a.id,'broken',undefined]);
    s.groups=[];s.act={type:'idle'};
    expect(check(s,{type:'edge',from:a.id,to:b.id,method:'close'})).toBe('wrongMethod');
    expect(issue(s,{type:'edge',from:a.id,to:b.id,method:'build'})).toBeNull();
    advance(s,8);expect(e.barricade).toBeDefined();expect(e.door!.state).toBe('broken');
  }
});
it('keeps damage when abandoned, and makes an imp break only the boards',()=>{
  const {s,e,group}=pursuer('hound',1);
  advance(s,2.1);group.at=3;advance(s,.1);
  expect(e.door!.hp).toBeCloseTo(8);expect(e.door!.attack).toBeUndefined();
  const imp=pursuer('imp',1);imp.e.barricade={};advance(imp.s,20.1);
  expect([imp.group.at,imp.e.door!.hp,imp.e.door!.state]).toEqual([imp.a.id,10,'open']);
});

it.each([false,true])('searches one other exit from the last sighting; found=%s, with replay',found=>{
  const s=createGame(7);s.hero.at=4;
  const group=s.groups[0];s.groups=[group];group.foes[0].kind='imp';
  Object.assign(group,{at:1,home:1,from:0,trail:2,hunting:true,due:0,behaviour:'hunt'});
  s.edges=[[1,2],[2,3],[2,4],[3,5],[4,5]].map(([a,b])=>({a,b,kind:'door',door:{state:'shut',hp:10}}));
  for(const r of s.rooms) r.camp=r.exit=r.sealed=false;
  s.hero.at=5;
  advance(s,1.6);expect(group.at).toBe(2);
  const copy=structuredClone(s);
  advance(s,4);advance(copy,4);expect(s).toEqual(copy);
  expect([3,4]).toContain(group.at);expect(group.searchRoom).toBe(group.at);
  if(found) {
    const link=edgeBetween(s,group.at,5)!; link.door!.state='open';
    s.rooms[5].col=s.rooms[group.at].col+1;
    for(const r of [s.rooms[3],s.rooms[4]]) if(r.id!==group.at) r.col=10;
  }
  advance(s,4.5);
  if(found) {expect(group.at).toBe(5);expect(s.act.type).toBe('fight');}
  else {expect(group.hunting).toBe(false);advance(s,8);expect(group.at).toBe(1);}
});

it('resumes the chase on entering the randomly chosen room if she is behind its shut door',()=>{
  const s=createGame(7),g=s.groups[0];s.groups=[g];g.foes[0].kind='imp';
  Object.assign(g,{at:2,home:1,from:1,trail:2,hunting:true,due:0,behaviour:'hunt'});
  s.edges=[[1,2],[2,3],[2,4]].map(([a,b])=>({a,b,kind:'door',door:{state:'shut',hp:10}}));
  for(const r of s.rooms) r.camp=r.sealed=r.exit=false;
  const replay=structuredClone(s);replay.hero.at=5;advance(replay,1.6);
  s.hero.at=replay.groups[0].at;
  advance(s,1.7);
  expect([g.at,g.trail,g.hunting,g.searchRoom]).toEqual([s.hero.at,s.hero.at,true,undefined]);
  advance(s,.5);expect([g.engaged,s.act.type]).toEqual([true,'fight']);
});

it('remembers a real sighting while Mara closes two doors and moves out of the last known room',()=>{
  const s=createGame(7),hunter=s.groups[0];
  s.edges=[[0,1],[1,2],[2,3],[2,4]].map(([a,b])=>({a,b,kind:'door',door:{state:'open',hp:10}}));
  for(const room of s.rooms) Object.assign(room,{camp:false,exit:false,sealed:false,knowledge:'cleared',visited:true});
  edgeBetween(s,2,4)!.door!.state='shut';
  s.hero.at=2;s.hero.step=edgeStep(s.rooms[2],s.rooms[1]);
  s.groups=[hunter];hunter.foes=[{...hunter.foes[0],kind:'imp'}];
  Object.assign(hunter,{at:0,home:0,from:0,behaviour:'hunt',hunting:false,due:0});
  observe(s);advance(s,.1);
  expect([hunter.at,hunter.trail,hunter.lastStep]).toEqual([0,2,0]);
  expect(issue(s,{type:'edge',from:2,to:1,method:'close'})).toBeNull();advance(s,.75);
  expect(issue(s,{type:'go',room:3,step:0})).toBeNull();advance(s,3.1);
  expect(s.hero.at).toBe(3);
  expect(issue(s,{type:'edge',from:3,to:2,method:'close'})).toBeNull();advance(s,.75);
  expect(edgeBetween(s,2,1)!.door!.state).toBe('shut');
  advance(s,1.5);
  expect([hunter.at,hunter.trail,s.stats.lostChases]).toEqual([2,2,1]);
  expect(edgeBetween(s,2,1)!.door!.state).toBe('open');
  const replay=structuredClone(s);advance(s,4);advance(replay,4);
  expect(s).toEqual(replay);expect([3,4]).toContain(hunter.at);
  if(hunter.at===s.hero.at) expect([hunter.engaged,s.act.type]).toEqual([true,'fight']);
  else {advance(s,24);expect([hunter.hunting,hunter.at]).toEqual([false,0]);}
});

it('spends a crate on starting boards and shuts the open leaf only when they finish',()=>{
  const {s,e,order}=face();e.door!.state='open';
  const crates=s.hero.supplies;
  expect(order('build')).toBeNull();
  expect(s.hero.supplies).toBe(crates-RULES.barricadeCost);
  advance(s,RULES.barricadeTime/2);
  expect([e.door!.state,e.barricade]).toEqual(['open',undefined]);
  expect(issue(s,{type:'stop'})).toBeNull();advance(s,RULES.barricadeTime);
  expect([e.door!.state,e.barricade,s.hero.supplies]).toEqual(['open',undefined,crates-RULES.barricadeCost]);
  expect(order('build')).toBeNull();advance(s,RULES.barricadeTime);
  expect([e.door!.state,e.barricade]).toEqual(['shut',{}]);
});

it('lets a hunter interrupt boarding through the still-open door',()=>{
  const {s,e,group,order}=pursuer('hound',1);
  e.door!.state='open';group.due=.5;group.foes[0].step=4;
  const crates=s.hero.supplies;
  expect(order('build')).toBeNull();
  advance(s,.6);
  expect([group.at,s.act.type,e.door!.state,e.barricade,s.hero.supplies])
    .toEqual([e.b,'fight','open',undefined,crates-RULES.barricadeCost]);
});

it.each(['door','hatch','barricade'] as const)('reports the actual %s when a visible patrol turns',barrier=>{
  const {s,a,b,e,group}=pursuer('rat',1,barrier==='hatch'?'ladder':'door');
  Object.assign(group,{behaviour:'patrol',hunting:false,run:[b.id,a.id],direction:1,estimate:[1,1]});
  if(barrier==='barricade') e.barricade={};
  Object.assign(b,{visible:true,scouted:true,knowledge:'scouted'});
  const turn=advance(s,.1).find(event=>event.type==='patrolTurn');
  expect(turn).toBeDefined();
  expect(logLine(turn!,()=> 'Stores')?.[0]).toBe('A patrol turns back at the '+barrier+' in Stores.');
  expect([group.at,group.direction]).toEqual([b.id,-1]);
});

it('offers look, close and boards on the open hatch, with look aimed through it',()=>{
  const {s,a,b,e}=face('ladder');e.door!.state='open';observe(s);
  expect(doorwayChoices(s,a.id,b.id).map(c=>c.label)).toEqual(['Close','Board up']);
  const g=createGame(7).groups[0];g.at=b.id;g.foes[0].kind='warden';s.groups=[g];observe(s);
  const choices=doorwayChoices(s,a.id,b.id);
  expect(choices.map(c=>c.label)).toEqual(['Look first','Close','Board up']);
  expect(choices[0].order).toEqual({type:'scout',from:a.id,room:b.id});
});

it.each([[1,'scouted',true],[12,'lookFailed',true],[7,'noticed',false]] as const)(
  'keeps peep choices at the face only for a standing outcome (%s, %s)',(seed,outcome,keep)=>{
    const {s,a,b}=pursuer('rat',1);s.rng.s=seed;
    const order={type:'scout',from:a.id,room:b.id} as const;
    const events:import('../src/sim').GameEvent[]=[];
    const refusal=issue(s,order,events);
    expect(refusal).toBeNull();expect(events.map(e=>e.type)).toContain(outcome);
    expect(staysAtPeep(s,order,refusal)).toBe(keep);
  });

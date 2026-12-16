import {expect,it} from 'vitest';
import {advance,createGame,edgeBetween,edgeStep,heroFoot,issue,observe,RULES,type GameState,type GameEvent} from '../src/sim';
import {climb,width} from '../src/sim/geometry';
import {play} from '../tools/botlib';

type Place={at:number;step:number;ladder?:{to:number;rung:number}};
const position=({at,ladder}:Omit<Place,'step'>,step:number):Place=>({at,step,ladder:ladder && {...ladder}});
const hero=(s:GameState)=>position(s.hero,heroFoot(s));

// Measure actual floor travel on both sides of the opening, plus any
// remaining climb. A room change costs zero only at a common threshold.
function checkMove(s:GameState,a:Place,b:Place,limit:number,heroTick=false) {
  const r=s.rooms[a.at],t=s.rooms[b.at];
  const x=a.ladder?.rung ?? 0,y=b.ladder?.rung ?? 0;
  let cost=Infinity;
  if(a.at===b.at) {
    cost=Math.abs(a.step-b.step)+(a.ladder?.to===b.ladder?.to?Math.abs(y-x):x+y);
  } else {
    const edge=edgeBetween(s,a.at,b.at);
    if(edge && edge.kind!=='wall' && !edge.obstacle && !edge.barricade && edge.door?.state!=='shut')
      cost=Math.abs(a.step-edgeStep(r,t))+Math.abs(b.step-edgeStep(t,r))+
        climb(r,t)+(a.ladder?.to===b.at?-x:x)+(b.ladder?.to===a.at?-y:y);
  }
  // A player tick can finish the last fraction of a climb and cross a
  // zero-length doorway at the same landing (seed 6, shaft 6).
  if(heroTick && cost>limit+1e-7 && a.ladder && a.ladder.to!==b.at && a.at!==b.at) {
    const mid=s.rooms[a.ladder.to],landing={at:mid.id,step:edgeStep(mid,r)};
    const remaining=climb(r,mid)-x;
    checkMove(s,a,landing,limit);
    checkMove(s,landing,b,limit-remaining);
    return;
  }
  // One intermediate room only. At the foot of a shaft the two openings
  // can coincide. Charge the complete path against this same tick.
  if(heroTick && cost===Infinity && a.at!==b.at && !a.ladder && !b.ladder) {
    const open=(from:number,to:number)=>{
      const e=edgeBetween(s,from,to);
      return e && e.kind!=='wall' && !e.obstacle && !e.barricade && e.door?.state!=='shut';
    };
    for(const mid of s.rooms) {
      if(!open(a.at,mid.id) || !open(mid.id,b.at))continue;
      cost=Math.min(cost, Math.abs(a.step-edgeStep(r,mid))+climb(r,mid)+
        Math.abs(edgeStep(mid,r)-edgeStep(mid,t))+climb(mid,t)+Math.abs(b.step-edgeStep(t,mid)));
    }
  }
  if(b.ladder) {
    const e=edgeBetween(s,b.at,b.ladder.to),other=s.rooms[b.ladder.to];
    if(e?.kind!=='ladder' || e.obstacle || b.step!==edgeStep(t,other) || y<0 || y>climb(t,other)) cost=Infinity;
  }
  if(cost>limit+1e-7 || cost<0 || !isFinite(cost) || b.step<0 || b.step>width(t))
    throw Error(JSON.stringify({seed:s.seed,time:s.time,a,b,cost,limit}));
}

it('measures a single intermediate shaft through two open doors against the original step limit',()=>{
  const s=createGame(22),limit=RULES.step*RULES.steps/RULES.walkTime;
  const a={at:19,step:19.8},b={at:24,step:limit-.2};
  const first=edgeBetween(s,19,20)!,second=edgeBetween(s,20,24)!;
  first.door!.state=second.door!.state='open';
  expect(()=>checkMove(s,a,b,limit,true)).not.toThrow();
  expect(()=>checkMove(s,a,{...b,step:b.step+.01},limit,true)).toThrow();
  for(const edge of [first,second]){
    edge.door!.state='shut';
    expect(()=>checkMove(s,a,b,limit,true)).toThrow();
    edge.door!.state='open';
  }
  // Even a generous distance cannot permit two intervening rooms (20 and 24).
  const last=edgeBetween(s,24,23)!;
  last.door!.state='open';
  s.edges=[first,second,last];
  expect(()=>checkMove(s,a,{at:23,step:2},100,true)).toThrow();
});

it('never jumps on a careful, bold or builder order or simulation tick across 30 floors',()=>{
  for(const policy of ['careful','bold','builder'] as const) for(let seed=1;seed<=30;seed++) {
    let last=hero(createGame(seed));
    const enemies=new WeakMap<object,Place>();
    play(seed,policy,240,true,(s,seconds)=>{
      checkMove(s,last,hero(s),0);
      const events:GameEvent[]=[];
      for(let i=0;i<Math.round(seconds/RULES.step) && !s.won;i++) {
        const wasKO=s.act.type==='ko', speed=RULES.steps/RULES.walkTime/(s.hero.stamina<=0?2:1);
        const tick=advance(s,RULES.step);
        const reset=tick.some(e=>e.type==='ko');
        for(const g of s.groups) for(const f of g.foes) {
          const before=enemies.get(f);
          if(before && !reset && before.at===g.at && before.step===f.step &&
              before.ladder?.to===g.ladder?.to && before.ladder?.rung===g.ladder?.rung) continue;
          const after=position(g,f.step!);
          if(before && !reset) checkMove(s,before,after,1);
          enemies.set(f,after);
        }
        const now=hero(s);
        if(wasKO && tick.some(e=>e.type==='wake')) {
          const camp=s.rooms[now.at];
          expect([camp.camp,now.step,now.ladder]).toEqual([true,camp.campStep,undefined]);
        } else checkMove(s,last,now,RULES.step*speed,true);
        last=now;events.push(...tick);
      }
      return events;
    });
  }
},180000);

it('checks every living enemy for ten minutes on 30 seeds, at most one step or rung through a real opening',()=>{
  const crossed=new Set<string>();
  for(let seed=1;seed<=30;seed++) {
    const s=createGame(seed);
    // Isolate the observer behind a cracked wall so no fight freezes the walkers.
    s.hero.at=s.rooms.find(r=>r.sealed)!.id;
    observe(s);
    const actors=s.groups.flatMap(g=>g.foes.map(f=>({g,f,last:position(g,f.step!)})));
    for(let i=0;i<600/RULES.step;i++) {
      advance(s,RULES.step);
      for(const actor of actors) {
        const {g,f,last}=actor,now=position(g,f.step!);
        checkMove(s,last,now,1);
        if(now.at!==last.at) crossed.add(edgeBetween(s,last.at,now.at)!.way!);
        actor.last=now;
      }
    }
  }
  expect([...crossed].sort()).toEqual(['door','ladder','shaft','stairs','wall ladder']);
},90000);

it('alerts even two distant slimes without pulling Mara down the open hatch',()=>{
  const s=createGame(1);
  const e=s.edges.find(e=>e.way==='ladder' && e.door)!;
  const [above,below]=[s.rooms[e.a],s.rooms[e.b]].sort((a,b)=>a.row-b.row);
  e.door!.state='shut';
  s.hero.at=above.id;s.hero.step=edgeStep(above,below);
  s.groups=s.groups.slice(0,2);
  for(const g of s.groups) {
    Object.assign(g,{at:below.id,behaviour:'sit',estimate:null});
    g.foes=[{...g.foes[0],step:edgeStep(below,above),kind:'slime'}];
  }
  observe(s);
  const start=hero(s);
  expect(issue(s,{type:'edge',from:above.id,to:below.id,method:'open'})).toBeNull();
  advance(s,RULES.doorTime);
  expect(hero(s)).toEqual(start);
  expect(s.stats.blind).toBe(1);
  expect(s.groups.every(g=>g.hunting && g.notice===1 && !g.engaged)).toBe(true);
  advance(s,RULES.chaseStep+.05); // 0.75 swing + 0.5 chase, first tick at 1.3
  expect(s.groups.map(g=>g.ladder?.rung)).toEqual([1,1]);
  expect(hero(s)).toEqual(start);
});


it('keeps the last rung on an alerted opening from below, then completes the climb at walking pace',()=>{
  const s=createGame(1),upper=s.rooms[4],lower=s.rooms[5];
  const edge=edgeBetween(s,4,5)!;
  edge.door!.state='shut';
  s.hero.at=5;s.hero.step=edgeStep(lower,upper);
  s.hero.ladder={to:4,rung:7,travelled:0};
  const g=s.groups[0];s.groups=[g];
  Object.assign(g,{at:4,home:4,behaviour:'sit',estimate:null});
  g.foes=[{...g.foes[0],step:edgeStep(upper,lower),kind:'rat'}];
  observe(s);
  const atLid=hero(s);
  expect(issue(s,{type:'edge',from:5,to:4,method:'open'})).toBeNull();
  advance(s,.75);
  expect(hero(s)).toEqual(atLid);
  advance(s,.05);
  expect(s.act.type).toBe('fight');
  expect(hero(s)).toEqual(atLid);
  advance(s,.3);
  expect(s.hero.ladder?.rung).toBeCloseTo(7.8);
  advance(s,.1);expect([s.hero.at,s.hero.ladder]).toEqual([4,undefined]);
});

it.each(['patrol','hunt'] as const)('walks each %s leg at one second per stride and sets off again on late arrival',behaviour=>{
  const s=createGame(1),a=s.rooms[4],b=s.rooms[5];
  s.hero.at=s.rooms.find(r=>r.sealed)!.id;
  const e=edgeBetween(s,4,5)!;s.edges=[e];e.door!.state='open';
  const g=s.groups[0];s.groups=[g];
  Object.assign(g,{at:4,home:4,behaviour,run:[4,5],direction:1,due:1});
  g.foes=[{...g.foes[0],step:4,kind:behaviour==='hunt'?'hound':'rat'}];
  observe(s);
  advance(s,1);
  expect(g.due).toBe(1+(behaviour==='hunt'?8:10));
  expect(g.stroll?.to).toBe(5);
  advance(s,.9);expect(g.foes[0].step).toBe(4);
  advance(s,.1);expect(g.foes[0].step).toBe(3);
  advance(s,1);expect(g.foes[0].step).toBe(edgeStep(a,b));
  advance(s,4);expect(g.ladder?.rung).toBe(4);
  advance(s,4);expect([g.at,g.ladder,g.foes[0].step]).toEqual([5,undefined,edgeStep(b,a)]);
  advance(s,4);expect(g.foes[0].step).toBe(6);
  expect(g.stroll?.to).toBe(4);
  expect(g.due).toBeCloseTo(15+(behaviour==='hunt'?8:10));
});

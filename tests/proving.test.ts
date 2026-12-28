import {expect,it} from 'vitest';
import {advance,createGame,issue,sample,speed,type State} from '../src/sim/proving';
import {distance,route,type Box} from '../src/sim/provingPaths';
import {barracks,chain,hall,items,level,lines,pitch,spaces,wall} from '../src/sim/provingFloor';
import {RULES} from '../src/sim/rules';
import {walk} from '../tools/proving';

// Isolate the P1.19 motion and timing contracts with the original
// open, fully surveyed floor. The ten-minute tour starts in the dark.
function surveyed(seed:number){
  const s=createGame(seed);
  for(const d of s.doors)d.open=d.lastOpen=true;
  s.map.fill(1);
  return s;
}
const dt=RULES.step;
const overlap=(a:Box,b:Box)=>Math.abs(a.x-b.x)<(a.w+b.w)/2-1e-8 &&
  a.y>b.y-b.h+1e-8 && b.y>a.y-a.h+1e-8;

it('connects all 21 spaces and routes to fractional places, never through open air',()=>{
  const s=createGame(1);
  expect(spaces).toHaveLength(21);
  for(const r of spaces)expect(route(s.hero,{x:r.x+r.w/2,y:r.y+r.h})).not.toBeNull();
  expect(route(s.hero,{x:6.25,y:0})).toHaveLength(1);
  expect(issue(s,{type:'go',to:{x:6,y:-1}})).toBe('unreachable');
  const down=route(s.hero,{x:hall+35,y:pitch})!;
  expect(down.reduce((n,l)=>n+distance(l.a,l.b),0)).toBeCloseTo(hall+35-5+pitch);
});

it('spends the same distance each tick across floor, door, stairs and ladder, including turns',()=>{
  const s=surveyed(1),kinds=new Set<string>();
  const goal={x:hall+10,y:-2*level};
  expect(issue(s,{type:'go',to:goal})).toBeNull();
  const length=s.path.reduce((sum,l)=>sum+distance(l.a,l.b),0);
  let doors=0,timeInDoors=0;
  while(s.path.length && s.ticks<1000){
    advance(s,dt);
    let previous=s.hero.before,t=0,sum=0;
    for(const m of s.hero.motion){
      kinds.add(m.kind);
      sum+=distance(previous,m.to);
      expect(sum).toBeCloseTo(speed*dt*m.until,9);
      expect(distance(sample(s.hero,m.until),m.to)).toBeLessThan(1e-8);
      if(m.kind==='door')timeInDoors+=(m.until-t)*dt;
      t=m.until;previous=m.to;
    }
    expect(sum).toBeCloseTo(Math.min(speed*dt,length-(s.ticks-1)*dt*speed),8);
  }
  expect(distance(s.hero,goal)).toBeLessThan(1e-8);
  for(const kind of ['floor','stairs','door','ladder'])expect(kinds.has(kind)).toBe(true);
  for(const d of lines.filter(l=>l.kind==='door')){
    expect(distance(d.a,d.b)).toBeCloseTo(wall);
    if(d.a.y===0&&d.b.x<=hall)doors++;
  }
  expect(doors).toBe(6);
  expect(timeInDoors).toBeCloseTo(doors*wall/speed,9);
});

it('reverses within the first doorway from the exact foot and replays by seed and orders',()=>{
  function run(seed:number){
    const s=surveyed(seed);
    issue(s,{type:'go',to:{x:hall+1,y:0}});
    advance(s,2.7);
    const x=s.hero.x;
    expect(x).toBeGreaterThan(12);expect(x).toBeLessThan(barracks);
    issue(s,{type:'go',to:{x:1.25,y:0}});
    expect(s.hero.x).toBe(x);
    advance(s,.04);expect(s.hero.x).toBe(x);
    advance(s,.06);expect(s.hero.x).toBeCloseTo(x-speed*dt,10);
    advance(s,40);
    return s;
  }
  expect(run(13)).toEqual(run(13));
  expect(run(13).bats).not.toEqual(run(14).bats);
});

function inspect(s:State){
  const bodies=[s.hero,...s.enemies];
  for(let i=0;i<bodies.length;i++){
    const b=bodies[i];
    if(b.look==='gatekeeper'&&Math.abs(b.x-chain.x)>chain.radius+1e-8)throw Error('chain');
    for(let j=0;j<i;j++){
      const a=bodies[j];
      if((!j||(!a.motion.length&&!b.motion.length))&&overlap(a,b))throw Error('overlap '+s.ticks);
    }
  }
  for(const a of items)for(const b of items)if(a!==b&&overlap(a,b))throw Error('items');
  for(const d of lines)if(d.kind==='door'){
    const inside=bodies.filter(b=>b.y===d.a.y&&b.x>=d.a.x&&b.x<=d.b.x);
    if(inside.length>1)throw Error('doorway shared');
  }
}
it('walks the floor by orders alone and checks every tick for ten minutes',()=>{
  const result=walk(inspect);
  expect(result.ticks).toBe(6000);
  expect(result.areas).toHaveLength(6);
  expect(Math.min(...result.rounds)).toBeGreaterThanOrEqual(2);
});

it('stops at contact, holds the file still, then reverses it',()=>{
  const s=surveyed(1),p=s.patrols[0];
  issue(s,{type:'go',to:{x:barracks+38.8,y:-pitch}});
  expect(advance(s,12)).toEqual([{type:'blocked'}]);
  expect(s.hero.y-s.hero.h).toBeCloseTo(-pitch);
  issue(s,{type:'go',to:{x:barracks+38.8,y:-pitch}});
  advance(s,10);
  expect(s.hero.y).toBeCloseTo(-pitch);
  // She no longer detours around the moving file. Meet it head-on
  // on its return leg to exercise the same wait and reversal.
  advance(s,19);
  expect(p.dir).toBe(-1);
  issue(s,{type:'go',to:{x:p.members[0].x,y:-pitch}});
  let contact=false;
  for(let i=0;i<800;i++){
    const events=advance(s,dt);
    inspect(s);
    if(events.some(e=>e.type==='blocked')){contact=true;break;}
  }
  expect(contact).toBe(true);
  const x=s.hero.x;
  advance(s,dt);
  expect(p.wait).toBeGreaterThan(0);
  const before=p.members.map(b=>b.x),dir=p.dir;
  advance(s,.5);expect(p.members.map(b=>b.x)).toEqual(before);
  advance(s,1);
  expect(p.dir).toBe(-dir);
  expect(s.hero.x).toBe(x);
  expect((p.members[0].x-before[0])*dir).toBeLessThan(0);
});

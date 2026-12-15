import {expect,it} from 'vitest';
import {resolveSpots} from '../src/sim/layout';
import {firstLayout} from '../src/sim/roomTypes';
import {boxes} from './boxes';
import {advance,arrive,containerCount,createGame,hearing,hearExcavation,issue,observe,RULES} from '../src/sim';
import {emptyRoom} from '../src/sim/fill';
import {link} from '../src/sim/geometry';

function corridor(widths:number[]) {
  const s=createGame(1);
  let left=0;
  s.rooms=widths.map((w,i)=>{
    const r=emptyRoom(i,left/8,0,2,w);left+=w;
    r.knowledge='cleared';r.name='plain room';return r;
  });
  s.edges=s.rooms.slice(1).map((r,i)=>link(s.rooms[i],r));
  s.passages=[];s.hero.step=widths[0]/2;
  const g=s.groups[0];s.groups=[g];
  Object.assign(g,{at:s.rooms.length-1,home:s.rooms.length-1,behaviour:'hunt',due:0});
  g.foes=[{...g.foes[0],step:4,kind:'slime'}];
  return {s,g};
}
it('walks a hall at the same time and stamina per step',()=>{
  const {s}=corridor([24,8]);s.groups=[];
  expect(issue(s,{type:'go',room:0,step:25})).toBe('noRoute');
  expect(issue(s,{type:'go',room:0,step:24})).toBeNull();
  advance(s,4.5);
  expect([s.hero.step,s.hero.stamina]).toEqual([24,94]);
});
it.each([8,12,16,20,24])('places distinct searchable steps across %i strides',w=>{
  const r=emptyRoom(0,0,0,1,w);
  for(const [art,density] of [['cells',2],['kitchen',5],['shaft',0]] as const){
    const steps=resolveSpots(firstLayout(art).spots,w).map(x=>x.step);
    boxes(r,steps);
    const n=Math.min(10,Math.floor(w*density/8));
    expect(containerCount(r)).toBe(n);
    expect(new Set(r.containerSteps).size).toBe(n);
    expect(r.containerSteps.every(x=>x>0 && x<w)).toBe(true);
  }
});
it.each([0,4])('applies sight and hunt at 16, digging at 24 and hearing at 32, plus %i',extra=>{
  const {s,g}=corridor([8,8+extra,8]);observe(s);advance(s,.1);
  expect([s.rooms[2].inSight,g.hunting]).toEqual([!extra,!extra]);
  const noise=corridor([8,16+extra,8]);hearExcavation(noise.s);
  expect(noise.g.hunting).toBe(!extra);
  const far=corridor([8,12+extra,12,8]);
  expect(hearing(far.s).includes(3)).toBe(!extra);
  far.s.edges[0].door={state:'shut',hp:10};
  Object.assign(far.g,{hunting:true,trail:0,due:10});
  advance(far.s,.1);
  expect(far.s.stats.lostChases??0).toBe(extra?0:1);
});
it.each([0,4])('only points down detours within 32 steps, plus %i',extra=>{
  const {s}=corridor([8,12+extra,12,8]);s.groups=[];
  const start=s.rooms[0];s.rooms[3].loot=['pickaxe'];
  for(const id of [4,5]) {
    const r=emptyRoom(id,0,id===4?-1:1,2,8);
    r.exit=id===4;s.rooms.push(r);s.edges.push(link(start,r));
  }
  s.hero.intuition=RULES.hunchChance.length-1;s.rng.s=1;
  arrive(s,start,[]);
  expect(start.direction).toBe(extra?null:1);
});

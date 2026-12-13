import {bottom,climb,edgeStep,left,other,width} from './geometry';
import {BOSS, FOES} from './content';
import {edgeBetween} from './obstacles';
import {RULES} from './rules';
import type {Edge, Foe, GameState, Group, Room} from './types';

const reach = new Map([...FOES,BOSS].map(f=>[f.kind,f.reach]));
export const seesSteps=(kind:string)=>reach.get(kind) ?? 0;
export const lead=(g:Group)=>g.foes.find(f=>f.hp>0)!;
export const foot=(f:Foe)=>f.step ?? RULES.steps/2;
export const heroFoot=(s:GameState)=>s.hero.step+(s.hero.stride ?
  (s.hero.stride.to-s.hero.step)*s.hero.stride.fraction : 0);
const clear=(e:Edge|undefined)=>e && !e.obstacle && !e.barricade && e.door?.state!=='shut';

function nextRoom(s:GameState,r:Room,dx:number) {
  const e=s.edges.find(e=>{
    const id=other(e,r.id);
    return id>=0 && e.kind==='door' && clear(e) && !s.rooms[id].sealed &&
      s.rooms[id].row===r.row && Math.sign(s.rooms[id].col-r.col)===dx;
  });
  return e?s.rooms[other(e,r.id)]:undefined;
}

// Step zero and step eight on opposite sides of an open door coincide.
export function floorReach(s:GameState,at:number,foe:Foe,dir:number) {
  let r=s.rooms[at], left=seesSteps(foe.kind), step=foot(foe);
  while(left>0) {
    const across=dir>0?width(r)-step:step;
    if(left<=across) return {room:r.id,step:step+dir*left};
    step=dir>0?width(r):0;
    const next=nextRoom(s,r,dir);
    if(!next) break;
    left-=across; step=edgeStep(next,r); r=next;
  }
  return {room:r.id,step};
}

// The observer may look towards a climb from the floor. The target has
// to be on its line. Through successive hatches the landings must coincide.
export function lineDistance(s:GameState,g:Group,f=lead(g)) {
  return f ? distanceToHero(s,s.rooms[g.at],foot(f),g.ladder) : Infinity;
}

// A container and a foe on the same floor step have the same sight line.
export function distanceToHero(s:GameState,a:Room,x:number,ladder?:Group['ladder']) {
  const h=s.hero,b=s.rooms[h.at],y=heroFoot(s);
  if(a.sealed || b.sealed) return Infinity;
  if(!ladder && !h.ladder && a.row===b.row) {
    const dir=Math.sign(b.col-a.col);
    let distance=0, step=x;
    for(let r=a;r!==b;) {
      const n=nextRoom(s,r,dir);
      if(!n || !dir) return Infinity;
      distance+=Math.abs(step-edgeStep(r,n));
      step=edgeStep(n,r);r=n;
    }
    return distance+Math.abs(step-y);
  }
  const height=(r:Room,l?:{to:number;rung:number})=>{
    if(!l) return bottom(r);
    const e=edgeBetween(s,r.id,l.to);
    if(!clear(e) || e?.kind!=='ladder' || s.rooms[l.to].sealed) return NaN;
    return bottom(r)+Math.sign(s.rooms[l.to].row-r.row)*l.rung;
  };
  const gap=Math.abs(height(a,ladder)-height(b,h.ladder));
  if(!Number.isFinite(gap)) return Infinity;
  const dir=Math.sign(b.row-a.row);
  const start=ladder?edgeStep(a,s.rooms[ladder.to]):undefined;
  function aligned(r:Room,landing?:number):number {
    if(r===b) return landing===y ? 0 : Infinity;
    if(!dir) return Infinity;
    let best=Infinity;
    for(const e of s.edges) {
      const id=other(e,r.id);
      if(id<0 || e.kind!=='ladder' || !clear(e)) continue;
      const n=s.rooms[id],at=edgeStep(r,n);
      if(n.sealed || Math.sign(n.row-r.row)!==dir || (n.row-b.row)*dir>0 || landing!==undefined && landing!==at) continue;
      const d=aligned(n,edgeStep(n,r));
      best=Math.min(best,d+(r===a?Math.abs(x-at):0));
    }
    return best;
  }
  if(a===b && h.ladder) {
    const landing=edgeStep(a,s.rooms[h.ladder.to]);
    return y===landing && (start===undefined || start===landing)?gap+Math.abs(x-landing):Infinity;
  }
  return gap+aligned(a,start);
}

export function inReach(s:GameState,g:Group) {
  const a=s.rooms[g.at], b=s.rooms[s.hero.at], first=lead(g);
  if(!first) return Infinity;
  const limit=Math.max(RULES.engage,seesSteps(first.kind));
  if(!g.ladder && !s.hero.ladder && (climb(a,b)>limit ||
    Math.max(left(a)-left(b)-width(b),left(b)-left(a)-width(a))>limit)) return Infinity;
  if(g.ladder || s.hero.ladder) {
    const y=(room:Room,ladder?:Group['ladder'])=>bottom(room)+(ladder?Math.sign(s.rooms[ladder.to].row-room.row)*ladder.rung:0);
    if(Math.abs(y(a,g.ladder)-y(b,s.hero.ladder))>limit+1e-9) return Infinity;
    if(a!==b && !s.hero.ladder && !s.edges.some(e=>e.kind==='ladder' && other(e,b.id)>=0 &&
      edgeStep(b,s.rooms[other(e,b.id)])===heroFoot(s))) return Infinity;
  }
  let d=lineDistance(s,g,first);
  for(const f of g.foes) if(f!==first && f.hp>0 && foot(f)!==foot(first)) d=Math.min(d,lineDistance(s,g,f));
  return d<=limit+1e-9 ? d : Infinity;
}

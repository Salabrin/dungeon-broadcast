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

function nextRoom(s:GameState,r:Room,dx:number,dy:number) {
  const n=s.rooms.find(n=>n.col===r.col+dx && n.row===r.row+dy);
  if(!n || n.sealed) return;
  const e=edgeBetween(s,r.id,n.id);
  if(clear(e) && e?.kind===(dx?'door':'ladder')) return n;
}

// Step zero and step eight on opposite sides of an open door coincide.
export function floorReach(s:GameState,at:number,foe:Foe,dir:number) {
  let r=s.rooms[at], left=seesSteps(foe.kind), step=foot(foe);
  while(left>0) {
    const across=dir>0?RULES.steps-step:step;
    if(left<=across) return {room:r.id,step:step+dir*left};
    step=dir>0?RULES.steps:0;
    const next=nextRoom(s,r,dir,0);
    if(!next) break;
    left-=across; r=next; step=RULES.steps-step;
  }
  return {room:r.id,step};
}

// Infinity means there is no line. A shaft can be sighted from its floor,
// but Mara must be on that shaft or exactly on its landing.
export function lineDistance(s:GameState,g:Group,f=lead(g)) {
  const a=s.rooms[g.at], b=s.rooms[s.hero.at], h=s.hero;
  if(!f || a.sealed || b.sealed) return Infinity;
  const x=foot(f), y=heroFoot(s), width=RULES.steps;
  if(!g.ladder && !h.ladder && a.row===b.row) {
    const dir=Math.sign(b.col-a.col);
    for(let r=a;r!==b;) {
      const n=nextRoom(s,r,dir,0);
      if(!n || !dir) return Infinity;
      r=n;
    }
    return Math.abs((b.col-a.col)*width+y-x);
  }
  if(a.col!==b.col || y!==b.wallSteps.vertical) return Infinity;
  const height=(r:Room,l?:{to:number;rung:number})=>{
    if(!l) return r.row*width;
    const e=edgeBetween(s,r.id,l.to);
    if(!clear(e) || e?.kind!=='ladder' || s.rooms[l.to].sealed) return NaN;
    return r.row*width+Math.sign(s.rooms[l.to].row-r.row)*l.rung;
  };
  const gap=Math.abs(height(a,g.ladder)-height(b,h.ladder));
  if(!Number.isFinite(gap)) return Infinity;
  const dir=Math.sign(b.row-a.row);
  for(let r=a;r!==b;) {
    const n=nextRoom(s,r,0,dir);
    if(!n || !dir) return Infinity;
    r=n;
  }
  return gap+Math.abs(a.wallSteps.vertical-x);
}

export function inReach(s:GameState,g:Group) {
  const a=s.rooms[g.at], b=s.rooms[s.hero.at], first=lead(g);
  if(!first) return Infinity;
  const limit=Math.max(RULES.engage,seesSteps(first.kind));
  if(a.row===b.row ? (Math.abs(a.col-b.col)-1)*RULES.steps>limit : a.col!==b.col) return Infinity;
  let d=lineDistance(s,g,first);
  for(const f of g.foes) if(f!==first && f.hp>0 && foot(f)!==foot(first)) d=Math.min(d,lineDistance(s,g,f));
  return d<=limit+1e-9 ? d : Infinity;
}

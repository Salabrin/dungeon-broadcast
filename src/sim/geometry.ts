import type {Room,Edge} from './types';
import {RULES} from './rules';

export const width=(r:Room)=>r.wallSteps.right;
export const center=(r:Room)=>width(r)/2;
export const left=(r:Room)=>r.col*RULES.steps;
export const bottom=(r:Room)=>(r.row+1)*RULES.steps;
export const top=(r:Room)=>bottom(r)-(r.height??2)*RULES.cell;
export const climb=(a:Room,b:Room)=>Math.abs(bottom(a)-bottom(b));
export type Way='door'|'stairs'|'ladder'|'wall ladder'|'shaft';

export function way(a:Room,b:Room):Way|undefined {
  const side=left(a)+width(a)===left(b) || left(b)+width(b)===left(a);
  if(side && Math.max(top(a),top(b))<Math.min(bottom(a),bottom(b))) {
    if(width(a)===RULES.cell || width(b)===RULES.cell) {
      const shaft=width(a)===RULES.cell?a:b;
      if(bottom(shaft)<Math.max(bottom(a),bottom(b))) return;
      return 'shaft';
    }
    return !climb(a,b)?'door':climb(a,b)===RULES.cell?'stairs':'wall ladder';
  }
  if((top(a)===bottom(b) || top(b)===bottom(a)) &&
     Math.max(left(a),left(b))<Math.min(left(a)+width(a),left(b)+width(b))) return 'ladder';
}

export function edgeStep(a:Room,b:Room) {
  const cut=a.landings?.[b.id];
  if(cut!==undefined)return cut;
  if(!a.height) return a.row!==b.row ? a.wallSteps.vertical : b.col>a.col ? width(a) : 0;
  if(width(a)===RULES.cell) return center(a);
  if(way(a,b)==='ladder') return Math.max(left(a),left(b))-left(a)+RULES.cell/2;
  const inset=way(a,b)==='stairs' && a.row>b.row ? RULES.cell-1 : 0;
  return b.col>a.col ? width(a)-inset : inset;
}

export function link(a:Room,b:Room):Edge {
  return {a:a.id,b:b.id,kind:climb(a,b)?'ladder':'door',way:way(a,b)};
}
export const other=(e:Edge,id:number)=>e.a===id?e.b:e.b===id?e.a:-1;

// Different landings in the same room can have different best routes.
// Keep a distance per arrival step, then price the final stroll to the goal.
export function distances(rooms:Room[],edges:Edge[],from=0,step=center(rooms[from])) {
  const routes=rooms.map(()=>({distance:Infinity,path:[] as number[]}));
  const queue=[{id:from,step,d:0,path:[from]}];
  const seen=new Set<number>();
  const graph=rooms.map(()=>[] as number[]);
  for(const e of edges) { if(e.hole)continue; graph[e.a].push(e.b); graph[e.b].push(e.a); }
  while(queue.length) {
    queue.sort((a,b)=>b.d-a.d);
    const at=queue.pop()!, a=rooms[at.id], key=at.id*32+at.step;
    if(seen.has(key)) continue;
    seen.add(key);
    const distance=at.d+Math.abs(at.step-center(a));
    if(distance<routes[a.id].distance) routes[a.id]={distance,path:at.path};
    for(const id of graph[a.id]) {
      const b=rooms[id], landing=edgeStep(b,a);
      if(!seen.has(id*32+landing)) queue.push({id,step:landing,
        d:at.d+Math.abs(at.step-edgeStep(a,b))+climb(a,b),path:[...at.path,id]});
    }
  }
  return routes;
}

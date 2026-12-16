import {emptyRoom,fill} from './fill';
import {bottom,distances,left,link,other,top,width} from './geometry';
import {kinds,multiplier,pairs,type Kind,type Pair} from './plans';
import {RULES} from './rules';
import {choose,draw} from './weighted';
import type {Rng} from './rng';
import type {Room,Edge,Passage} from './types';

import {defaults,type FloorData} from './floorData';
export const fits=(r:Room,k:Kind)=>width(r)>=k.width[0]*RULES.cell && width(r)<=k.width[1]*RULES.cell &&
  r.height!>=k.height[0] && r.height!<=k.height[1];
function shuffled<T>(rng:Rng,items:T[]) {
  const rest=items.slice();
  return items.map(()=>rest.splice(rest.indexOf(choose(rng,rest)),1)[0]);
}

// Grow unequal stacks. Reserve a fitting box at each end. In a deep
// building keep wide upper boxes low so the farthest hall is at the bottom.
function pack(rng:Rng,{plans,pack:tables}:FloorData) {
  const plan=draw(rng,plans), count=draw(rng,plan.stacks), depth=draw(rng,plan.depths);
  const deep=plan.name==='deep', mirror=draw(rng,tables.mirror);
  const shaft=draw(rng,plan.shaft)?choose(rng,Array.from({length:count-2},(_,i)=>i+1)):-1;
  const rooms:Room[]=[];
  const target=draw(rng,tables.rooms)-(shaft>=0?1:0);
  let remaining=target;
  let x=0;
  for(let i=0;i<count;i++) {
    const last=i===count-1, start=i===0;
    const max=40-x-(shaft>=i?1:0)-(last?0:4+(count-i-2)*2);
    const w=draw(rng,plan.widths.filter(({give:n})=>n<=max && x+n+(last?0:6+(count-2-i)*(deep?3:6)+(shaft>=i?1:0))>=16 && (last?n>=4:start?n<=(deep?3:4):deep?n<=3:i%2!==1 || n<=3)));
    const rock=start || last?0:draw(rng,tables.rock);
    const slots=count-i;
    const want=Math.round(remaining/(slots+(deep?1:0)));
    const n=Math.max(Math.ceil((depth-rock)/4),Math.min(depth-rock,want));
    let y=draw(rng,tables.top)?rock:0, space=depth-rock;
    const heights:number[]=[];
    if(start || last) {
      const h=draw(rng,plan.heights.filter(e=>e.give>=2 && (!start || e.give<=3)));
      heights.push(h); space-=h;
    }
    while(space>0) {
      const more=n-heights.length-1;
      const options=plan.heights.filter(e=>e.give<=space && space-e.give>=more && space-e.give<=4*more);
      const h=(!heights.includes(2) || heights.length===1 && i%2===1) && options.some(e=>e.give===2) && w<=4 ? 2 :
        draw(rng,options.length?options:plan.heights.filter(e=>e.give<=space));
      heights.push(h); space-=h;
    }
    remaining-=heights.length;
    if(last) heights.reverse();
    if(start && !deep) heights.unshift(...heights.splice(1,choose(rng,heights.map((_,j)=>j))));
    for(const [j,h] of heights.entries()) {
      y+=h;
      if(deep && last && j<heights.length-1) {
        const half=Math.floor(w/2);
        rooms.push(emptyRoom(rooms.length,x/2,y/2-1,h,half*4));
        rooms.push(emptyRoom(rooms.length,(x+half)/2,y/2-1,h,(w-half)*4));
      } else rooms.push(emptyRoom(rooms.length,x/2,y/2-1,h,w*4));
    }
    x+=w;
    if(i===shaft) {rooms.push(emptyRoom(rooms.length,x/2,depth/2-1,depth,4)); x++;}
  }
  const starts=rooms.filter(r=>!r.col && r.height!>=2 && r.height!<=3 && (!deep || top(r)===0));
  const start=choose(rng,starts);
  rooms.splice(start.id,1);rooms.unshift(start);
  rooms.forEach((r,i)=>{r.id=i;if(mirror) r.col=(x-width(r)/4)/2-r.col;});
  return {rooms,plan:plan.name,depth,width:x*4};
}

function hops(edges:Edge[],from=0) {
  const queue=[from], d=new Map([[from,0]]);
  for(const id of queue) for(const e of edges) {
    const n=other(e,id);
    if(n>=0 && !d.has(n)) {queue.push(n); d.set(n,d.get(id)!+1);}
  }
  return d;
}
const incident=(edges:Edge[],id:number)=>edges.filter(e=>other(e,id)>=0);
function join(rng:Rng,rooms:Room[],sealed:Kind,c:FloorData) {
  const {pack:tables,kinds}=c;
  const candidates:Edge[]=[];
  for(const a of rooms) for(const b of rooms.slice(a.id+1)) {
    const e=link(a,b);
    const ways=tables.ways.filter(w=>w.give===e.way && w.weight>0);
    if(ways.length) {
      const w=ways[0];
      if(draw(rng,w.weight===1?ways:[w,{give:undefined,weight:1-w.weight}])) candidates.push(e);
    }
  }
  const edges:Edge[]=[], rest:Edge[]=[];
  // Attach the reserved small boxes last. Never remove a cut vertex.
  const reserved:Room[]=[];
  const near=hops(candidates);
  let core=candidates;
  for(const r of shuffled(rng,rooms.filter(r=>fits(r,sealed) && near.get(r.id)!>=sealed.away!)).sort((a,b)=>a.height!-b.height!)) {
    if(incident(edges,r.id).length) continue;
    const reduced=core.filter(e=>other(e,r.id)<0);
    if(hops(reduced).size!==rooms.length-reserved.length-1) continue;
    edges.push(choose(rng,incident(core,r.id)));
    core=reduced;reserved.push(r);
    if(reserved.length===Math.max(sealed.min!,Math.round(rooms.length*c.sealedRooms/c.roomTarget))) break;
  }
  const components=rooms.map(r=>r.id);
  for(const e of shuffled(rng,core)) {
    const a=components[e.a],b=components[e.b];
    if(a===b) {rest.push(e); continue;}
    edges.push(e);
    components.forEach((x,i)=>{if(x===b) components[i]=a;});
  }
  const spare:Edge[]=[];
  for(const e of rest) {
    if(!draw(rng,tables.extra) || hops(edges,e.a).get(e.b)!>c.shortcutSaving) spare.push(e);
    else edges.push(e);
  }
  const routes=distances(rooms,edges);
  const hall=kinds.find(k=>k.where==='farthest')!;
  const far=rooms.filter(r=>fits(r,hall)).sort((a,b)=>routes[b.id].distance-routes[a.id].distance)[0];
  if(far && !loop(edges,routes[far.id].path)) {
    const extra=spare.slice().sort((a,b)=>hops(edges,a.a).get(a.b)!-hops(edges,b.a).get(b.b)!).find(e=>loop([...edges,e],routes[far.id].path));
    if(extra) edges.push(...spare.splice(spare.indexOf(extra),1));
  }
  return {edges,spare:candidates.filter(e=>!edges.includes(e))};
}

function onRoute(edges:Edge[],path:number[]) {
  return edges.filter(e=>path.some((id,i)=>other(e,id)===path[i+1]));
}
function loop(edges:Edge[],path:number[]) {
  return onRoute(edges,path).some(e=>hops(edges.filter(x=>x!==e)).has(path.at(-1)!));
}
export interface Trace {
  passes?:{rooms:Room[];edges:Edge[];passages:Passage[]}[];
  why:Record<number,{source:'count'|'shaft'|'cast'|'fallback';options?:{
    name:string;weight:number; neighbours:{name:string;id:number;factor:number}[]
  }[]}>;
}

function cast(rng:Rng,rooms:Room[],edges:Edge[],data:Kind[],rules:Pair[],steps:ReturnType<typeof distances>,c:FloorData,trace?:Trace) {
  const bounds=c.floor;
  const depths=hops(edges);
  for(const r of rooms) r.depth=depths.get(r.id)!;
  const ordered=rooms.slice().sort((a,b)=>steps[a.id].distance-steps[b.id].distance);
  const gate=ordered.slice().reverse().find(r=>fits(r,data.find(k=>k.where==='farthest')!))!;
  if(!gate || steps[gate.id].distance<bounds.minWalk) return 'short walk';
  const path=steps[gate.id].path;
  if(!loop(edges,path)) return 'no loop on route';
  const counts=new Map<string,number>();
  const assign=(r:Room,k:Kind)=>{
    if(trace && !trace.why[r.id]) trace.why[r.id]={source:k.where==='shaft'?'shaft':'count'};
    r.name=k.name;counts.set(k.name,(counts.get(k.name)??0)+1);
    r.entrance=k.where==='start';r.exit=k.where==='farthest';r.sealed=k.name==='sealed room';
  };
  const allowed=(r:Room,k:Kind)=>!r.name && fits(r,k) && r.depth>=(k.away??0) &&
    (counts.get(k.name)??0)<(k.max??Infinity) && (!k.deadEnd || incident(edges,r.id).length===1) &&
    (k.where==='start'?r.id===0:k.where==='farthest'?r===gate:k.where!=='detour'||!path.includes(r.id));
  const factor=(r:Room,k:Kind)=>incident(edges,r.id).reduce((m,e)=>m*multiplier(k.name,rooms[other(e,r.id)].name,rules),1);
  for(const r of rooms.filter(r=>width(r)===4)) {
    const shaft=data.find(k=>k.where==='shaft')!;
    if(!fits(r,shaft)) return 'no site for shaft';
    assign(r,shaft);
  }
  for(const k of data.filter(k=>k.min).sort((a,b)=>Number(!!b.deadEnd)-Number(!!a.deadEnd))) {
    const need=k.name==='sealed room'?Math.max(k.min!,Math.round(rooms.length*c.sealedRooms/c.roomTarget)):k.min!;
    for(let i=0;i<need;i++) {
      const sites=rooms.filter(r=>allowed(r,k) && factor(r,k)>0 && (k.deadEnd?r!==gate:true));
      if(!sites.length) {
        if(i>=k.min!) break;
        return 'no site for '+k.name;
      }
      const preferred=k.deadEnd?sites.filter(r=>r.height!==2):[];
      assign(choose(rng,preferred.length?preferred:sites),k);
    }
  }
  let fallback=0;
  for(const r of ordered) if(!r.name) {
    const options=data.filter(k=>k.weight && allowed(r,k))
      .map(k=>({give:k,weight:(typeof k.weight==='number'?k.weight:c.weights[k.weight!])*factor(r,k)}));
    if(trace) trace.why[r.id]={source:options.some(e=>e.weight>0)?'cast':'fallback',
      options:options.map(({give,weight})=>({name:give.name,weight,
        neighbours:incident(edges,r.id).map(e=>{
          const {name,id}=rooms[other(e,r.id)];
          return {name,id,factor:multiplier(give.name,name,rules)};
        }).filter(n=>n.factor!==1)}))};
    const eligible=options.filter(e=>e.weight>0);
    if(!eligible.length) fallback++;
    assign(r,eligible.length?draw(rng,eligible):data.find(k=>k.fallback)!);
  }
  return {path,gate,fallback};
}

function obstructions(rng:Rng,rooms:Room[],edges:Edge[],spare:Edge[],path:number[],rules:Pair[],c:FloorData) {
  const scale=(n:number)=>Math.round(rooms.length*n/c.roomTarget);
  const main=onRoute(edges,path);
  for(const r of rooms) if(r.sealed) incident(edges,r.id)[0].kind='wall';
  const eligible=shuffled(rng,edges.filter(e=>e.kind!=='wall' && !main.includes(e) && e.a && e.b));
  for(const e of eligible.slice(0,scale(c.sealedRooms))) e.obstacle='rubble';
  const passages:Passage[]=[], graph=edges.filter(e=>e.kind!=='wall');
  for(const need of c.passageNeeds.slice(0,scale(c.passageNeeds.length))) {
    const sites=spare.filter(e=>[e.a,e.b].every(id=>!rooms[id].sealed && !rooms[id].exit &&
      !passages.some(p=>p.a===id || p.b===id)) && multiplier(rooms[e.a].name,rooms[e.b].name,rules) &&
      hops(graph,e.a).get(e.b)!>c.shortcutSaving);
    if(!sites.length) break;
    const viable=passages.length?[]:sites.filter(e=>sites.some(o=>other(o,e.a)<0 && other(o,e.b)<0 &&
      hops([...graph,e],o.a).get(o.b)!>c.shortcutSaving));
    const e=choose(rng,viable.length?viable:sites);
    passages.push({a:e.a,b:e.b,need,found:false});graph.push(e);
  }
  return passages;
}

export function checkFloor(rooms:Room[],edges:Edge[],data=kinds,rules=pairs,bounds=RULES.floor):string|undefined {
  if(rooms.length<bounds.minRooms || rooms.length>bounds.maxRooms) return 'room count';
  const w=Math.max(...rooms.map(r=>left(r)+width(r))), h=Math.max(...rooms.map(bottom))/RULES.cell;
  if(w<bounds.minWidth || w>bounds.maxWidth || h<bounds.minDepth || h>bounds.maxDepth) return 'bounds';
  const steps=distances(rooms,edges);
  if(steps.some(r=>!isFinite(r.distance))) return 'unreachable';
  const gate=rooms.find(r=>r.exit);
  if(!gate || steps[gate.id].distance<bounds.minWalk) return 'short walk';
  if(!hops(edges.filter(e=>e.kind!=='wall' && !e.obstacle)).has(gate.id)) return 'tool required';
  if(!loop(edges,steps[gate.id].path)) return 'no loop on route';
  for(const k of data) {
    const n=rooms.filter(r=>r.name===k.name).length;
    if(n<(k.min??0) || n>(k.max??Infinity)) return 'count '+k.name;
  }
  if(edges.some(e=>!multiplier(rooms[e.a].name,rooms[e.b].name,rules))) return 'forbidden pair';
}

function attempt(rng:Rng,c:FloorData,trace?:Trace) {
  if(trace) {trace.why={};if(trace.passes) trace.passes.length=0;}
  const {kinds:data,pairs:rules,floor:bounds}=c;
  const building=pack(rng,c), {rooms}=building;
  if(rooms.length<bounds.minRooms || rooms.length>bounds.maxRooms) return 'room count';
  trace?.passes?.push(structuredClone({rooms,edges:[],passages:[]}));
  const {edges,spare}=join(rng,rooms,data.find(k=>k.name==='sealed room')!,c);
  const routes=distances(rooms,edges);
  if(routes.some(r=>!isFinite(r.distance))) return 'unreachable';
  trace?.passes?.push(structuredClone({rooms,edges,passages:[]}));
  const castResult=cast(rng,rooms,edges,data,rules,routes,c,trace);
  if(typeof castResult==='string') return castResult;
  const {gate,path,fallback}=castResult;
  const steps=routes.map(r=>r.distance);
  for(const r of rooms) r.level=Math.min(c.maxLevel,1+Math.floor(steps[r.id]/steps[gate.id]*c.gateDepth*c.levelPerDepth));
  const passages=obstructions(rng,rooms,edges,spare,path,rules,c);
  if(passages.length<Math.round(rooms.length*c.passageNeeds.length/c.roomTarget)) return 'too few shortcuts';
  if(!rooms.some(r=>!r.entrance && !r.sealed && r.name!=='shaft' && steps[r.id]<=steps[gate.id]/2)) return 'no early pickaxe';
  trace?.passes?.push(structuredClone({rooms,edges,passages}));
  const floor=fill(rng,rooms,edges,passages,steps,steps[gate.id],c);
  const error=checkFloor(rooms,edges,data,rules,bounds);
  return error ?? {...building,...floor,fallback,walk:steps[gate.id]};
}

export function generateFloor(rng:Rng,data=kinds,rules=pairs) {
  return generate(rng,data===kinds && rules===pairs?defaults:{...defaults,kinds:data,pairs:rules});
}

export function generate(rng:Rng,c:FloorData,trace?:Trace) {
  const bounds=c.floor;
  const seed=rng.s,rejected:string[]=[];
  for(let i=0;i<bounds.tries;i++) {
    let result;
    try { result=attempt(rng,c,trace); }
    catch(error) {
      // A tuned table can have entries but none fitting this particular gap.
      if(c===defaults || !(error instanceof Error) || error.message!=='No eligible entry') throw error;
      result=error.message;
    }
    if(typeof result!=='string') return {...result,rejected,emergency:false};
    rejected.push(result);
  }
  if(c===defaults) console.error('Floor generation exhausted',seed,rejected);
  // Emergency geometry uses the game's settings, but references must still exist
  // in the run. An authored floor can have retired an item or an enemy.
  const plain=attempt({s:1},{...defaults,budget:c.budget,catalog:c.catalog,fill:{...defaults.fill,enemy:c.fill.enemy}},trace);
  if(typeof plain==='string') throw Error(plain);
  for(const r of plain.rooms) if(!r.entrance && !r.exit && !r.sealed && r.name!=='store room' && width(r)>4)
    {r.name=kinds.find(k=>k.fallback)!.name;if(trace) trace.why[r.id]={source:'fallback'};}
  return {...plain,rejected,emergency:true};
}

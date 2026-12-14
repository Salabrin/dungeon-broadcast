import {foeName} from '../ui/strings';
import type {generateFloor} from '../sim/floorgen';
import {packTables} from '../sim/plans';
import {RULES} from '../sim/rules';
import {gameCatalog,roomName,type Catalog} from '../sim/catalog';


type Floor=ReturnType<typeof generateFloor>;
export function measure(floors:Floor[],{items:ITEMS,foes:FOES,rooms,pairs}=gameCatalog) {
  const count=floors.length;
  const sections:{title:string;rows:Record<string,(string|number)[]>}[]=[];
  const sum=(a:number[])=>a.reduce((x,y)=>x+y,0);
  const total=(measure:(f:Floor)=>number)=>sum(floors.map(measure));
  const avg=(measure:(f:Floor)=>number)=>(total(measure)/count).toFixed(2);
  const groups=(f:Floor)=>f.groups.filter(g=>!f.rooms[g.home].exit);
  const xp=(f:Floor)=>sum(groups(f).flatMap(g=>g.foes.map(x=>x.xp)));
  const rejects=floors.flatMap(f=>f.rejected);
  const percent=(n:number,d=count)=>(100*n/d).toFixed(2)+'%';

  const summary:Record<string,string|number>={
    tries:avg(f=>f.rejected.length+Number(!f.emergency)),rebuilt:floors.filter(f=>f.rejected.length).length,
    emergency:floors.filter(f=>f.emergency).length,fallback:total(f=>f.fallback),boxes:total(f=>f.rooms.length),
    share:percent(total(f=>f.fallback),total(f=>f.rooms.length))
  };
  const reasons=Object.fromEntries([...new Set(rejects)].map(r=>[r,rejects.filter(x=>r===x).length]));
  function heading(title:string) { sections.push({title,rows:{}}); }
  function row(name:string,fn:(f:Floor)=>number) {
    const ns=floors.map(fn);
    sections.at(-1)!.rows[name]=[percent(ns.filter(n=>n>0).length),avg(fn),Math.min(...ns),Math.max(...ns),sum(ns)];
  }
  heading('Supply and opposition, excluding the gatekeeper');
  row('Rooms',f=>f.rooms.length);
  row('Groups',f=>groups(f).length);
  row('Enemies',f=>sum(groups(f).map(g=>g.foes.length)));
  row('Experience',xp);
  row('Finds at opening',f=>sum(f.rooms.map(r=>r.loot.length)));
  row('Supplies',f=>sum(f.rooms.map(r=>r.supplies)));
  row('Rubble',f=>f.edges.filter(e=>e.obstacle).length);
  row('Hidden passages',f=>f.passages.length);
  heading('Gate walk and rooms by level, including the gate hall');
  row('Walk to gate (steps)',f=>f.walk);
  for(let level=1;level<=RULES.maxLevel;level++)
    row('Level '+level,f=>f.rooms.filter(r=>r.level===level).length);
  heading('Room kinds, including natural plain rolls');
  for(const k of rooms) row(k.id,f=>f.rooms.filter(r=>r.name===k.id).length);
  heading('Joined pairs across openings, counted once');
  for(const [a,b,w] of pairs) row(a+' + '+b+' ('+w+')',f=>f.edges.filter(e=>{
    const x=f.rooms[e.a].name,y=f.rooms[e.b].name;
    return e.kind!=='wall' && (x===a && y===b || x===b && y===a);
  }).length);
  heading('Ways, including rubble and sealed sites');
  for(const {give} of packTables.ways) row(give,f=>f.edges.filter(e=>e.way===give).length);
  heading('Opponents');
  for(const {kind} of FOES) row(kind,f=>sum(groups(f).map(g=>g.foes.filter(x=>x.kind===kind).length)));
  heading('Finds on the floor');
  for(const id in ITEMS) {
    const found=(f:Floor)=>sum(f.rooms.map(r=>r.loot.filter(x=>x===id).length));
    if(total(found)) row(id,found);
  }

  const first=floors.slice(0,30).map(f=>[f.plan,f.width,f.depth/2,f.rooms.length,f.walk,groups(f).length,xp(f),1+f.rejected.length]);
  const plans:Record<string,number>={};
  for(const f of floors)plans[f.plan]=(plans[f.plan]??0)+1;
  return {count,summary,reasons,sections,first,plans};
}

export function report({count,summary:s,reasons,sections,first}:ReturnType<typeof measure>,c?:Catalog) {
  function display(key:string,index:number){
    if(!c)return key;
    if(index===2)return roomName(key,c);
    if(index===3)return key.replace(/^(.+) \+ (.+) (\(.+\))$/,(_,a,b,v)=>roomName(a,c)+' + '+roomName(b,c)+' '+v);
    return index===5?foeName(key,c):c.items[key]?.name??key;
  }
  const lines=['# Floor census · seeds 1–'+count+'\n',
    'Mean tries '+s.tries+'. Rebuilt '+s.rebuilt+'/'+count+'. Emergency floors '+s.emergency+'. Forced fallback '+s.fallback+'/'+s.boxes+' boxes ('+s.share+').\n'];
  for(const [reason,n] of Object.entries(reasons)) lines.push('- '+reason+' × '+n);
  for(const [index,{title,rows}] of sections.entries()) {
    lines.push('\n## '+title+'\n\n| Measure | Floors with ≥1 | Mean | Min | Max | Total |\n|---|---:|---:|---:|---:|---:|');
    for(const [key,values] of Object.entries(rows)) lines.push('| '+[display(key,index),...values].join(' | ')+' |');
  }
  lines.push('\n## First floors\n\n| Seed | Plan | Steps wide | Storeys | Rooms | Walk to gate | Groups | XP | Tries |\n|---:|---|---:|---:|---:|---:|---:|---:|---:|');
  first.forEach((values,i)=>lines.push('| '+[i+1,...values].join(' | ')+' |'));
  return lines.join('\n');
}

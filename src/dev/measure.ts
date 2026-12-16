import {foeName} from '../ui/strings';
import type {generateFloor} from '../sim/floorgen';
import {packTables} from '../sim/plans';
import {defaults} from '../sim/floorData';
import {RULES} from '../sim/rules';
import {gameCatalog,roomName,type Catalog} from '../sim/catalog';


type Floor=ReturnType<typeof generateFloor>;
export function measure(floors:Floor[],{items:ITEMS,foes:FOES,rooms,pairs}=gameCatalog,enemyTable=defaults.budget.enemyTable) {
  const count=floors.length;
  const sections:{title:string;rows:Record<string,(string|number)[]>}[]=[];
  const sum=(a:number[])=>a.reduce((x,y)=>x+y,0);
  const total=(measure:(f:Floor)=>number)=>sum(floors.map(measure));
  const avg=(measure:(f:Floor)=>number)=>(total(measure)/count).toFixed(2);
  const groups=(f:Floor)=>f.groups.filter(g=>!f.rooms[g.home].exit);
  const xp=(f:Floor)=>sum(groups(f).flatMap(g=>g.foes.map(x=>x.xp)));
  const patrolKinds=new Set(FOES.filter(f=>f.behaviour==='patrol').map(f=>f.kind));
  const patrols=floors.flatMap(groups).filter(g=>g.behaviour==='patrol');
  const guarding=total(f=>groups(f).filter(g=>g.behaviour==='sit'&&patrolKinds.has(g.foes[0].kind)).length);
  const rejects=floors.flatMap(f=>f.rejected);
  const percent=(n:number,d=count)=>(100*n/d).toFixed(2)+'%';

  const summary:Record<string,string|number>={
    patrols:(patrols.length/count).toFixed(2),guarding:(guarding/count).toFixed(2),
    round:patrols.length?(sum(patrols.map(g=>g.run.length))/patrols.length).toFixed(2):'—',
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
  row('Containers',f=>sum(f.rooms.map(r=>r.containers.length)));
  for(const [key,label] of hiddenLines)row('🔍 '+label,f=>f.hidden[key].placed);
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

  heading('Budgets · opening and hidden placements');
  for(const key of ['groups','finds','supplies'] as const){
    const name=key[0].toUpperCase()+key.slice(1);
    row(name+' asked',f=>f.deal[key].asked);
    row(name+' placed',f=>f.deal[key].placed);
    const causes=new Set(floors.flatMap(f=>f.deal[key].cause.split(' · ')).filter(Boolean));
    for(const cause of causes)row(name+' short · '+cause,f=>Number(f.deal[key].cause.split(' · ').includes(cause)));
  }
  for(const [key,label] of hiddenLines){
    row('🔍 '+label+' asked',f=>f.hidden[key].asked);
    row('🔍 '+label+' placed',f=>f.hidden[key].placed);
    for(const cause of new Set(floors.map(f=>f.hidden[key].cause).filter(Boolean)))
      row('🔍 '+label+' short · '+cause,f=>Number(f.hidden[key].cause===cause));
  }
  for(const place of ['carried','lying','sealed'])row('Pieces '+place,f=>f.deal.pieces.filter(p=>p.place===place).length);
  row('Guaranteed near the start',f=>f.deal.pieces.filter(p=>p.near).length);
  row('Extra copies',f=>f.deal.repeats);
  row('Different pieces',f=>f.deal.pieces.length-f.deal.repeats);

  const first=floors.slice(0,30).map(f=>[f.plan,f.width,f.depth/2,f.rooms.length,f.walk,groups(f).length,xp(f),1+f.rejected.length]);
  const plans:Record<string,number>={};
  for(const f of floors)plans[f.plan]=(plans[f.plan]??0)+1;
  const budget=budgetMetrics(floors,rooms,enemyTable);
  return {count,summary,reasons,sections,first,plans,budget};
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
  lines.push('Patrols per floor · '+s.patrols,
    'Patrol kinds left guarding per floor · '+s.guarding,
    'Mean length of a round · '+s.round+' rooms');
  for(const [reason,n] of Object.entries(reasons)) lines.push('- '+reason+' × '+n);
  for(const [index,{title,rows}] of sections.entries()) {
    lines.push('\n## '+title+'\n\n| Measure | Floors with ≥1 | Mean | Min | Max | Total |\n|---|---:|---:|---:|---:|---:|');
    for(const [key,values] of Object.entries(rows)) lines.push('| '+[display(key,index),...values].join(' | ')+' |');
  }
  lines.push('\n## First floors\n\n| Seed | Plan | Steps wide | Storeys | Rooms | Walk to gate | Groups | XP | Tries |\n|---:|---|---:|---:|---:|---:|---:|---:|---:|');
  first.forEach((values,i)=>lines.push('| '+[i+1,...values].join(' | ')+' |'));
  return lines.join('\n');
}

const hiddenLines=[['hiddenFinds','Hidden finds'],['hiddenSupplies','Hidden crates'],['hiddenDraughts','Hidden draughts'],
  ['sparePickaxe','Spare pickaxe'],['pouch','Pouch']] as const;

function budgetMetrics(floors:Floor[],types:Catalog['rooms'],enemyTable:string){
  const deals=floors.map(f=>({...f.deal,...f.hidden,rolls:[...f.deal.rolls,...f.hidden.rolls]}));
  const mean=(fn:(d:typeof deals[number])=>number)=>Number((deals.reduce((n,d)=>n+fn(d),0)/deals.length).toFixed(2));
  const spread=(ns:number[])=>({mean:(ns.reduce((a,b)=>a+b,0)/ns.length).toFixed(2),lo:Math.min(...ns),hi:Math.max(...ns)});
  const byRoom=new Map<string,number[]>(),enemies=new Map<string,number>();
  const local=new Map(types.map(t=>[t.id,t.enemyTable]));
  const containers=spread(floors.map(f=>{
    for(const g of f.groups){
      const home=f.rooms[g.home];
      if(home.exit)continue;
      const table=local.get(home.name)??enemyTable;
      enemies.set(table,(enemies.get(table)??0)+1);
    }
    let n=0;
    for(const r of f.rooms){
      if(!byRoom.has(r.name))byRoom.set(r.name,[]);
      byRoom.get(r.name)!.push(r.containers.length);
      n+=r.containers.length;
    }
    return n;
  }));
  const perRoom=new Map([...byRoom].map(([id,ns])=>[id,spread(ns)]));
  const opening=['groups','finds','supplies'] as const;
  const notes=new Map<string,number>(),warnings=new Map<string,number>();
  function range(k:typeof opening[number]|typeof hiddenLines[number][0]){
    const ns=deals.map(d=>d[k].placed);
    const short=deals.filter(d=>d[k].placed<d[k].asked);
    const cause=[...new Set(short.map(d=>d[k].cause))].join(' · ');
    const note=short.length>0&&short.length*10<deals.length&&short.every(d=>d[k].asked-d[k].placed===1);
    const placed=mean(d=>d[k].placed),asked=mean(d=>d[k].asked);
    const name=hiddenLines.find(([id])=>id===k)?.[1].toLowerCase()??k;
    if(short.length)(note?notes:warnings).set(asked+' '+name+' asked · '+placed+' placed on average · '+cause+' · short',short.length);
    const excess=deals.filter(d=>d[k].placed>d[k].asked).length;
    if(excess)warnings.set(name+' · guarantees exceed the budget · '+placed+' placed for '+asked+' asked on average',excess);
    return {mean:placed,asked,lo:Math.min(...ns),hi:Math.max(...ns),short:short.length,cause,note};
  }
  const ranges=Object.fromEntries(opening.map(k=>[k,range(k)]));
  const hiddenRanges=Object.fromEntries(hiddenLines.map(([k])=>[k,range(k)]));
  const pieces=(where:string)=>mean(d=>d.pieces.filter(p=>where==='near'?p.near:p.place===where).length);
  for(const d of deals){
    const reasons=new Set<string>();
    for(const level of d.missingLevels)reasons.add('Enemy table · no enemy at level '+level);
    for(const {table,tier,used} of d.rolls){
      if(used!==tier)reasons.add(table+'|'+(used?'no tier '+tier+' · using tier '+used:'empty · no piece'));
    }
    for(const reason of reasons)warnings.set(reason,(warnings.get(reason)??0)+1);
  }
  const drawn=new Map<string,{floors:number;count:number;held:number}>();
  for(const [i,d] of deals.entries()){
    const pieces=[...d.pieces,...floors[i].rooms.flatMap(r=>r.containers.flatMap(({holds:h})=>
      h?.kind==='find'?[{table:h.table,place:'hidden'}]:[]))];
    for(const id of new Set(pieces.map(p=>p.table))){
      if(!id)continue;
      const n=drawn.get(id)??{floors:0,count:0,held:0};
      n.floors++;
      for(const p of pieces)if(p.table===id){n.count++;if(p.place==='carried')n.held++;}
      drawn.set(id,n);
    }
  }
  return {warnings,notes,containers,perRoom,enemies,drawn,ranges,hiddenRanges,carried:pieces('carried'),lying:pieces('lying'),sealed:pieces('sealed'),near:pieces('near'),
    copies:mean(d=>d.repeats),different:mean(d=>d.pieces.length-d.repeats)};
}

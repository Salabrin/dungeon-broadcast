import {generateFloor} from '../src/sim/floorgen';
import {kinds,packTables,pairs} from '../src/sim/plans';
import {RULES} from '../src/sim/rules';
import {FOES,ITEMS} from '../src/sim/content';

const count=Number(process.argv[2]??200);
if(!Number.isInteger(count) || count<1) throw Error('Use a positive number of seeds');
const floors=Array.from({length:count},(_,i)=>generateFloor({s:i+1}));
type Floor=typeof floors[number];
const print=console.log;
const sum=(a:number[])=>a.reduce((x,y)=>x+y,0);
const total=(measure:(f:Floor)=>number)=>sum(floors.map(measure));
const avg=(measure:(f:Floor)=>number)=>(total(measure)/count).toFixed(2);
const groups=(f:Floor)=>f.groups.filter(g=>!f.rooms[g.home].exit);
const xp=(f:Floor)=>sum(groups(f).flatMap(g=>g.foes.map(x=>x.xp)));
const rejects=floors.flatMap(f=>f.rejected);
const percent=(n:number,d=count)=>(100*n/d).toFixed(2)+'%';
print('# Floor census · seeds 1–'+count+'\n');
print('Mean tries '+avg(f=>f.rejected.length+Number(!f.emergency))+'. Rebuilt '+floors.filter(f=>f.rejected.length).length+
  '/'+count+'. Emergency floors '+floors.filter(f=>f.emergency).length+'. Forced fallback '+total(f=>f.fallback)+
  '/'+total(f=>f.rooms.length)+' boxes ('+percent(total(f=>f.fallback),total(f=>f.rooms.length))+').\n');
for(const reason of new Set(rejects)) print('- '+reason+' × '+rejects.filter(r=>r===reason).length);
function heading(title:string) {
  print('\n## '+title+'\n\n| Measure | Floors with ≥1 | Mean | Min | Max | Total |\n|---|---:|---:|---:|---:|---:|');
}
function row(name:string,measure:(f:Floor)=>number) {
  const ns=floors.map(measure);
  print('| '+[name,percent(ns.filter(n=>n>0).length),avg(measure),Math.min(...ns),Math.max(...ns),sum(ns)].join(' | ')+' |');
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
for(const k of kinds) row(k.name,f=>f.rooms.filter(r=>r.name===k.name).length);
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
print('\n## First floors\n\n| Seed | Plan | Steps wide | Storeys | Rooms | Walk to gate | Groups | XP | Tries |\n|---:|---|---:|---:|---:|---:|---:|---:|---:|');
floors.slice(0,30).forEach((f,i)=>print('| '+[i+1,f.plan,f.width,f.depth/2,f.rooms.length,f.walk,groups(f).length,xp(f),1+f.rejected.length].join(' | ')+' |'));

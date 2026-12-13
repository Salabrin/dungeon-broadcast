import {type Kind} from './plans';
import {defaults,type FloorData} from './floorData';
import {catalogOf} from './catalog';
import {value,type Table} from './weighted';

function checkTable(label:string,t:Table<unknown>,data:Kind[],c:typeof defaults) {
  t.forEach((e,i)=>{
    if(!(value(e.weight)>=0)) throw Error(label+'['+i+'] weight');
    if('table' in e) checkTable(label+'['+i+']',e.table,data,c);
  });
  if(t.some(e=>!e.when && value(e.weight)>0)) return;
  for(let level=1;level<=c.maxLevel;level++) for(let depth=0;depth<c.floor.maxRooms;depth++) for(const k of data) {
    if(!t.some(e=>value(e.weight)>0 && (!e.when || e.when({level,depth,name:k.name}))))
      throw Error(label+' empty at level '+level+', depth '+depth+', '+k.name);
  }
}
export function checkFloorData(c:FloorData=defaults,extra:Record<string,Table<unknown>>={}) {
  const {kinds:data,pairs:rules,plans,pack:packTables,fill:fillTables,floor}=c;
  for(const [lo,hi] of [['minRooms','maxRooms'],['minWidth','maxWidth'],['minDepth','maxDepth']] as const)
    if(floor[lo]>floor[hi]) throw Error('floor.'+lo+' exceeds '+hi);
  for(const k of data) if((k.where==='start'||k.where==='farthest') && (k.min!==1||k.max!==1))
    throw Error('kinds['+data.indexOf(k)+'] requires exactly one '+k.name);
  rules.forEach(([a,b],i)=>{
    for(const name of [a,b]) if(!data.some(k=>k.name===name)) throw Error('pairs['+i+'] unknown '+name);
  });
  const {items,foes,boss}=catalogOf(c);
  if(c.maxLevel<boss.minLevel)throw Error('Gatekeeper minimum exceeds highest enemy level');
  for(const e of fillTables.enemy) if(!foes.some(f=>f.kind===e.give.kind)) throw Error('enemy '+e.give.kind);
  for(const e of fillTables.draught) if(items[e.give]?.slot!=='draught') throw Error('draught '+e.give);
  for(const [name,t] of Object.entries({...fillTables,...packTables,plans,...extra})) checkTable(name,t,data,c);
  for(const {give:p} of plans) for(const [name,t] of Object.entries(p))
    if(typeof t!=='string') checkTable(p.name+'.'+name,t,data,c);
  data.forEach((k,i)=>{
    const contains=(v:number,[lo,hi]:number[])=>lo<=v && v<=hi;
    if(!plans.some(({give:p})=>
      p.widths.some(w=>w.weight && contains(w.give,k.width)) && p.heights.some(h=>h.weight && contains(h.give,k.height)) ||
      contains(1,k.width) && p.shaft.some(e=>e.give && e.weight) && p.depths.some(d=>contains(d.give,k.height))))
      throw Error('kinds['+i+'] '+k.name+' fits no box');
    if(k.weight!==undefined && !(value(k.weight)>=0)) throw Error('kinds['+i+'] '+k.name+' weight');
    if(k.min && ((k.away??0)>=floor.maxRooms || k.min>floor.maxRooms || k.min>(k.max??Infinity)))
      throw Error('kinds['+i+'] cannot place '+k.name);
  });
}

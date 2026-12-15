import {fitsPlan} from './roomTypes';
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
export function checkFloorData(c:FloorData=defaults,extra:Record<string,Table<unknown>>={},noFit?:string[]) {
  const {kinds:data,pairs:rules,plans,pack:packTables,fill:fillTables,floor}=c;
  for(const [lo,hi] of [['minRooms','maxRooms'],['minWidth','maxWidth'],['minDepth','maxDepth']] as const)
    if(floor[lo]>floor[hi]) throw Error('floor.'+lo+' exceeds '+hi);
  for(const k of data) if((k.where==='start'||k.where==='farthest') && (k.min!==1||k.max!==1))
    throw Error('kinds['+data.indexOf(k)+'] requires exactly one '+k.name);
  rules.forEach(([a,b],i)=>{
    for(const name of [a,b]) if(!data.some(k=>k.name===name)) throw Error('pairs['+i+'] unknown '+name);
  });
  const {items,foes,boss,lootTables,enemyTables}=catalogOf(c);
  const b=c.budget;
  for(const key of ['groups','finds','supplies','hiddenFinds','hiddenSupplies','hiddenDraughts'] as const){
    const range=b[key];
    if(!Array.isArray(range)||range.length!==2||range.some(n=>!Number.isInteger(n)||n<0||n>120)||range[0]>range[1])
      throw Error(key+' budget exceeds its range');
  }
  if(!Number.isInteger(b.sparePickaxe)||b.sparePickaxe<0||b.sparePickaxe>100)throw Error('Invalid spare pickaxe percentage');
  if(!Number.isSafeInteger(b.repeatDivisor)||b.repeatDivisor<1)throw Error('Invalid repeat divisor');
  if(!Number.isInteger(b.carried)||b.carried<0||b.carried>100)throw Error('Invalid carried percentage');
  if(!Array.isArray(b.near)||new Set(b.near).size!==b.near.length||
     b.near.some(id=>typeof id!=='string'||!items[id]?.tier))throw Error('Invalid starting equipment');
  if(!lootTables.some(t=>t.id===b.lootTable)||!enemyTables.some(t=>t.id===b.enemyTable))throw Error('Missing floor table');
  if(c.maxLevel<boss.minLevel)throw Error('Gatekeeper minimum exceeds highest enemy level');
  for(const e of fillTables.enemy) if(!foes.some(f=>f.kind===e.give.kind)) throw Error('enemy '+e.give.kind);
  for(const e of fillTables.draught) if(items[e.give]?.slot!=='draught') throw Error('draught '+e.give);
  // Enemy coverage is measured on actual rooms. Holes are reported on the
  // kept floor, whereas all other required draws must always be possible.
  const {enemy,...required}=fillTables;
  if(enemy.some(e=>!Number.isFinite(e.weight)||e.weight<0))throw Error('Invalid enemy weight');
  for(const [name,t] of Object.entries({...required,...packTables,plans,...extra})) checkTable(name,t,data,c);
  for(const {give:p} of plans) for(const [name,t] of Object.entries(p))
    if(typeof t!=='string') checkTable(p.name+'.'+name,t,data,c);
  data.forEach((k,i)=>{
    if(!fitsPlan(k,plans)){
      // Editors collect floor-specific incompatibilities after catalog validation.
      if(!noFit)throw Error('kinds['+i+'] '+k.name+' fits no box');
      noFit.push(k.name);
    }
    if(k.weight!==undefined && !(value(k.weight)>=0)) throw Error('kinds['+i+'] '+k.name+' weight');
    if(k.min && ((k.away??0)>=floor.maxRooms || k.min>floor.maxRooms || k.min>(k.max??Infinity)))
      throw Error('kinds['+i+'] cannot place '+k.name);
  });
}

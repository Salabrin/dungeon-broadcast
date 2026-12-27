import {collection} from './tables';
import {roomById,roomName,protection,enemyById,gameCatalog,type Catalog} from '../sim/catalog';
import {foeName,itemName} from '../ui/strings';
import type {Sheet} from './navigation';

export const editable=(s?:Sheet):s is Sheet=>!!s&&s.category>=1&&s.category<=7;
export const ref=(category:number,key:string):Sheet=>({category,key,level:category===3?0:1});
export const records=(c:Catalog)=>[...c.lootTables.map(t=>ref(6,t.id)),...c.enemyTables.map(t=>ref(7,t.id)),...c.rooms.map(r=>ref(1,r.id)),ref(4,"mara"),ref(5,"enemy"),...Object.keys(c.items).map(id=>ref(3,id)),...[...c.foes,c.boss].map(f=>ref(2,f.kind))];
export function record(c:Catalog,s:Sheet){
  if(s.category>=6)return collection(c,s.category).find(t=>t.id===s.key)!;
  if(s.category===1)return roomById(s.key,c)!;
  if(s.category===4)return c.mara;
  if(s.category===5)return c.enemy;
  return s.category===2?enemyById(s.key,c)!:c.items[s.key];
}
export const title=(c:Catalog,s:Sheet)=>s.category>=6?collection(c,s.category).find(t=>t.id===s.key)!.name:s.category===1?roomName(s.key,c):s.category===4?'Mara':s.category===5?'Enemy base lines':s.category===2?foeName(s.key,c):itemName(s.key,c);
export const different=(a:unknown,b:unknown)=>JSON.stringify(a)!==JSON.stringify(b);
export function changed(a:Catalog,b:Catalog,s:Sheet){
  const x=record(a,s),y=record(b,s);
  if(!x||!y)return ['type'];
  // Optional movement flags default to off on ordinary enemies. Returning
  // the tick to its initial position must also clear its pending change.
  const value=(r:object,k:string)=>{
    const v=Reflect.get(r,k);
    return s.category===2&&(k==='flies'||k==='dropsAnyway')&&v===undefined?false:v;
  };
  return Object.keys({...x,...y}).filter(k=>different(value(x,k),value(y,k)));
}
export function replaceRecord(target:Catalog,source:Catalog,s:Sheet){
  const dest=record(target,s);
  for(const k of Object.keys(dest))Reflect.deleteProperty(dest,k);
  Object.assign(dest,structuredClone(record(source,s)));
}
export function copyOf(c:Catalog,s:Sheet,id:string,name:string){
  if(s.category===2){
    const f=enemyById(s.key,c)!;
    c.foes.push({...structuredClone(f),kind:id,name,art:f.art??s.key,maxLevel:Math.min(8,f.maxLevel)});
    return ref(2,id);
  }
  const source=c.items[s.key];
  if(!canCopy(c,s))throw Error('Only wearable equipment has a random find tier.');
  const item={...source,name,id,art:source.art??s.key,tier:source.tier||1};
  delete item.giftTier;
  c.items[id]=item;
  return ref(3,id);
}
export const canCopy=(c:Catalog,s:Sheet)=>s.category>=6||s.category===1||s.category===2||s.category===3&&!['pouch','tool','draught'].includes(c.items[s.key].slot);
export const isMade=(s:Sheet)=>!record(gameCatalog,s);
export function removeRecord(c:Catalog,s:Sheet,replacement?:string){
  const why=protection(s.key);
  if(why)throw Error(why);
  if(!record(c,s)||s.key===replacement)throw Error('Choose another type');
  if(s.category===3){
    if(c.mara.weapon===s.key){
      if(!replacement||c.items[replacement]?.slot!=='weapon')throw Error('Choose a replacement weapon for Mara');
      c.mara.weapon=replacement;
    }
    for(const t of c.lootTables)delete t.entries[s.key];
    delete c.items[s.key];
  }else if(s.category===2){
    const other=c.foes.find(f=>f.kind===replacement);
    if(!other)throw Error('Choose another group enemy');
    for(const t of c.enemyTables){
      if(t.entries[s.key]&&!t.entries[other.kind])t.entries[other.kind]=1;
      delete t.entries[s.key];
    }
    c.foes=c.foes.filter(f=>f.kind!==s.key);
  }else throw Error('This sheet is unique.');
}
export const removed=(c:Catalog)=>records(gameCatalog).filter(s=>!record(c,s));

import {gameCatalog,type Catalog} from '../sim/catalog';
import {itemName} from '../ui/strings';
import type {Sheet} from './navigation';

export const editable=(s?:Sheet):s is Sheet=>s?.category===3;
export const ref=(category:number,key:string):Sheet=>({category,key,level:category===3?0:1});
export const records=(c:Catalog)=>Object.keys(c.items).map(id=>ref(3,id));
export function record(c:Catalog,s:Sheet){
  return c.items[s.key];
}
export const title=(c:Catalog,s:Sheet)=>itemName(s.key,c);
export const different=(a:unknown,b:unknown)=>JSON.stringify(a)!==JSON.stringify(b);
export function changed(a:Catalog,b:Catalog,s:Sheet){
  const x=record(a,s),y=record(b,s);
  if(!x||!y)return ['type'];
  return Object.keys({...x,...y}).filter(k=>different(Reflect.get(x,k),Reflect.get(y,k)));
}
export function replaceRecord(target:Catalog,source:Catalog,s:Sheet){
  const dest=record(target,s);
  for(const k of Object.keys(dest))Reflect.deleteProperty(dest,k);
  Object.assign(dest,structuredClone(record(source,s)));
}
export function copyOf(c:Catalog,s:Sheet,id:string,name:string){
  const source=record(c,s);
  if(!canCopy(c,s))throw Error('Only wearable equipment has a random find tier.');
  const item={...source,name,id,art:source.art??s.key,tier:source.tier||1};
  delete item.giftTier;
  c.items[id]=item;
  return ref(3,id);
}
export const canCopy=(c:Catalog,s:Sheet)=>!['pouch','tool','draught'].includes(record(c,s).slot);
export const isMade=(s:Sheet)=>!record(gameCatalog,s);

import {defaults} from '../sim/floorData';
import type {Catalog} from '../sim/catalog';
import type {Changes} from './tuning';
import type {FloorType} from './sets';
import {foeName,itemName} from '../ui/strings';

export const collection=(c:Catalog,category:number)=>category===6?c.lootTables:c.enemyTables;
export const linkKey=(category:number)=>category===6?'budget.lootTable':'budget.enemyTable';
export function selectedTable(c:Catalog,f:Changes,category:number){
  const tables=collection(c,category),id=f[linkKey(category)]??(category===6?defaults.budget.lootTable:defaults.budget.enemyTable);
  return tables.find(t=>t.id===id)??tables[0];
}
export function uses(c:Catalog,types:FloorType[],category:number,key:string,saved=false){
  const floors=types.filter(f=>selectedTable(c,saved?f.changes:f.draft,category).id===key);
  const foes=category===6?c.foes.filter(f=>f.drops===key):[];
  const rooms=c.rooms.filter(r=>category===6?r.spots.some(s=>s.lootTable===key):r.enemyTable===key);
  return {floors,foes,rooms,names:[...rooms.map(r=>r.name),...floors.map(f=>f.name),...foes.map(f=>foeName(f.kind,c))]};
}
export function valueName(c:Catalog,key:string,value:string|number|boolean){
  if(key==='budget.near')return value?String(value).split(',').map(id=>itemName(id,c)).join(', '):'None';
  if(key==='budget.lootTable'||key==='budget.enemyTable')
    return [...c.lootTables,...c.enemyTables].find(t=>t.id===value)?.name??'Removed table';
  return String(value);
}

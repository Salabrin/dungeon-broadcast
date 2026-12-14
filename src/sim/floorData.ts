import {kinds,plans,packTables,pairs} from './plans';
import {type Catalog,checkCatalog} from './catalog';
import {enemyRows,fillTables} from './floorContent';
import {RULES} from './rules';

const {floor,weights,roomTarget,sealedRooms,shortcutSaving,passageNeeds,gateDepth,
  levelPerDepth,maxLevel,containerLimit,containers,levelsPerGearTier,campSupplies}=RULES;
export const defaults={floor,weights,roomTarget,sealedRooms,shortcutSaving,passageNeeds,
  gateDepth,levelPerDepth,maxLevel,containerLimit,containers,levelsPerGearTier,campSupplies,
  kinds,plans,pack:packTables,pairs,fill:fillTables};
export type FloorData=typeof defaults & {catalog?:Catalog};

// Rebuild predicates from this catalog. Preserve weights by id, never by row number.
export function withCatalog(data:FloorData,catalog:Catalog):FloorData {
  checkCatalog(catalog);
  const weights=Object.fromEntries(data.fill.enemy.map(e=>[e.give.kind,e.weight]));
  // The cast iterates in catalog order. Counts and weights come only from this floor.
  const rooms=catalog.rooms.map(({id,width,height,away,deadEnd})=>{
    const floor=data.kinds.find(k=>k.name===id);
    const base=kinds.find(k=>k.name===id);
    const kind={...base,name:id,width,height,away,deadEnd};
    if(!base||base.weight!==undefined)kind.weight=floor?.weight??base?.weight??0;
    if(floor?.min!==undefined)kind.min=floor.min;
    if(floor?.max!==undefined)kind.max=floor.max;
    return kind;
  });
  return {...data,kinds:rooms,pairs:catalog.pairs,catalog,fill:{...data.fill,enemy:enemyRows(catalog,weights)}};
}

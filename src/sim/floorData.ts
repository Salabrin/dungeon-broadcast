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
  return {...data,catalog,fill:{...data.fill,enemy:enemyRows(catalog,weights)}};
}

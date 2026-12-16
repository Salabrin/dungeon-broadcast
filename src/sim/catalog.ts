import {firstLayout,originalRooms,checkRooms,type RoomType} from './roomTypes';
import {pairs,type Pair} from './plans';
import {BOSS,FOES,ITEMS,enemyDefaults,slots,type FoeDef,type ItemDef,type Cell} from './content';
import {RULES,maraDefaults} from './rules';

// Object insertion order is draw order. Numeric keys would reorder on JSON round trips.
export interface ContentTable {id:string;name:string;entries:Record<string,number>}
export interface Catalog {
  version:4;
  lootTables:ContentTable[];
  enemyTables:ContentTable[];
  rooms:RoomType[];
  pairs:Pair[];
  items:Record<string,ItemDef>;
  foes:FoeDef[];
  boss:FoeDef;
  enemy:typeof enemyDefaults;
  mara:typeof maraDefaults;
}

function freeze<T>(value:T):T {
  if(value&&typeof value==='object'&&!Object.isFrozen(value)){
    for(const child of Object.values(value))freeze(child);
    Object.freeze(value);
  }
  return value;
}

const required=['pouch','pickaxe','health','tonic','cleaver','pot','vest',...Object.keys(ITEMS).filter(k=>ITEMS[k].giftTier)];
export function protection(id:string){
  if(id===BOSS.kind)return 'The exit needs the gatekeeper.';
  if(ITEMS[id]?.giftTier)return 'The gift rules need this piece.';
  if(required.includes(id))return 'The game places this piece by id.';
  return '';
}

function number(key:string,v:number,min=0,max=10000,integer=true){
  if(!Number.isFinite(v)||v<min||v>max||(integer&&!Number.isInteger(v)))throw Error(key+' outside '+min+'–'+max);
}
function identity(id:string,def:ItemDef|FoeDef,original:boolean,art:boolean){
  if(typeof id!=='string'||!/^[a-zA-Z][\w-]*$/.test(id)||id in Object.prototype)throw Error('Invalid id '+id);
  if((!original||def.name!==undefined)&&(typeof def.name!=='string'||!def.name.trim()||def.name.length>60||/[<>\u0000-\u001f]/.test(def.name)))
    throw Error(id+' needs a name of 1–60 characters without angle brackets');
  if(!original&&!def.art||def.art!==undefined&&!art)throw Error(id+' has no source drawing');
}

export function checkShape(shape:Cell[]){
  if(!Array.isArray(shape)||!shape.length)throw Error('Shape cannot be empty');
  const cells=new Set<string>();
  for(const cell of shape){
    if(!Array.isArray(cell)||cell.length!==2||!cell.every(Number.isInteger)||
       cell[0]<0||cell[1]<0||cell[0]>=RULES.packWidth||cell[1]>=RULES.packHeight)
      throw Error('Shape must fit the pack');
    if(cells.has(String(cell)))throw Error('Repeated shape cell');
    cells.add(String(cell));
  }
  function visit(x:number,y:number){
    if(!cells.delete(x+','+y))return;
    visit(x-1,y);visit(x+1,y);visit(x,y-1);visit(x,y+1);
  }
  visit(...shape[0]);
  if(cells.size)throw Error('Shape must stay connected along edges');
}

type Third=Omit<Catalog,'version'> & {version:3};
type Second=Omit<Catalog,'version'|'lootTables'|'enemyTables'> & {version:2};
type Previous=Omit<Second,'version'|'rooms'|'pairs'> & {version:1};
export const equipment=(item:ItemDef)=>item.tier>0&&!item.giftTier&&!['tool','pouch','draught'].includes(item.slot);
function initialTables({items,foes}:Pick<Catalog,'items'|'foes'>){
  const entries=(ids:string[])=>Object.fromEntries(ids.map(k=>[k,1]));
  return {
    lootTables:[{id:'gear',name:'Common equipment',entries:entries(Object.values(items).filter(equipment).map(i=>i.id))}],
    enemyTables:[{id:'locals',name:'Floor inhabitants',entries:entries(foes.map(f=>f.kind))}]
  };
}
export function upgrade(c:Catalog|Third|Second|Previous):Catalog{
  if(c?.version===1)return upgrade({...c,version:2,rooms:structuredClone(originalRooms),pairs:structuredClone(pairs)});
  if(c?.version===2)return upgrade({...c,...initialTables(c),version:3});
  if(c?.version!==3)return c;
  return {...c,version:4,mara:{...maraDefaults,...c.mara},rooms:c.rooms.map(r=>({
    ...r,...firstLayout(originalRooms.some(x=>x.id===r.id)?r.id:r.art)
  }))};
}
function checkTables(c:Catalog,ids:Set<string>){
  for(const tables of [c.lootTables,c.enemyTables]){
    const loot=tables===c.lootTables;
    if(!Array.isArray(tables)||!tables.length)throw Error('Keep at least one '+(loot?'loot':'enemy')+' table');
    for(const t of tables){
      if(typeof t.id!=='string'||!/^[a-zA-Z][\w-]*$/.test(t.id)||ids.has(t.id)||t.id in Object.prototype)
        throw Error('Invalid or duplicate table id');
      ids.add(t.id);
      if(typeof t.name!=='string'||!t.name.trim()||t.name.length>100||/[<>\u0000-\u001f]/.test(t.name))
        throw Error('Invalid table name');
      if(!t.entries||typeof t.entries!=='object'||Array.isArray(t.entries))throw Error('Invalid table entries');
      for(const [key,weight] of Object.entries(t.entries)){
        if(loot?!Object.hasOwn(c.items,key)||!equipment(c.items[key]):!c.foes.some(f=>f.kind===key))
          throw Error(t.name+' · unknown or ineligible entry');
        number(t.name+' weight',weight,0,100,false);
      }
    }
  }
  for(const r of c.rooms){
    if(r.enemyTable!==undefined&&!c.enemyTables.some(t=>t.id===r.enemyTable))throw Error(r.name+' · missing enemy table');
    for(const s of r.spots)if(s.lootTable!==undefined&&!c.lootTables.some(t=>t.id===s.lootTable))throw Error(r.name+' · missing loot table');
  }
  for(const f of c.foes)if(f.drops!==undefined&&!c.lootTables.some(t=>t.id===f.drops))throw Error('Missing drop table');
}
export function checkCatalog(c:Catalog){
  if(c?.version!==4)throw Error('Unknown catalog version');
  checkRooms(c.rooms,c.pairs);
  if(!c.items||Array.isArray(c.items)||!Array.isArray(c.foes)||!c.mara||!c.enemy)throw Error('Incomplete catalog');
  for(const id of required)if(!Object.hasOwn(c.items,id))throw Error(id+' · '+protection(id));
  if(c.boss?.kind!==BOSS.kind)throw Error(protection(BOSS.kind));
  if(typeof c.mara.weapon!=='string'||c.items[c.mara.weapon]?.slot!=='weapon')throw Error('Mara needs a starting weapon');
  for(const [id,item] of Object.entries(c.items)){
    if(item.id!==id)throw Error('Mismatched equipment id '+id);
    const base=ITEMS[id];
    identity(id,item,!!base,!!item.art&&Object.hasOwn(ITEMS,item.art));
    if(![...slots,'draught','tool','pouch'].includes(item.slot))throw Error(id+' unknown slot');
    const special=(s:string)=>['draught','tool','pouch'].includes(s);
    if((special(item.slot)||base&&special(base.slot))&&base?.slot!==item.slot)throw Error(id+' needs its original slot');
    if(item.restore!==base?.restore||item.giftTier!==base?.giftTier)throw Error(id+' invalid draught or gift');
    checkShape(item.shape);
    number(id+' tier',item.tier,0,item.giftTier||special(item.slot)?0:4);
    if(item.slot==='weapon')number(id+' hands',item.hands!,1,2);
    if(item.slot==='tool')number(id+' uses',item.uses!,1);
    for(const k of ['atk','def','sight','stamina'] as const)if(item[k]!==undefined)number(id+' '+k,item[k]!);
  }
  const ids=new Set<string>();
  for(const f of [c.boss,...c.foes]){
    const id=f.kind;
    identity(id,f,id===BOSS.kind||FOES.some(x=>x.kind===id),!!f.art&&[...FOES,BOSS].some(x=>x.kind===f.art));
    if(ids.has(id)||Object.hasOwn(c.items,id))throw Error('Duplicate id '+id);
    ids.add(id);
    for(const key of ['flies','dropsAnyway'] as const)
      if(f[key]!==undefined&&typeof f[key]!=='boolean')throw Error('Invalid movement rule');
    if(!['sit','patrol','hunt'].includes(f.behaviour)||typeof f.opensDoors!=='boolean')throw Error(id+' invalid behaviour or door rule');
    number(id+' minimum level',f.minLevel,1,RULES.maxLevel);
    number(id+' maximum level',f.maxLevel,f.minLevel,f===c.boss?99:RULES.maxLevel);
    number(id+' health',f.hp,.01,100,false);
    number(id+' attack',f.atk,0,100,false);
    number(id+' reach',f.reach);
    number(id+' difficulty',f.difficulty);
  }
  for(let level=1;level<=RULES.maxLevel;level++)
    if(!c.foes.some(f=>f.minLevel<=level&&f.maxLevel>=level))throw Error('No enemy at level '+level);
  checkTables(c,new Set([...ids,...Object.keys(c.items),...c.rooms.map(r=>r.id),'enemy','mara']));
  for(const [key,v] of Object.entries(maraDefaults))
    if(typeof v==='number')number('Mara '+key,c.mara[key as keyof Catalog['mara']] as number);
  const m=c.mara;
  if(!m.containersPerLevel||!m.upgradeEvery||m.searchLimit*m.searchSaving>=100||m.upgradeChance>100)
    throw Error('Invalid Searching progression');
  if(!c.mara.xp&&!c.mara.xpStep||!c.mara.stamina||!c.mara.hp&&!c.mara.hpStep)throw Error('Mara needs positive health, stamina and experience to level');
  for(const key of Object.keys(enemyDefaults) as (keyof Catalog['enemy'])[])
    number('Enemy '+key,c.enemy[key],key==='groupShare'?.01:0,key==='groupShare'?1:10000,false);
}

export function emptyTiers(c:Catalog){
  return [1,2,3,4].filter(tier=>!Object.values(c.items).some(i=>i.tier===tier&&!['cleaver','pot','vest'].includes(i.id)));
}
export function snapshot(source:Catalog|Third|Second|Previous){
  const c=upgrade(source);
  checkCatalog(c);
  return freeze(structuredClone(c));
}
export const gameCatalog:Catalog=freeze({version:4,...initialTables({items:ITEMS,foes:FOES}),rooms:originalRooms,pairs,items:ITEMS,foes:FOES,boss:BOSS,enemy:enemyDefaults,mara:maraDefaults});
checkCatalog(gameCatalog);
export const roomById=(id:string,c=gameCatalog)=>c.rooms.find(r=>r.id===id);
export const roomName=(id:string,c=gameCatalog)=>roomById(id,c)?.name??id;
export const catalogOf=(s:{catalog?:Catalog})=>s.catalog??gameCatalog;
// Only immutable snapshots can share an index. Drafts must never cache stale values.
const index=new WeakMap<Catalog,Map<string,FoeDef>>();
export function enemyById(id:string,c=gameCatalog){
  if(!Object.isFrozen(c))return c.boss.kind===id?c.boss:c.foes.find(f=>f.kind===id);
  let lookup=index.get(c);
  if(!lookup)index.set(c,lookup=new Map([...c.foes,c.boss].map(f=>[f.kind,f])));
  return lookup.get(id);
}

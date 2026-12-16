import {catalogOf,type Catalog,type ContentTable} from './catalog';
import type {FloorData} from './floorData';
import {int,next,type Rng} from './rng';
import type {Hidden,Room} from './types';
import {draw} from './weighted';

export const groupRoom=(r:Room)=>!r.entrance&&!r.exit&&!r.sealed&&r.name!=='shaft'&&r.name!=='store room';
export const lootRows=(c:Catalog,t:ContentTable)=>Object.entries(t.entries)
  .filter(([,weight])=>weight>0).map(([give,weight])=>({give,weight,tier:c.items[give].tier}));
export function availableTier(rows:{tier:number}[],want:number){
  const tiers=rows.map(r=>r.tier);
  const below=tiers.filter(t=>t<=want);
  return below.length?Math.max(...below):tiers.length?Math.min(...tiers):0;
}
function budget(rng:Rng,[min,max]:number[]){
  return {asked:int(rng,min,max),placed:0,cause:''};
}
function take<T>(rng:Rng,pool:T[]){
  return pool.splice(int(rng,0,pool.length-1),1)[0];
}
export type Find={room:number;piece:string;place:'sealed'|'lying'|'carried';near:boolean;table?:string};
export function deal(rng:Rng,rooms:Room[],config:FloorData){
  const c=catalogOf(config),b=config.budget;
  const groups=budget(rng,b.groups),finds=budget(rng,b.finds),supplies=budget(rng,b.supplies);
  const types=new Map(c.rooms.map(t=>[t.id,t]));
  // Kind-only casts predate room records. Keep their ordinary group eligibility.
  const sites=rooms.filter(r=>types.get(r.name)?.canGroup??groupRoom(r));
  const enemyRows=(r:Room)=>{
    const id=types.get(r.name)?.enemyTable;
    if(!id)return config.fill.enemy;
    const table=c.enemyTables.find(t=>t.id===id)!;
    return config.fill.enemy.map(x=>({...x,weight:table.entries[x.give.kind]??0}));
  };
  const open=rooms.filter(r=>!r.entrance&&!r.exit&&!r.sealed&&r.name!=='shaft');
  const rolls:{table:string;tier:number;used:number}[]=[];
  const pieces:Find[]=[];
  const copies=new Map<string,number>();
  const enemies=new Map<number,{kind:string;count:number;drops?:string}>();
  const tables=new Map(c.lootTables.map(t=>[t.id,lootRows(c,t)]));
  function place(r:Room,piece:string,table?:string){
    r.loot.push(piece);
    copies.set(piece,(copies.get(piece)??0)+1);
    pieces.push({room:r.id,piece,place:r.sealed?'sealed':enemies.has(r.id)?'carried':'lying',near:!table,table});
    finds.placed++;
  }
  function piece(r:Room,table:string,log:typeof rolls):Extract<Hidden,{kind:'find'}>|undefined {
    const rows=tables.get(table)!;
    const per=config.levelsPerGearTier;
    const tier=Math.max(1,Math.min(4,Math.floor(r.level/per)+(r.level%per)*draw(rng,config.fill.tier)+Number(r.sealed)));
    const used=availableTier(rows,tier);
    log.push({table,tier,used});
    if(!used)return;
    const pool=rows.filter(x=>x.tier===used);
    // Cancel factors common to the whole tier. This keeps even a single
    // remaining choice drawable at very large divisors, without extra rolls.
    const counts=pool.map(x=>copies.get(x.give)??0);
    const least=Math.min(...counts);
    const weighted=pool.map(({give,weight},i)=>({
      give,weight:Math.max(Number.MIN_VALUE,weight/b.repeatDivisor**(counts[i]-least))
    }));
    return {kind:'find',item:draw(rng,weighted),table,tier:used};
  }
  function roll(r:Room){
    const find=piece(r,enemies.get(r.id)?.drops??b.lootTable,rolls);
    if(find)place(r,find.item,find.table);
  }
  for(const r of rooms){
    if(r.sealed)roll(r);
    r.supplies=types.get(r.name)?.crates??0;
    supplies.placed+=r.supplies;
  }
  const levels=new Set<number>(),pool:Room[]=[];
  for(const r of sites){
    if(enemyRows(r).some(x=>x.weight>0&&x.when(r)))pool.push(r);
    else levels.add(r.level);
  }
  const covered=pool.length;
  while(groups.placed<groups.asked&&pool.length){
    const r=take(rng,pool),foe=draw(rng,enemyRows(r),r);
    enemies.set(r.id,{kind:foe.kind,count:r.level===1?1:draw(rng,config.fill.size,r),drops:foe.drops});
    groups.placed++;
  }
  if(groups.placed<groups.asked)groups.cause=levels.size?'Enemy level coverage':'Rooms that can hold a group';

  const early=open.filter(r=>r.depth<=3).sort((a,b)=>a.depth-b.depth);
  for(const id of b.near){
    const r=early.find(x=>!x.loot.length);
    if(r)place(r,id);
  }
  // Guarantees come first, even when a tuned budget is below their cost.
  // A failed reserved draw is a shortfall, never an extra ordinary roll.
  const reserved=b.near.length+rooms.filter(r=>r.sealed).length;
  const free=Math.max(0,finds.asked-reserved);
  const carried=open.filter(r=>enemies.has(r.id)&&!r.loot.length);
  const lying=open.filter(r=>!enemies.has(r.id)&&!r.loot.length);
  const target=Math.round(free*b.carried/100);
  for(let i=0;i<free&&(carried.length||lying.length);i++){
    const onGroup=i<target?!!carried.length:!lying.length;
    roll(take(rng,onGroup?carried:lying));
  }
  if(finds.placed<finds.asked)finds.cause=[
    early.length<b.near.length?'Rooms near the start':'',
    rolls.some(x=>!x.used)?'Empty loot table':'',
    rolls.length+Math.min(early.length,b.near.length)<finds.asked&&early.length>=b.near.length?'Groups and free rooms for finds':''
  ].filter(Boolean).join(' · ');

  const space=rooms.filter(r=>groupRoom(r)&&r.supplies<2);
  while(supplies.placed<supplies.asked&&space.length){
    const i=int(rng,0,space.length-1);
    if(++space[i].supplies===2)space.splice(i,1);
    supplies.placed++;
  }
  if(supplies.placed<supplies.asked)supplies.cause='Room for crates';
  const report={groups,finds,supplies,eligible:sites.length,covered,missingLevels:[...levels],pieces,rolls,
    repeats:pieces.length-copies.size};
  // Only the DEAL stream continues. Hidden pieces see all visible copies,
  // including near guarantees and enemy drops, and all earlier hidden ones.
  const hiddenFinds=budget(rng,b.hiddenFinds),hiddenSupplies=budget(rng,b.hiddenSupplies);
  const hiddenDraughts=budget(rng,b.hiddenDraughts);
  const sparePickaxe={asked:Number(next(rng)*100<b.sparePickaxe),placed:0,cause:''};
  const pouch={asked:1,placed:0,cause:''};
  const hiddenRolls:typeof rolls=[];
  const slots=rooms.filter(r=>!r.exit).flatMap(room=>room.containers.map(box=>({
    room,box,spot:types.get(room.name)!.spots.find(s=>s.id===box.spot)!
  })));
  const remaining=slots.filter(x=>!x.spot.always);
  function hideFind({room,spot,box}:typeof slots[number]){
    const find=piece(room,spot.lootTable??b.lootTable,hiddenRolls);
    if(!find)return;
    box.holds=find;
    copies.set(find.item,(copies.get(find.item)??0)+1);
    hiddenFinds.placed++;
  }
  for(const slot of slots)if(slot.spot.always)hideFind(slot);
  if(remaining.length){
    take(rng,remaining).box.holds={kind:'pouch',item:'pouch'};
    pouch.placed++;
  }
  if(sparePickaxe.asked){
    const half=Math.max(...rooms.map(r=>r.depth))/2;
    const far=remaining.filter(x=>x.room.depth>half);
    if(far.length){
      const slot=take(rng,far);
      remaining.splice(remaining.indexOf(slot),1);
      slot.box.holds={kind:'pickaxe',item:'pickaxe'};
      sparePickaxe.placed++;
    }else sparePickaxe.cause='Free containers in the far half';
  }
  while(hiddenRolls.length<hiddenFinds.asked && remaining.length)hideFind(take(rng,remaining));
  while(hiddenSupplies.placed<hiddenSupplies.asked && remaining.length){
    take(rng,remaining).box.holds={kind:'supply'};
    hiddenSupplies.placed++;
  }
  while(hiddenDraughts.placed<hiddenDraughts.asked && remaining.length){
    take(rng,remaining).box.holds={kind:'draught',item:draw(rng,config.fill.draught)};
    hiddenDraughts.placed++;
  }
  for(const line of [pouch,hiddenFinds,hiddenSupplies,hiddenDraughts])
    if(line.placed<line.asked)line.cause='Free containers';
  if(hiddenRolls.some(x=>!x.used))hiddenFinds.cause='Empty loot table';
  const hidden={hiddenFinds,hiddenSupplies,hiddenDraughts,sparePickaxe,pouch,rolls:hiddenRolls};
  return {report,enemies,open,hidden};
}
export type Deal=ReturnType<typeof deal>['report'];

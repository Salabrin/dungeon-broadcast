import {catalogOf,type Catalog,type ContentTable} from './catalog';
import type {FloorData} from './floorData';
import {int,type Rng} from './rng';
import type {Room} from './types';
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
  const sites=rooms.filter(groupRoom);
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
  function roll(r:Room){
    const table=enemies.get(r.id)?.drops??b.lootTable;
    const rows=tables.get(table)!;
    const per=config.levelsPerGearTier;
    const tier=Math.max(1,Math.min(4,Math.floor(r.level/per)+(r.level%per)*draw(rng,config.fill.tier)+Number(r.sealed)));
    const used=availableTier(rows,tier);
    rolls.push({table,tier,used});
    if(!used)return;
    const pool=rows.filter(x=>x.tier===used);
    // Cancel factors common to the whole tier. This keeps even a single
    // remaining choice drawable at very large divisors, without extra rolls.
    const counts=pool.map(x=>copies.get(x.give)??0);
    const least=Math.min(...counts);
    const weighted=pool.map(({give,weight},i)=>({
      give,weight:Math.max(Number.MIN_VALUE,weight/b.repeatDivisor**(counts[i]-least))
    }));
    place(r,draw(rng,weighted),table);
  }
  for(const r of rooms){
    if(r.sealed){roll(r);r.supplies=2;}
    else if(r.name==='store room')r.supplies=config.campSupplies;
    supplies.placed+=r.supplies;
  }
  const levels=new Set<number>(),pool:Room[]=[];
  for(const r of sites){
    if(config.fill.enemy.some(x=>x.weight>0&&x.when(r)))pool.push(r);
    else levels.add(r.level);
  }
  const covered=pool.length;
  while(groups.placed<groups.asked&&pool.length){
    const r=take(rng,pool),foe=draw(rng,config.fill.enemy,r);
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

  const space=sites.slice();
  while(supplies.placed<supplies.asked&&space.length){
    const i=int(rng,0,space.length-1);
    if(++space[i].supplies===2)space.splice(i,1);
    supplies.placed++;
  }
  if(supplies.placed<supplies.asked)supplies.cause='Room for crates';
  const report={groups,finds,supplies,eligible:sites.length,covered,missingLevels:[...levels],pieces,rolls,
    repeats:pieces.length-copies.size};
  return {report,enemies,open};
}
export type Deal=ReturnType<typeof deal>['report'];

import {it,expect} from 'vitest';
import {gameCatalog,roomById} from '../src/sim/catalog';
import {firstLayout} from '../src/sim/roomTypes';
import {generate} from '../src/sim/floorgen';
import {defaults} from '../src/sim/floorData';
import {encode,decode} from '../src/dev/exchange';
import {library} from '../src/dev/sets';
import {ref} from '../src/dev/libraryContent';
import {uses} from '../src/dev/tables';
import {apply} from '../src/dev/tuning';
import {measure} from '../src/dev/measure';

const create=()=>library({getItem:()=>null,setItem(){}});
const kitchen=ref(1,'kitchen');

it('restores the source layout of a made P1.14 room, keeping retired settings as notices',()=>{
  const old=structuredClone(gameCatalog);
  old.rooms.push({...roomById('kitchen',old)!,id:'room1',name:'Pantry annex'});
  const rooms=old.rooms.map(({spots,crates,canGroup,...r})=>r);
  const content={...old,rooms,version:3};
  const changes={'containers.cluttered':9,'fill.mark.2.weight':.5,containerLimit:15,'fill.search.0.weight':.6,campSupplies:1};
  const file={content,active:0,saved:[{name:'Default',changes,id:0}]};
  const b=library({getItem:k=>k==='floor-workbench-v4'?JSON.stringify(file):null,setItem(){}});
  expect(b.problem).toBe('');
  expect(b.current().stale).toHaveLength(5);
  expect(b.current().changes).toEqual({});
  for(const r of b.content.rooms)expect(r.spots).toEqual(firstLayout(r.art).spots);
  const lines=['Floor tuning · old · catalog v3','"Floor"','catalog.rooms = '+JSON.stringify(rooms),
    ...Object.entries(changes).map(([key,n])=>key+' = '+n)];
  const preset=decode(lines.join('\n'));
  expect(preset.stale).toEqual(b.current().stale);
  expect(preset.catalog!.rooms).toEqual(b.content.rooms);
});

it('replaces local tables in both catalogs, counting a room once, with independent undo',()=>{
  const b=create(),loot=b.duplicate(ref(6,'gear'),'Winter'),enemy=b.duplicate(ref(7,'locals'),'Visitors');
  const get=()=>roomById(kitchen.key,b.live)!;
  b.editThing(kitchen,{enemyTable:enemy.key,spots:get().spots.map(s=>({...s,lootTable:loot.key}))});
  b.saveThing(kitchen);
  b.editThing(kitchen,{crates:5});
  for(const t of [enemy,loot])expect(uses(b.live,b.types,t.category,t.key).names).toEqual(['kitchen']);
  b.deleteThing(loot,'gear');b.deleteThing(enemy,'locals');
  for(const c of [b.live,b.content]){
    const r=roomById(kitchen.key,c)!;
    expect(r.spots.every(s=>s.lootTable==='gear')).toBe(true);
    expect(r.enemyTable).toBe('locals');
  }
  expect(get().crates).toBe(5);
  expect(roomById('kitchen',b.content)!.crates).toBe(0);
  b.undo();expect(get().enemyTable).toBe(enemy.key);
  b.undo();expect(get().spots[0].lootTable).toBe(loot.key);
});

it('replays only saved spots, local finds, Searching and budgets from v4 text',()=>{
  const b=create(),loot=b.duplicate(ref(6,'gear'),'Boots');
  b.editThing(loot,{entries:{boots:1}});b.saveThing(loot);
  const start=ref(1,'start room'),mara=ref(4,'mara');
  const spot={id:1,drawing:'sack',place:.25,minWidth:1,chance:100,always:true,lootTable:loot.key};
  b.editThing(start,{spots:[spot]});b.saveThing(start);
  b.editThing(mara,{containersPerLevel:7});b.saveThing(mara);
  b.edit('budget.sparePickaxe',100);b.save();
  b.editThing(start,{spots:[]});
  const copy=decode(encode(b.current(),'test',b.content));
  expect(copy.catalog!.mara.containersPerLevel).toEqual(7);
  expect(roomById(start.key,copy.catalog)!.spots).toEqual([spot]);
  const data=apply(copy.changes,copy.catalog).data;
  expect(data.budget.sparePickaxe).toBe(100);
  const floors=Array.from({length:20},(_,i)=>generate({s:i+1},data));
  for(const f of floors)expect(f.rooms.find(r=>r.entrance)!.containers[0].holds).toMatchObject({kind:'find',item:'boots',table:loot.key});
  expect(measure(floors,copy.catalog).budget.drawn.get(loot.key)).toEqual({floors:20,count:20,held:0});
});

it('aggregates shortfalls and distinguishes one short below ten percent from larger or frequent gaps',()=>{
  const floor=generate({s:1},defaults);
  const sample=(losses:number[])=>measure(Array.from({length:20},(_,i)=>{
    const n=losses[i]??0;
    return {...floor,hidden:{...floor.hidden,hiddenFinds:{asked:3+i%2,placed:3+i%2-n,cause:n?'Free containers':''}}};
  })).budget;
  const small=sample([1]);
  expect([...small.notes.values()]).toEqual([1]);
  expect(small.warnings.size).toBe(0);
  expect(sample([2]).warnings.size).toBe(1);
  const common=sample([1,1]);
  expect([...common.warnings.values()]).toEqual([2]);
  expect([...common.warnings.keys()][0]).toMatch(/3.5 hidden finds asked.*3.4 placed.*Free containers/);
  expect(common.notes.size).toBe(0);
});

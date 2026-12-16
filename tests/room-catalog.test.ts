import {SAVE_VERSION} from '../src/saveVersion';
import {expect,it,vi} from 'vitest';
import {deepStrictEqual} from 'node:assert';
import {checkCatalog,gameCatalog,snapshot,type Catalog} from '../src/sim/catalog';
import {defaults,withCatalog} from '../src/sim/floorData';
import {generate} from '../src/sim/floorgen';
import {roomView} from '../src/sim/living';
import {roomLabel} from '../src/ui/strings';
import {restore,start} from '../src/dev/run';
import {library} from '../src/dev/sets';
import {decode} from '../src/dev/exchange';
import {apply} from '../src/dev/tuning';

const fresh=()=>structuredClone(gameCatalog);
for(const id of ['start room','gate hall','store room','sealed room','shaft','plain room']){
  it('refuses missing '+id,()=>{
    const c=fresh();
    c.rooms=c.rooms.filter(r=>r.id!==id);
    expect(()=>snapshot(c)).toThrow(id);
  });
}
for(const [name,edit,match] of [
  ['no box',(c:Catalog)=>Object.assign(c.rooms[5],{width:[6,6],height:[12,12]}),/fits no box/],
  ['missing neighbour',(c:Catalog)=>c.rooms.splice(10,1),/Unknown neighbour/],
  ['unknown drawing',(c:Catalog)=>c.rooms[5].art='lost',/drawing/],
  ['duplicate undirected rule',(c:Catalog)=>c.pairs.push(['dining hall','kitchen',2]),/Duplicate/]
] as const)it('refuses '+name,()=>{
  const c=fresh();edit(c);
  expect(()=>checkCatalog(c)).toThrow(match);
});
function previous(){
  const {rooms,pairs,lootTables,enemyTables,...c}=fresh();
  c.foes[0].hp=1.25;
  return {...c,version:1 as const};
}
it('upgrades v1, the P1.12 store and text without changing a floor',()=>{
  const old=previous(),changes={'mix.kitchen.weight':9};
  const data={saved:[{name:'Old',id:0,changes}],content:old};
  const book=library({getItem:k=>k==='floor-workbench-v4'?JSON.stringify(data):null,setItem(){}});
  expect(book.problem).toBe('');
  expect(book.live.version).toBe(4);
  const text=decode('Floor tuning · previous · catalog v1\n"Old"\ncatalog.foes.rat.hp = 1.25\nkinds.10.weight = 9');
  const a=apply(changes,snapshot(old)).data,b=apply(book.current().draft,book.live).data,d=apply(text.changes,text.catalog).data;
  // P1.12 used the original room rows directly, independent of its enemy catalog.
  const original={...a,kinds:defaults.kinds.map(k=>k.name==='kitchen'?{...k,weight:9}:k),pairs:defaults.pairs};
  for(let s=1;s<=200;s++){
    const expected=generate({s},original);
    for(const data of [a,b,d])deepStrictEqual(generate({s},data),expected,'seed '+s);
  }
},30000);
it('restores a v1 tuned run with its original seed, progress and content',()=>{
  const run={name:'Old',changes:{},reveal:false};
  const state=start(12,{...run,catalog:snapshot(previous())});
  const raw=JSON.stringify({version:SAVE_VERSION,run,state:{...state,catalog:previous()}});
  vi.stubGlobal('sessionStorage',{getItem:()=>raw});
  try{
    const loaded=restore()!;
    expect(loaded.state).toEqual(state);
    expect(Object.isFrozen(loaded.state.catalog!.rooms[0])).toBe(true);
  }finally{vi.unstubAllGlobals();}
});
it('binds counts and weights to ids and keeps a tuned name and look across edits',()=>{
  const c=fresh(),r=c.rooms[10];
  r.name='Galley';r.art='bunk room';
  const d=withCatalog({...defaults,kinds:defaults.kinds.map(k=>k.name===r.id?{...k,max:5,weight:30}:k)},c);
  expect(d.kinds[10]).toMatchObject({name:'kitchen',weight:30,max:5});
  const state=start(12,{name:'Tuned',changes:{'mix.kitchen.weight':50},reveal:false,catalog:c});
  r.name='After';r.art='pantry';
  const room={...state.rooms[0],name:'kitchen',knowledge:'cleared' as const};
  expect(roomLabel(room,state.catalog)).toBe('Galley');
  expect(roomView(room,state.catalog).family).toBe('living');
  expect(roomLabel(room)).toBe('Kitchen');
});
